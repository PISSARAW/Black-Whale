"""Carry the ship's hum into the study and mix the concealed conversation."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-passage-audio.py')
spec = importlib.util.spec_from_file_location('passage_audio', script)
passage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(passage)
opening = passage.opening
RATE = opening.RATE

def room(mix, previous):
    t = opening.clock(20)
    ship_time = t + 169
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 2.42, 2.78, 20], [.76, .76, .62, .62])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * distance
    n = round(.023 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (.63, .61, .005, 190, 790, -.11),
        (5.10, .26, .012, 770, 2800, -.24),
        (5.48, .51, .023, 420, 3450, -.22),
        (5.87, .19, .011, 320, 2130, -.18),
        (17.28, .51, .0075, 410, 1800, .21),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .72) ** 2
        opening.add(mix, sound, (at, gain, pan))
    for at, gain, pan in [(17.89, .017, .23), (18.52, .014, .31), (19.18, .011, .41), (19.79, .009, .49)]:
        t = opening.clock(.23)
        step = (.7 * opening.band(t, 76, 260) + .23 * opening.band(t, 350, 1380))
        step *= (1 - np.exp(-485 * t)) * np.exp(-31 * t)
        opening.add(mix, step, (at, gain, pan))


def keyed_signal(mix, signal):
    blocks = signal['code']
    unit = (signal['end'] - signal['start']) / sum(3 if code == '-' else 1 for code in blocks)
    at = signal['start']
    for code in blocks:
        duration = unit * (3 if code == '-' else 1)
        if code != ' ':
            t = opening.clock(duration)
            edge = np.minimum(1, np.minimum(t, duration - t) / .009)
            pitch = np.sin(2 * np.pi * 2670 * t) + .18 * np.sin(2 * np.pi * 5210 * t)
            gain = signal.get('gain', .0069 if at < 12 else .0047)
            opening.add(mix, pitch * np.maximum(edge, 0) ** 2, (at, gain, signal.get('pan', -.23)))
        at += duration


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('studyScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    for signal in score['signals']:
        keyed_signal(mix, signal)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
