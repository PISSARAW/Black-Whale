"""Render the full English Kokoro dub against the supplied graded master."""

import argparse
import csv
import hashlib
import importlib
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np


pilot = importlib.import_module('compose-hisoka-chrollo-kokoro')
RATE = pilot.RATE
VOICE_RATE = 24_000
MAX_TEMPO = 1.35
SCRIPT_ROOT = Path(__file__).resolve().parents[1]
PILOT_CUES = SCRIPT_ROOT / 'demos/fighting-hisoka-chrollo/chapter351-dubbing.json'
CAST = {
    'commentator': {'blend': {'af_nova': .77, 'af_alloy': .23}, 'speed': 1.12, 'pan': 0, 'room': .17},
}
NAMES = {'Hisoka': 'Heesoka', 'Chrollo': 'Crow-low', 'Lucilfer': 'Loosilfer', 'Shalnark': 'Shal-nark'}
ROOM = {'thought': 0., 'phone': .05, 'pa': .21}
BAND = {'phone': (185, 5200), 'pa': (205, 5900)}


def cues_from_tsv(path):
    with path.open(newline='') as table:
        rows = list(csv.DictReader(table, delimiter='\t'))
    return [
        {**row, 'start': float(row['start']), 'end': float(row['end']), 'room': ROOM.get(row['delivery'])}
        for row in rows
    ]


def read_cues(path):
    config = json.loads(PILOT_CUES.read_text())
    opening = [
        {**cue, 'id': f'opening-{i + 1:02}', 'fixed': cue['speaker'] != 'commentator'}
        for i, cue in enumerate(config['dialogue'])
    ]
    return opening + cues_from_tsv(path), {**config['speakers'], **CAST}


def pronunciation(cue):
    if cue.get('pronunciation'):
        return cue['pronunciation']
    text = cue.get('spoken') or cue['text']
    for name, reading in NAMES.items():
        text = re.sub(rf'\b{name}\b', reading, text)
    return text


def get_take(cue, profile, resources):
    tts, cache = resources
    voice, speaker = profile
    text = pronunciation(cue)
    options = (speaker, text)
    key = hashlib.sha256(json.dumps(options, sort_keys=True).encode()).hexdigest()
    path = cache / f'{key}.npy'
    if not path.exists():
        samples, rate = tts.create(
            text, voice, speed=speaker['speed'], lang='en-us', sentence_pause=.09, clause_pause=.07,
        )
        if rate != VOICE_RATE or not samples.size:
            raise ValueError(f'Kokoro returned invalid speech for {cue["id"]}')
        with tempfile.NamedTemporaryFile(dir=cache, suffix='.npy', delete=False) as buffer:
            np.save(buffer, samples.astype(np.float32))
        Path(buffer.name).replace(path)
    return path


def fit_window(cue, length, neighbors):
    start, end = cue['start'], cue['end']
    if cue.get('fixed'):
        return start, end
    previous_end, following_start = neighbors
    earliest = max(start - .42, previous_end + .038)
    latest = max(start + .12, min(end + .44, following_start - .032))
    target = length / 1.10 + .05
    start = max(earliest, start - max(0, target - (latest - start)))
    return start, min(latest, max(end, start + target))


def plan_takes(cues, speakers, cache):
    tts = pilot.load_kokoro()
    profiles = pilot.speaker_profiles(tts, speakers)
    planned = []
    previous_end = 0.
    for index, cue in enumerate(cues):
        role = cue['speaker']
        raw = get_take(cue, (profiles[role], speakers[role]), (tts, cache))
        length = len(np.load(raw, mmap_mode='r', allow_pickle=False)) / VOICE_RATE
        next_start = cues[index + 1]['start'] if index + 1 < len(cues) else cue['end'] + .4
        start, end = fit_window(cue, length, (previous_end, next_start))
        tempo = max(1., length / max(.04, end - start - .042))
        previous_end = min(end, start + length / min(tempo, MAX_TEMPO))
        planned.append({**cue, 'voiceStart': start, 'slotEnd': end, 'tempo': tempo, 'raw': str(raw)})
        if (index + 1) % 25 == 0:
            print(f'Kokoro · {index + 1}/{len(cues)} répliques', flush=True)
    return planned


def process_audio(cue):
    samples = np.load(cue['raw'], allow_pickle=False)
    low, high = BAND.get(cue.get('delivery'), (85, 9000))
    result = pilot.ffmpeg(
        '-v', 'error', '-f', 'f32le', '-ar', VOICE_RATE, '-ac', 1, '-i', '-',
        '-af', f'highpass=f={low},lowpass=f={high},atempo={cue["tempo"]:.6f}',
        '-ar', RATE, '-f', 'f32le', '-', data=samples.astype('<f4').tobytes(),
    )
    take = np.frombuffer(result.stdout, dtype='<f4').copy()
    silence = round(.007 * RATE)
    peak = np.max(np.abs(take), initial=0)
    if peak < .001 or not np.isfinite(peak) or len(take) < silence * 2:
        raise ValueError(f'Invalid synthesized audio for {cue["id"]}')
    active = take[np.abs(take) >= peak * .06]
    take *= min(.145 / np.sqrt(np.mean(active ** 2)), .79 / peak)
    fade = np.linspace(0, 1, silence)
    take[:silence] *= fade
    take[-silence:] *= fade[::-1]
    return take


