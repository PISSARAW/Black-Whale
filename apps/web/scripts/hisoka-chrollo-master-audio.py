"""Carry the mastered dialogue intact and score only the new footage."""

from hashlib import sha256
from pathlib import Path
import subprocess
import wave

import numpy as np

RATE = 48000
SAMPLES = RATE // 24


def decode_audio(path):
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-map', '0:a:0',
           '-ac', '2', '-ar', str(RATE), '-f', 's16le', 'pipe:1']
    return np.frombuffer(subprocess.check_output(cmd), dtype='<i2').reshape((-1, 2))


def ramp(data, entrance):
    width = min(data.shape[0], RATE // 125)
    if not width:
        return
    gain = np.linspace(0, 1, width)
    if entrance:
        data[:width] = data[:width] * gain[:, None]
    else:
        data[-width:] = data[-width:] * gain[::-1, None]


def bed(score, shot):
    size = shot['frames'] * SAMPLES
    phase = (shot['sourceFrame'] * SAMPLES + shot['chapter'] * 25813) % len(score)
    samples = score[(phase + np.arange(size)) % len(score)] / 32768.
    gain = .055 if shot.get('sound') not in {'breath', 'hush'} else .030
    return samples.astype(np.float32) * gain


def noise(t, rng):
    raw = rng.standard_normal(t.size)
    return np.convolve(raw, [.12, .25, .26, .25, .12], mode='same')


def damped(t, settings):
    frequency, end, damping = settings
    return np.sin(2 * np.pi * (frequency * t + (end - frequency) * t * t / 2)) * np.exp(-damping * t)


def foley(t, sound, rng):
    hiss = noise(t, rng)
    if sound == 'ring':
        return .055 * damped(t, (777, 723, 2.8)) + .032 * damped(t, (1183, 1120, 3.2))
    if sound in {'hit', 'foot', 'click'}:
        pitch = {'hit': 93, 'foot': 61, 'click': 1130}[sound]
        ring = damped(t, (pitch, pitch * .33, 26))
        return (.073 * ring + .041 * hiss * np.exp(-45 * t))
    if sound == 'gum':
        return .032 * damped(t, (255, 125, 9)) + .029 * hiss * np.exp(-9 * t)
    if sound == 'blast':
        return .14 * damped(t, (65, 18, 4.4)) + .15 * hiss * np.exp(-7.8 * t)
    if sound == 'breath':
        return .039 * hiss * np.sin(np.pi * np.minimum(1, t * 1.4)) ** 2
    return .011 * hiss * np.exp(-2.6 * t)


def add_cue(audio, cue, rng):
    sound, at, pan = cue
    onset = round(max(0., at) * len(audio))
    count = min(RATE if sound not in {'blast', 'ring'} else RATE * 2, len(audio) - onset)
    if count <= 1:
        return
    t = np.arange(count) / RATE
    tone = foley(t, sound, rng)
    tone *= np.minimum(1., t * 250)
    tone[-min(count, 1000):] *= np.linspace(1, 0, min(count, 1000))
    audio[onset:onset + count] += tone[:, None] * np.asarray([1 - pan * .35, 1 + pan * .35])


def sound_design(score, shot):
    audio = bed(score, shot)
    seed = int.from_bytes(sha256(shot['id'].encode()).digest()[:4], 'big')
    rng = np.random.default_rng(seed)
    cue = shot.get('sound', 'hush')
    if cue == 'blast':
        onset = next((p.get('from', .52) for p in shot.get('props', []) if p['kind'] == 'flash'), .52)
    else:
        onset = .29 if cue in {'foot', 'click'} else .42
    # The small secondary strikes track the authored starts.
    add_cue(audio, (cue, onset, .04), rng)
    accents = [
        event['at'] + .075 for actor in shot['actors'] for event in actor.get('beats', [])
        if event['action'] in {'punch', 'kick', 'toss'}
    ]
    for at in sorted(set(round(x, 2) for x in accents))[:4]:
        add_cue(audio, ('hit', min(.95, at), -.25 + .5 * rng.random()), rng)
    samples = (np.clip(audio, -.72, .72) * 32767).astype('<i2')
    ramp(samples, True)
    ramp(samples, False)
    return samples


def compose_audio(chapters, sources, destination):
    original_path, score_path = sources
    original = decode_audio(original_path)
    score = decode_audio(score_path)
    with wave.open(str(destination), 'wb') as out:
        out.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        for section in chapters:
            cursor = section['sourceStartFrame']
            for shot in section['shots']:
                at = shot['sourceFrame']
                base = original[cursor * SAMPLES:at * SAMPLES].copy()
                ramp(base, cursor > 0)
                ramp(base, False)
                out.writeframesraw(base.tobytes())
                out.writeframesraw(sound_design(score, shot).tobytes())
                cursor = at
            end = section['sourceEndFrame']
            base = original[cursor * SAMPLES:end * SAMPLES].copy()
            assert len(base) == (end - cursor) * SAMPLES
            ramp(base, True)
            out.writeframesraw(base.tobytes())
