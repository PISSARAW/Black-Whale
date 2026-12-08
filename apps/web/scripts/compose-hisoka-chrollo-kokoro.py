"""Voice and finish a timecoded excerpt of the Hisoka–Chrollo film."""

import argparse
import json
import math
import os
import subprocess
import tempfile
import wave
from fractions import Fraction
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro


RATE = 48_000
LOUDNORM = 'loudnorm=I=-17:TP=-1.7:LRA=11'
GRADE = 'eq=contrast=1.025:brightness=0.004:gamma=1.045:saturation=0.94'
SDR = 'setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709'


def ffmpeg(*args, data=None):
    return subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', *map(str, args)],
        input=data, capture_output=True, check=True,
    )


def measure(path):
    result = ffmpeg('-i', path, '-vn', '-af', f'{LOUDNORM}:print_format=json', '-f', 'null', '-')
    output = result.stderr.decode()
    return json.JSONDecoder().raw_decode(output[output.rindex('{'):])[0]


def normalization(measured):
    names = {'I': 'input_i', 'TP': 'input_tp', 'LRA': 'input_lra', 'thresh': 'input_thresh'}
    parameters = ':'.join(f'measured_{name}={measured[key]}' for name, key in names.items())
    return f'{LOUDNORM}:{parameters}:offset={measured["target_offset"]}:linear=true'


def load_kokoro():
    assets = Path(os.environ.get('KOKORO_ASSETS', '/tmp/black-whale-level-zero-tts'))
    models = [assets / 'kokoro-v1.0.fp16.onnx', assets / 'kokoro-v1.0.onnx']
    model = next((path for path in models if path.is_file()), None)
    voices = assets / 'voices-v1.0.bin'
    if model is None or not voices.is_file():
        raise FileNotFoundError(f'Set KOKORO_ASSETS to the directory with the model and voice bank: {assets}')
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.log_severity_level = 3
    session = ort.InferenceSession(str(model), sess_options=options, providers=['CPUExecutionProvider'])
    return Kokoro.from_session(session, str(voices))


def speaker_profiles(tts, speakers):
    return {
        role: sum(weight * tts.get_voice_style(voice) for voice, weight in speaker['blend'].items())
        for role, speaker in speakers.items()
    }


def read_bed(source, config):
    frames = round((config['end'] - config['start']) * RATE)
    audio = ffmpeg(
        '-v', 'error', '-ss', config['start'], '-i', source, '-t', frames / RATE,
        '-map', '0:a:0', '-ar', RATE, '-ac', 2, '-f', 'f32le', '-',
    ).stdout
    bed = np.frombuffer(audio, dtype='<f4').reshape(-1, 2)
    if len(bed) != frames:
        raise ValueError(f'Expected {frames} samples in the source excerpt, received {len(bed)}')
    return bed


def render_take(tts, cue, profile):
    style, speaker = profile
    samples, rate = tts.create(
        cue.get('pronunciation', cue['text']), style, speed=speaker['speed'],
        lang='en-us', sentence_pause=.09, clause_pause=.07,
    )
    window = cue['end'] - cue['start']
    tempo = max(1., len(samples) / rate / (window - .04))
    if tempo > 1.20:
        raise ValueError(f'Kokoro take exceeds the allotted time at {cue["start"]}: {cue["text"]}')
    sound = ffmpeg(
        '-v', 'error', '-f', 'f32le', '-ar', rate, '-ac', 1, '-i', '-',
        '-af', f'highpass=f=85,lowpass=f=9000,atempo={tempo:.6f}', '-ar', RATE, '-f', 'f32le', '-',
        data=samples.astype('<f4').tobytes(),
    ).stdout
    take = np.frombuffer(sound, dtype='<f4').copy()
    if len(take) > round(window * RATE):
        raise ValueError(f'Processed take overran its slot at {cue["start"]}')
    peak = np.max(np.abs(take), initial=0)
    if not np.isfinite(peak) or peak < .001:
        raise ValueError(f'Kokoro did not produce audible speech at {cue["start"]}')
    active = take[np.abs(take) >= peak * .06]
    level = np.sqrt(np.mean(active ** 2))
    take *= min(.145 / level, .79 / peak)
    fade = np.linspace(0, 1, round(.007 * RATE))
    take[:len(fade)] *= fade
    take[-len(fade):] *= fade[::-1]
    return take


def add_voice(stem, take, placement):
    start, pan, room = placement
    left, right = math.sqrt((1 - pan) / 2), math.sqrt((1 + pan) / 2)
    stem[start:start + len(take)] += take[:, None] * [left, right]
    if room:
        delay = round(.039 * RATE)
        echo = take[:max(0, len(stem) - start - delay)]
        stem[start + delay:start + delay + len(echo)] += echo[:, None] * [right * room, left * room]


