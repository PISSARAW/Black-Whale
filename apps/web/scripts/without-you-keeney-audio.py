"""Carry the Black Whale room tone into Melody’s conversation with Keeney."""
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
    ship_time = t + 269
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = .625
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * distance
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, gain, pan in [
        (.78,.013,.29), (1.27,.014,.22), (1.77,.014,.17), (2.30,.012,.08),
        (16.51,.011,.07), (17.04,.010,.13), (17.58,.008,.26), (18.11,.006,.37)
    ]:
        t = opening.clock(.18)
        step = .72 * opening.band(t, 72, 260) + .28 * opening.band(t, 320, 1450)
        step *= (1 - np.exp(-460 * t)) * np.exp(-34 * t)
        opening.add(mix, step, (at, gain, pan))
    for at, duration, gain, low, high, pan in [
        (2.39,.41,.005,320,1600,.13), (7.65,.26,.004,155,710,-.15),
        (12.85,.33,.005,240,1030,.12), (16.34,.61,.005,343,1320,.16),
        (19.18,.58,.004,156,692,-.05),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('keeneyScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
