"""Footfalls, English dialogue and Mosquitone replies in the banquet planning scene."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-study-audio.py')
spec = importlib.util.spec_from_file_location('study_audio', script)
study = importlib.util.module_from_spec(spec)
spec.loader.exec_module(study)
opening = study.opening
RATE = opening.RATE


def room(mix, previous):
    t = opening.clock(20)
    ship_time = t + 249
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * .625
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def footsteps(mix):
    cues = [
        (1.18, .014, -.05), (1.69, .013, .08), (2.19, .009, .18), (2.68, .007, .25),
        (3.97, .018, -.14), (4.54, .017, -.15), (5.07, .019, -.12), (5.61, .016, -.10),
        (6.17, .017, -.14), (6.69, .017, -.17), (7.28, .015, -.15), (7.83, .015, -.16),
        (8.35, .014, -.17), (8.92, .014, -.15), (9.49, .013, -.15), (9.99, .012, -.15),
        (5.46, .012, .15), (6.03, .013, .17), (6.63, .013, .17), (7.22, .013, .14),
        (7.88, .013, .14), (8.49, .012, .10), (9.16, .012, .12), (9.81, .011, .12),
    ]
    for at, gain, pan in cues:
        t = opening.clock(.18)
        step = .72 * opening.band(t, 72, 260) + .28 * opening.band(t, 320, 1450)
        step *= (1 - np.exp(-460 * t)) * np.exp(-34 * t)
        opening.add(mix, step, (at, gain, pan))


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (.62, .52, .006, 365, 1250, .04), (1.79, .51, .007, 125, 680, .23),
        (7.52, .38, .006, 320, 1450, -.15), (12.52, .43, .005, 345, 1200, .21),
        (17.19, .39, .005, 455, 1360, -.12),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .71) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('banquetPlanScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    footsteps(mix)
    foley(mix)
    for signal in score['signals']:
        study.keyed_signal(mix, signal)
    study.passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