def make_mix(source, plan, speakers):
    source_audio = probing(source, ['-select_streams', 'a:0', '-show_entries', 'stream=duration'])['streams'][0]
    frames = round(float(source_audio['duration']) * RATE)
    bed = pilot.ffmpeg(
        '-v', 'error', '-i', source, '-map', '0:a:0', '-t', frames / RATE,
        '-ar', RATE, '-ac', 2, '-f', 'f32le', '-',
    ).stdout
    mix = np.frombuffer(bed, dtype='<f4').reshape(-1, 2).copy()
    del bed
    if len(mix) != frames:
        raise ValueError(f'Source audio has {len(mix)} samples, expected {frames}')
    voice = np.zeros_like(mix)
    gain = np.ones(len(mix), dtype=np.float32)
    last_end = 0
    for cue in plan:
        take = process_audio(cue)
        start = round(cue['voiceStart'] * RATE)
        end = start + len(take)
        if start < last_end or end > min(len(mix), round(cue['slotEnd'] * RATE) + 480):
            raise ValueError(f'Rendered cue overlaps or overflows {cue["id"]}: end sample {end}')
        last_end = end
        speaker = speakers[cue['speaker']]
        room = speaker['room'] if cue.get('room') is None else cue['room']
        pilot.add_voice(voice, take, (start, speaker['pan'], room))
        pilot.duck(gain, start, end)
        cue['voiceEnd'] = round(end / RATE, 4)
    mix *= (.76 * gain)[:, None]
    mix += voice
    mix *= min(1., .96 / np.max(np.abs(mix)))
    return mix, voice


def probing(path, args):
    return json.loads(subprocess.check_output(['ffprobe', '-v', 'error', *args, '-of', 'json', str(path)]))


def video_signature(path):
    result = probing(path, ['-select_streams', 'v:0', '-show_streams', '-show_chapters'])
    video = result['streams'][0]
    fields = ('width', 'height', 'color_range', 'color_space', 'color_transfer', 'color_primaries', 'nb_frames', 'duration')
    return [video[key] for key in fields], [chapter['tags']['title'] for chapter in result['chapters']], [
        (chapter['start_time'], chapter['end_time']) for chapter in result['chapters']
    ]


def video_hash(path):
    return pilot.ffmpeg('-v', 'error', '-i', path, '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-').stdout


def subtitle_signature(path):
    args = ['-select_streams', 's:0', '-show_packets', '-show_data_hash', 'sha256',
            '-show_entries', 'packet=pts_time,duration_time,size,data_hash']
    return [packet for packet in probing(path, args)['packets'] if int(packet['size']) > 2]


def audio_signature(path):
    args = ['-select_streams', 'a:0', '-show_entries', 'stream=duration,sample_rate,channels']
    audio = probing(path, args)['streams'][0]
    return float(audio['duration']), int(audio['sample_rate']), audio['channels']


def mux(source, audio, destination):
    settings = pilot.normalization(pilot.measure(audio))
    frames = round(audio_signature(audio)[0] * RATE)
    settings += f',aresample={RATE},apad=whole_len={frames},atrim=end_sample={frames},asetpts=N/SR/TB'
    pilot.ffmpeg(
        '-v', 'error', '-i', source, '-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-map', '0:s?',
        '-map_chapters', '0', '-map_metadata', '0', '-c:v', 'copy', '-c:s', 'copy',
        '-c:a', 'aac', '-b:a', '256k', '-ar', RATE, '-af', settings, '-metadata:s:a:0', 'language=eng',
        '-metadata:s:a:0', 'title=English Kokoro dub', '-movflags', '+faststart', destination,
    )


def check_media(source, dubbed):
    assert video_signature(source) == video_signature(dubbed), 'Video metadata or chapters changed'
    assert video_hash(source) == video_hash(dubbed), 'Corrected video stream changed'
    assert subtitle_signature(source) == subtitle_signature(dubbed), 'Subtitle cues changed'
    duration, rate, channels = audio_signature(dubbed)
    assert (rate, channels) == (RATE, 2) and abs(duration - audio_signature(source)[0]) < .001
    pilot.ffmpeg('-v', 'error', '-xerror', '-i', dubbed, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-')
    audio = pilot.measure(dubbed)
    assert float(audio['input_tp']) <= -1, f'Encoded peak exceeds -1 dBTP: {audio}'
    return audio


def save_json(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')


def compose(paths, preflight):
    source, cues, destination = paths
    folder = destination.parent
    cache = folder / '.prises-kokoro'
    cache.mkdir(parents=True, exist_ok=True)
    dialogue, speakers = read_cues(cues)
    plan = plan_takes(dialogue, speakers, cache)
    review = [cue for cue in plan if cue['tempo'] > MAX_TEMPO]
    save_json(folder / 'controle-repliques.json', plan)
    print(f'{len(plan)} répliques dont {len(review)} à recaler', flush=True)
    for cue in review:
        print(f'{cue["id"]} · {cue["start"]:.3f} · {cue["tempo"]:.2f}× · {cue.get("spoken") or cue["text"]}', flush=True)
    if preflight:
        return
    if review:
        raise ValueError('The marked cues need more time or a shorter spoken line')
    print('Assemblage des voix et du mix d’origine', flush=True)
    mix, voice = make_mix(source, plan, speakers)
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        scratch = Path(tmp)
        wav, film = scratch / 'premix.wav', scratch / destination.name
        pilot.wav(wav, mix)
        mux(source, wav, film)
        print('Vérification du film complet', flush=True)
        report = {'audio': check_media(source, film), 'dialogue': plan, 'speakers': speakers}
        pilot.wav(destination.with_name(destination.stem + '-voix.wav'), voice)
        film.replace(destination)
        save_json(destination.with_suffix('.json'), report)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('cues', type=Path)
    parser.add_argument('destination', type=Path)
    parser.add_argument('--preflight', action='store_true')
    args = parser.parse_args()
    if args.source.resolve() == args.destination.resolve():
        parser.error('The destination must be separate from the graded master')
    compose((args.source, args.cues, args.destination), args.preflight)


if __name__ == '__main__':
    main()