def duck(gain, start, end):
    attack = round(.12 * RATE)
    release = round(.24 * RATE)
    low = max(0, start - attack)
    high = min(len(gain), end + release)
    positions = np.arange(low, high)
    strength = np.minimum((positions - start + attack) / attack, (end + release - positions) / release)
    gain[low:high] = np.minimum(gain[low:high], 1 - np.clip(strength, 0, 1) * .55)


def render_voices(config, frames):
    tts = load_kokoro()
    profiles = speaker_profiles(tts, config['speakers'])
    stem = np.zeros((frames, 2), dtype=np.float32)
    gain = np.ones(frames, dtype=np.float32)
    timings = []
    for cue in config['dialogue']:
        role = cue['speaker']
        speaker = config['speakers'][role]
        start = round((cue['start'] - config['start']) * RATE)
        take = render_take(tts, cue, (profiles[role], speaker))
        add_voice(stem, take, (start, speaker['pan'], cue.get('room', speaker['room'])))
        duck(gain, start, start + len(take))
        timings.append({**cue, 'voiceEnd': round(cue['start'] + len(take) / RATE, 3)})
    return stem, gain, timings


def wav(path, samples):
    peak = np.max(np.abs(samples))
    if peak >= 1 or not np.isfinite(peak):
        raise ValueError(f'Mix overflow in {path}: {peak}')
    with wave.open(str(path), 'wb') as output:
        output.setparams((2, 2, RATE, 0, 'NONE', ''))
        output.writeframes(np.rint(samples * 32767).astype('<i2').tobytes())


def validate_cues(config):
    previous = config['start']
    if not config['dialogue'] or not 0 <= config['start'] < config['end']:
        raise ValueError('An excerpt and its dialogue are required')
    for cue in config['dialogue']:
        start, end = cue['start'], cue['end']
        if not previous <= start < end <= config['end'] or end - start <= .1:
            raise ValueError(f'Invalid or overlapping cue: {cue}')
        previous = end


def encode(paths, config, norm):
    source, mix, output = paths
    ffmpeg(
        '-v', 'error', '-y', '-ss', config['start'], '-i', source, '-i', mix,
        '-map', '0:v:0', '-map', '1:a:0', '-map_metadata', '-1', '-map_chapters', '-1',
        '-t', config['end'] - config['start'], '-vf', f'{GRADE},{SDR}', '-c:v', 'libx264', '-preset', 'fast',
        '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709',
        '-color_trc', 'bt709', '-color_primaries', 'bt709', '-af', norm, '-ar', RATE,
        '-c:a', 'aac', '-b:a', '256k', '-metadata:s:a:0', 'language=eng', '-movflags', '+faststart', output,
    )


def verify(path, duration):
    result = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)])
    video, sound = json.loads(result)['streams']
    if abs(float(sound['duration']) - duration) > .025:
        raise ValueError('The encoded sound has an unexpected duration')
    if int(video['nb_frames']) != round(duration * Fraction(video['avg_frame_rate'])):
        raise ValueError('The encoded picture has missing frames')
    if any(video.get(key) != 'bt709' for key in ('color_space', 'color_primaries', 'color_transfer')):
        raise ValueError('The encoded SDR picture is missing Rec.709 metadata')
    ffmpeg('-v', 'error', '-xerror', '-i', path, '-f', 'null', '-')
    sound_check = measure(path)
    if float(sound_check['input_tp']) > -1:
        raise ValueError(f'Encoded peak exceeds -1 dBTP: {sound_check["input_tp"]}')
    return sound_check


def compose(source, config, destination):
    validate_cues(config)
    bed = read_bed(source, config)
    stem, gain, timings = render_voices(config, len(bed))
    # Reserve headroom before the final two-pass loudness measurement.
    mix = .76 * bed * gain[:, None] + stem
    mix[-RATE // 5:] *= np.linspace(1, 0, RATE // 5)[:, None]
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination.parent) as folder:
        folder = Path(folder)
        premix, preview = folder / 'premix.wav', folder / destination.name
        wav(premix, mix)
        encode((source, premix, preview), config, normalization(measure(premix)))
        summary = verify(preview, len(bed) / RATE)
        wav(destination.with_name(f'{destination.stem}-voix.wav'), stem)
        preview.replace(destination)
    return {'duration': len(bed) / RATE, 'grade': GRADE, 'audio': summary, 'dialogue': timings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('cues', type=Path)
    parser.add_argument('destination', type=Path)
    args = parser.parse_args()
    config = json.loads(args.cues.read_text())
    try:
        report = compose(args.source, config, args.destination)
    except subprocess.CalledProcessError as error:
        raise SystemExit(error.stderr.decode() if error.stderr else str(error)) from error
    args.destination.with_suffix('.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
