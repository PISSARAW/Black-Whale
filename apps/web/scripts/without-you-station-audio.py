"""Carry the Black Whale room tone into the Tier 3 police station."""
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
    ship_time = t + 289
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 2.12, 2.51, 10.05, 10.75, 20], [.625, .625, .80, .80, .71, .71])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        ventilator = .002 * opening.band(t, 188, 712) * np.clip((t - 1.83) / .61, 0, 1)
        mix[:, channel] = (motor + cabin) * distance + ventilator
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, gain, pan in [
        (1.84,.008,.25), (2.34,.015,.15), (2.87,.018,.06), (3.41,.019,-.055),
        (3.95,.017,-.11), (4.52,.018,-.13), (5.09,.016,-.11), (5.68,.015,-.14),
        (6.27,.013,-.12), (6.88,.010,-.1), (8.90,.011,-.12), (9.91,.013,-.13),
        (10.46,.014,-.12), (11.14,.011,-.1), (11.74,.008,-.08)
    ]:
        t = opening.clock(.18)
        step = .72 * opening.band(t, 72, 260) + .28 * opening.band(t, 320, 1450)
        step *= (1 - np.exp(-460 * t)) * np.exp(-34 * t)
        opening.add(mix, step, (at, gain, pan))
        opening.add(mix, step, (at + .042, gain * .18, -pan))
    for at, duration, gain, low, high, pan in [
        (7.31,.56,.004,352,1240,.14), (9.14,.18,.017,290,2260,.06),
        (9.37,.42,.012,115,714,.03), (12.29,.37,.005,240,1080,-.10),
        (17.47,.52,.005,173,731,.06), (19.13,.51,.006,153,639,.03),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('stationScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
