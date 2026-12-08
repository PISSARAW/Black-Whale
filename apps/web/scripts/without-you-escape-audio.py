"""Remix the score by perspective while retaining the original dialogue and effects."""

import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

SCRIPT = Path(__file__)
DEMO = SCRIPT.parents[1] / 'demos/without-you-opening'
spec = importlib.util.spec_from_file_location(
    'concert_recording', SCRIPT.with_name('without-you-concert-opening-audio.py')
)
concert = importlib.util.module_from_spec(spec)
spec.loader.exec_module(concert)
RATE = concert.RATE
SCORES = (
    'concertOpening', 'concertRun', 'launchBay', 'podFarewell',
    'podLaunch', 'codeReveal', 'escapeThreat',
)
# Direct flute, through the bulkhead, public address, left/right room reflections.
PERSPECTIVES = {
    'stage': (0.89, 0.03, 0.03, 0.09),
    'vision': (0.66, 0.08, 0.00, 0.52),
    'run': (0.20, 0.43, 0.07, 0.12),
    'speaker': (0.17, 0.16, 0.35, 0.14),
    'memory': (0.20, 0.28, 0.02, 0.13),
    'sea': (0.16, 0.30, 0.03, 0.18),
    'quiet': (0, 0, 0, 0),
}


def smooth(length):
    t = np.linspace(0, 1, length, endpoint=True, dtype=np.float32)
    return t * t * (3 - 2 * t)


def reconstruct(edit, stems):
    size = edit['duration'] * RATE
    dialogue_and_foley = np.zeros((size, 2), dtype=np.float32)
    recording = np.zeros_like(dialogue_and_foley)
    start = edit['start']
    chunk = 20 * RATE
    for offset in range(0, edit['duration'], 20):
        source = stems / f'without-you-{start + offset}-{start + offset + 20}'
        raw, rate = sf.read(source / 'mix.wav', dtype='float32')
        assert rate == RATE and raw.shape == (chunk, 2), source
        pos = offset * RATE
        index = offset // 20
        if index < len(SCORES):
            stem, rate = sf.read(source / 'flute-stem.wav', dtype='float32')
            assert rate == RATE and len(stem) >= len(raw), source
            raw -= stem[:len(raw)]
            notes = json.loads((DEMO / f'{SCORES[index]}Score.json').read_text())['phrase']
            cast = concert.performance(notes, with_vision=False)
            available = min(size - pos, len(cast))
            recording[pos:pos + available] += cast[:available]
        dialogue_and_foley[pos:pos + chunk] = raw
    return dialogue_and_foley, recording


def sound_marks(edit):
    marks = [('stage', 0), ('run', 20), ('run', 40), ('memory', 91.75), ('sea', 116.5), ('quiet', 130)]
    for a, b, _, acoustic in edit['cuts']:
        if a >= 130:
            continue
        fallback = next(mode for mode, point in reversed(marks[:6]) if b >= point)
        marks.extend([(acoustic, a), (fallback, b)])
    return sorted(dict((round(t * RATE), mode) for mode, t in marks).items())


def envelopes(edit, size):
    weight = np.zeros((size, 4), dtype=np.float32)
    marks = sound_marks(edit)
    for i, (start, mode) in enumerate(marks):
        end = marks[i + 1][0] if i < len(marks) - 1 else size
        new = PERSPECTIVES[mode]
        weight[start:end] = new
        length = min(end - start, round((0.04 if mode == 'quiet' else 0.19) * RATE))
        if i and length:
            old = np.asarray(PERSPECTIVES[marks[i - 1][1]])
            weight[start:start + length] = old + (np.asarray(new) - old) * smooth(length)[:, None]
    return weight


def filtered(stem, frequency, kind):
    return sosfilt(butter(2, frequency, btype=kind, fs=RATE, output='sos'), stem, axis=0).astype(np.float32)


def soft_reflections(music):
    result = np.zeros_like(music)
    for delay, strength in ((0.071, 0.47), (0.139, 0.31), (0.231, 0.18), (0.419, 0.11)):
        shift = round(delay * RATE)
        result[shift:] += music[:-shift, ::-1] * strength
    return result


def dying_echo(mix, music):
    source = music[round(6.48 * RATE):round(10.48 * RATE)].copy()
    length = len(source)
    env = np.sin(np.linspace(0, np.pi, length, dtype=np.float32)) ** 2
    offset = round(174.25 * RATE)
    mix[offset:offset + length] += source * (0.078 * env[:, None])


def remix(edit, stems):
    mix, flute = reconstruct(edit, stems)
    weight = envelopes(edit, len(mix))
    muffled = filtered(flute, 1070, 'lowpass')
    speaker = filtered(flute, (475, 2550), 'bandpass')
    dry = flute * weight[:, :1]
    dry += muffled * weight[:, 1:2]
    dry += speaker * weight[:, 2:3]
    dry += soft_reflections(flute) * weight[:, 3:4]
    mix += dry
    dying_echo(mix, muffled)
    assert np.isfinite(mix).all()
    assert np.max(np.abs(mix)) < 1, 'The new mix would clip'
    return mix


if __name__ == '__main__':
    edit = json.loads((DEMO / 'escapeEdit.json').read_text())
    target, stems = map(Path, sys.argv[1:])
    sf.write(target, remix(edit, stems), RATE, subtype='PCM_24')
