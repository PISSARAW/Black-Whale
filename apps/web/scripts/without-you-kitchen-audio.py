"""Continue the ship ambience through Melody's discovery in Room 1010."""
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
    ship_time = t + 189
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 3.5, 4.2, 20], [.62, .62, .70, .70])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        ventilation = .0021 * opening.band(t, 245, 860) * np.clip((t - 3.45) / .38, 0, 1)
        mix[:, channel] = (motor + cabin) * distance + ventilation
    n = round(.035 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def feet(mix):
    times = [.43, 1.05, 1.67, 2.28, 2.90, 3.52, 4.08, 4.64, 5.18, 5.64]
    for i, at in enumerate(times):
        t = opening.clock(.19)
        step = .7 * opening.band(t, 76, 260) + .23 * opening.band(t, 350, 1380)
        step *= (1 - np.exp(-480 * t)) * np.exp(-31 * t)
        opening.add(mix, step, (at, .015 + .0016 * np.cos(i * 2.1), .19 - i * .028))


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (6.10, .49, .008, 430, 1170, .17),
        (7.54, .44, .012, 108, 596, -.21),
        (8.46, .77, .010, 185, 1050, -.28),
        (9.96, .37, .011, 380, 1860, -.13),
        (10.42, .64, .019, 410, 2660, -.14),
        (11.65, .56, .024, 610, 3430, -.14),
        (12.15, .37, .013, 420, 1860, -.09),
        (19.18, .37, .006, 240, 721, .09),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .74) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('kitchenScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    feet(mix)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
