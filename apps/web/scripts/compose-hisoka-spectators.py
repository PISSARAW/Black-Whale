"""Prepare Kokoro dialogue, lip motion, and local mixes for the spectator reactions."""

import argparse
import importlib
import json
from pathlib import Path
import subprocess
from textwrap import fill

import numpy as np

edit = importlib.import_module('assemble-hisoka-ambiances')
montage = importlib.import_module('assemble-hisoka-spectators')
pilot = importlib.import_module('compose-hisoka-chrollo-kokoro')
HERE = edit.PLAN.with_name('tour-reactions.json')
REASONING = edit.PLAN.with_name('tour-raisonnement.json')
GYO = edit.PLAN.with_name('tour-gyo.json')
REMOTE = edit.PLAN.with_name('tour-spectateurs-distants.json')
RATE = pilot.RATE
FPS = edit.FPS
SAMPLES = RATE // FPS
CAST = {
    'zushi': {'blend': {'am_puck': .72, 'am_echo': .28}, 'speed': 1.13, 'pan': .25, 'room': .097},
    'wing': {'blend': {'am_echo': .66, 'am_liam': .34}, 'speed': 1.09, 'pan': -.24, 'room': .099},
    'gon': {'blend': {'af_sky': .67, 'af_nova': .33}, 'speed': 1.075, 'pan': .08, 'room': .056},
    'mito': {'blend': {'af_heart': .76, 'af_bella': .24}, 'speed': .99, 'pan': -.30, 'room': .065},
}


def get_audio(path, interval, filters=None):
    start, length = interval
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{start / FPS:.9f}', '-i', str(path),
           '-map', '0:a:0', '-vn', '-sn', '-t', f'{length / FPS:.9f}', '-ac', '2', '-ar', str(RATE)]
    if filters:
        cmd += ['-af', filters]
    data = subprocess.check_output([*cmd, '-f', 'f32le', '-'])
    sound = np.frombuffer(data, dtype='<f4').reshape(-1, 2).copy()
    assert sound.shape == (length*SAMPLES, 2), sound.shape
    return sound


def reaction_rows():
    base = json.loads(edit.PLAN.read_text())
    list_ = json.loads(HERE.read_text())
    shift = 0
    mapping = {}
    for row in base:
        mapping[row['number']] = (row['point'], row['point'] + shift, row['frames'])
        if not row.get('broadcast'):
            shift += row['frames']
    for row in list_:
        source, target, original = mapping[row['replacesShot']]
        assert row['point'] == source and row['sourceFrames'] >= original
        row['masterFrame'] = target
    return list_


def source_clock():
    earlier = [(row['point'],row['frames']) for row in json.loads(edit.PLAN.read_text()) if not row.get('broadcast')]
    earlier += [(row['point'],row['frames']-row['sourceFrames']) for row in reaction_rows()]
    return earlier


def picture_rows(plan, include_gyo=False):
    earlier = source_clock()
    if include_gyo:
        earlier += [
            (row['point']+row['sourceFrames'],row['frames']-row['sourceFrames'])
            for row in json.loads(GYO.read_text())
        ]
    rows = json.loads(plan.read_text())
    for row in rows:
        boundary = row['point'] - bool(row.get('beforeExisting'))
        row['masterFrame'] = row['point'] + sum(length for point,length in earlier if point<=boundary)
        if row.get('keepAudio'):
            assert row['frames']==row['sourceFrames']
    return rows


def preserve_broadcast_captions(rows):
    cues = json.loads(edit.DUB.read_text())['dialogue']
    performances = None
    for row in rows:
        if not row.get('keepAudio'):
            continue
        if row.get('keepPerformance'):
            if performances is None:
                previous = edit.OUTPUT / '.reactions' / 'calage-reactions.json'
                performances = {shot['number']:shot for shot in json.loads(previous.read_text())}
            shot = performances[row['number']]
            assert shot['frames'] == row['frames']
            row['captions'], row['voiceMotion'] = shot['captions'], shot['voiceMotion']
            continue
        point = row['point']
        row['captions'] = []
        for cue in cues:
            begin = max(0, round(cue['start']*FPS)-point)
            end = min(row['frames'], round(cue['end']*FPS)-point)
            if begin < end:
                row['captions'].append([begin,end,fill(cue['text'],88)])


def feet(mix, events):
    rng = np.random.default_rng(353)
    for when in events:
        start = int(when*RATE)
        t = np.arange(round(.156*RATE)) / RATE
        texture = np.convolve(rng.uniform(-1,1,len(t)), np.ones(8)/8, 'same')
        contact = np.sin(np.pi * 2 * t * 79) * np.exp(-t*24)
        tap = (.021*contact + .05*texture*np.exp(-t*53)) * np.minimum(1,t/.004)
        mix[start:start+len(t)] += (tap[:, None] * [.78,.86]).astype(np.float32)


