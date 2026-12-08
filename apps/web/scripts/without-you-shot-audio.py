"""Small stereo Foley and flute functions for the standalone Without You shots."""

import json
from pathlib import Path
import runpy
import wave

import numpy as np


HERE = Path(__file__).resolve().parent
SCORES = HERE.parent / 'demos/without-you-opening'
BASE = runpy.run_path(str(HERE / 'without-you-two-kachos-audio.py'))
RATE, clock, band = (BASE[key] for key in ('RATE', 'clock', 'band'))


def add(mix, signal, cue):
    if round(cue[0] * RATE) < len(mix):
        BASE['add'](mix, signal, cue)


def fade(time, start, end):
    unit = np.clip((time - start) / (end - start), 0, 1)
    return unit**2 * (3 - 2 * unit)


def lowpass(samples, cutoff):
    size = len(samples)
    frequencies = np.fft.rfftfreq(size, 1 / RATE)
    response = 1 / (1 + (frequencies / cutoff)**4)
    weights = response[:, None] if samples.ndim > 1 else response
    return np.fft.irfft(np.fft.rfft(samples, axis=0) * weights, n=size, axis=0)


def reverb(mix, signal, cue):
    at, gain, pan = cue
    add(mix, signal, cue)
    for delay, reflection, side in [(.045, .24, -.61), (.089, .13, .57), (.171, .088, -.38), (.284, .043, .36)]:
        add(mix, signal, (at + delay, gain * reflection, side))


def flute_note(rng, length, note):
    start, pitch, strength = note
    time = clock(length)
    attack = fade(time, 0, .112)
    release = 1 - fade(time, length - .133, length)
    vibrato = np.sin(2 * np.pi * 5.1 * time + start) * (1 - np.exp(-4.8 * time))
    cents = -13 * np.exp(-22 * time) + 9 * vibrato + 2.2 * np.sin(2 * np.pi * 2.1 * time)
    phase = 2 * np.pi * np.cumsum(440 * 2**((pitch - 69) / 12 + cents / 1200)) / RATE
    tone = np.sin(phase) + .221 * np.sin(2 * phase + .42) + .061 * np.sin(3 * phase - .4)
    air = band(rng, time, (940, 3750)) * (.026 + .073 * np.exp(-16 * time))
    dynamics = (.81 + .19 * np.sin(np.pi * time / length) + .045 * vibrato) * strength
    return (tone + air) * attack * release * dynamics


def melody(rng, length, options=None):
    """Mix the film's four-column score. Offset is the score time at the first picture."""
    settings = options or {}
    name = settings.get('score', 'concertOpening')
    offset = settings.get('offset', 0)
    speed = settings.get('speed', 1)
    gain = settings.get('gain', .113)
    pan = settings.get('pan', -.06)
    phrase = json.loads((SCORES / f'{name}Score.json').read_text())['phrase']
    lead = max(0, round(offset * RATE / speed))
    mix = np.zeros((len(clock(length)) + lead, 2))
    for start, stop, pitch, strength in phrase:
        at = start / speed + lead / RATE - offset / speed
        if at >= len(mix) / RATE:
            break
        note = flute_note(rng, (stop - start) / speed, (start, pitch, strength))
        reverb(mix, note, (at, gain, pan))
    return mix[lead:]


def foley(rng, length, tone):
    low, high, decay = tone
    time = clock(length)
    return band(rng, time, (low, high)) * (1 - np.exp(-410 * time)) * np.exp(-decay * time)


def write(destination, mix):
    if not np.all(np.isfinite(mix)):
        raise ValueError('The mix contains invalid samples')
    peak = np.max(np.abs(mix))
    pcm = np.round(mix * (.82 / max(.82, peak)) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as output:
        output.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())
