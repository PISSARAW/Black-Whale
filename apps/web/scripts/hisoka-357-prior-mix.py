"""Carry original timing and already mixed tracks over unchanged chapter cuts."""
from pathlib import Path
import json

import numpy as np


FPS = 24


def shot_offsets(shots):
    offset, positions = 0, {}
    for shot in shots:
        positions[shot['id']] = (offset, shot)
        offset += shot['frames']
    return positions


def reusable_cues(prior, shifts):
    result = []
    for cue in prior:
        shot = cue['id'].rsplit('-', 1)[0]
        if shot not in shifts:
            continue
        frames = shifts[shot]
        shifted = dict(cue)
        for field in ('start', 'end', 'voiceStart', 'voiceEnd', 'slotEnd'):
            shifted[field] += frames/FPS
        if 'mouthMotion' in cue:
            shifted['mouthMotion'] = dict(cue['mouthMotion'])
            shifted['mouthMotion']['firstFrame'] += frames
        shifted.pop('raw', None)
        result.append(shifted)
    return result


def prior_edit(previous, shots, path):
    cuts = shot_offsets(previous)
    fresh = shot_offsets(shots)
    spans, shifts = [], {}
    for identity, (target, shot) in fresh.items():
        old = cuts.get(identity)
        if (not old or old[1]['frames'] != shot['frames'] or old[1].get('speech') != shot.get('speech')
                or shot.get('plate', {}).get('sound') == 'blast'):
            continue
        source = old[0]
        shifts[identity] = target-source
        if spans and (spans[-1][0]+spans[-1][2],spans[-1][1]+spans[-1][2]) == (source,target):
            start, end, length = spans.pop()
            spans.append((start,end,length+shot['frames']))
        else:
            spans.append((source,target,shot['frames']))
    cues = reusable_cues(json.loads((path/'dialogue.json').read_text()),shifts)
    return spans, cues


def carry(mix, prior, settings):
    rate, spans = settings
    step = rate//FPS
    fade_n = round(rate*.075)
    fade = np.linspace(0,1,fade_n,dtype=np.float32)[:,None]
    original = np.frombuffer(prior,dtype='<f4').reshape(-1,2)
    for source, target, frames in spans:
        begin, end = target*step, (target+frames)*step
        piece = original[source*step:(source+frames)*step]
        segment = mix[begin:end]
        segment[fade_n:-fade_n] = piece[fade_n:-fade_n]
        segment[:fade_n] *= 1-fade
        segment[:fade_n] += fade*piece[:fade_n]
        segment[-fade_n:] *= fade
        segment[-fade_n:] += (1-fade)*piece[-fade_n:]


def reuse(project, shots, ffmpeg):
    master, picture = project
    root = Path(master)/'reprise-357-v6'/'.controle'
    if not all((root/name).is_file() for name in ('mix.m4a','dialogue.json')):
        return [], [], b''
    previous = json.loads(picture.with_name('shots-v6.json').read_text())
    spans, cues = prior_edit(previous,shots,root)
    source = ffmpeg('-v','error','-i',root/'mix.m4a','-ac',2,'-f','f32le','-').stdout
    return spans, cues, source