def background(row, source):
    if row.get('replaceCaptions'):
        source = montage.OUTPUT
    if row['room'] == 'evacuation':
        tone = get_audio(edit.BASE, (682, 63), 'highpass=f=55,lowpass=f=4400')
        edge = np.linspace(0, 1, SAMPLES)
        loop = np.concatenate((tone[SAMPLES:-SAMPLES], tone[-SAMPLES:]*(1-edge[:,None])+tone[:SAMPLES]*edge[:,None]))
        mix = np.resize(loop, (row['frames']*SAMPLES,2)) * .78
        feet(mix, (1.43,1.65,1.98,2.17,2.48,2.69,2.98,3.18,3.47,3.70))
        return mix
    if row['room'] == 'gyo':
        near = get_audio(edit.BASE,(681,row['introFrames']),'highpass=f=60,lowpass=f=4450') * .62
        arena = get_audio(source,(row['masterFrame'],row['sourceFrames']))
        blend = np.linspace(0,1,2400)[:,None]
        near[-2400:] = near[-2400:]*(1-blend) + arena[0]*blend
        return np.concatenate((near,arena))
    if row['room'] == 'archive':
        archive = get_audio(edit.BASE,(row['sourcePoint'],row['frames']),'highpass=f=170,lowpass=f=3350') * .39
        fade = np.linspace(0,1,3500)[:,None]
        archive[:3500] *= fade
        archive[-3500:] *= fade[::-1]
        return archive
    mix = get_audio(source, (row['masterFrame'], row['frames']))
    if row['room'] in ('island','hall'):
        # A low remote speaker leaves the near voices clear. The picture keeps its live time.
        band = 'highpass=f=172,lowpass=f=3600' if row['room']=='island' else 'highpass=f=115,lowpass=f=4700'
        remote = get_audio(source, (row['masterFrame'], row['frames']), band)
        mix = .29*mix + (.34 if row['room']=='island' else .48)*remote
    return mix


def lip_levels(samples):
    whole = ((len(samples) + SAMPLES - 1) // SAMPLES) * SAMPLES
    frames = np.pad(samples, (0, whole-len(samples))).reshape(-1, SAMPLES)
    level = np.sqrt(np.mean(frames**2, axis=1))
    scale = max(.01, np.percentile(level, 88))
    return np.round(np.clip((level/scale-.095)*.88, 0, 1), 3).tolist()


def local_mix(row, engine, work):
    output, source = work
    bed = background(row,source)
    mix = np.zeros_like(bed)
    gain = np.ones(bed.shape[0], dtype=np.float32)
    previous = 0
    row['captions'], row['voiceMotion'] = [], []
    for cue in row.get('speech',[]):
        tts, profiles = engine
        start, stop, role = cue['in'], cue['out'], cue['speaker']
        assert previous <= start < stop <= row['frames']
        params = dict(start=start/FPS, end=stop/FPS, text=cue['en'], pronunciation=cue.get('spoken', cue['en']))
        take = pilot.render_take(tts, params, (profiles[role], CAST[role]))
        at = start*SAMPLES
        pilot.add_voice(mix, take, (at, CAST[role]['pan'], CAST[role]['room']))
        pilot.duck(gain, at, at+len(take))
        levels = lip_levels(take)
        cue['voiceFrames'] = len(levels)
        row['captions'].append([start, stop, cue.get('caption',cue['en'])])
        row['voiceMotion'].append({'speaker':role, 'first':start, 'levels':levels})
        previous = stop
        print(f"{row['number']} · {role} · {len(take)/RATE:.2f} s · {cue['en']}", flush=True)
    mix += bed * gain[:,None]
    ramp = np.linspace(0, 1, min(3200,len(bed)//4))[:,None]
    mix[:len(ramp)] = mix[:len(ramp)]*ramp + bed[:len(ramp)]*(1-ramp)
    mix[-len(ramp):] = mix[-len(ramp):]*ramp[::-1] + bed[-len(ramp):]*(1-ramp[::-1])
    if row['room']=='evacuation':
        mix[:len(ramp)] *= ramp
        mix[-len(ramp):] *= ramp[::-1]
    mix *= min(1., .94/max(.01,float(np.max(np.abs(mix)))))
    pilot.wav(output / f"{row['number']:03}.wav", mix)


def main(output, mode='public'):
    output.mkdir(parents=True, exist_ok=True)
    if mode=='public':
        rows, source = reaction_rows(), edit.PORTRAITS
    elif mode=='remote':
        rows, source = picture_rows(REMOTE, include_gyo=True), montage.GYO
        preserve_broadcast_captions(rows)
    else:
        plan, source = (GYO,montage.REASONING) if mode=='gyo' else (REASONING,montage.OUTPUT)
        rows = picture_rows(plan)
    if any(row.get('speech') for row in rows):
        tts = pilot.load_kokoro()
        engine = tts, pilot.speaker_profiles(tts, CAST)
    else:
        engine = None
    for row in rows:
        if not row.get('keepAudio'):
            local_mix(row, engine, (output,source))
    path = output / 'calage-reactions.json'
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2)+'\n')
    print(path)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    flags = parser.add_mutually_exclusive_group()
    flags.add_argument('--reasoning',dest='mode',action='store_const',const='reasoning')
    flags.add_argument('--gyo',dest='mode',action='store_const',const='gyo')
    flags.add_argument('--remote',dest='mode',action='store_const',const='remote')
    parser.set_defaults(mode='public')
    args = parser.parse_args()
    main(args.output,args.mode)
