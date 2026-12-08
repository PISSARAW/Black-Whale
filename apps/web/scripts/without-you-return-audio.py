"""Carry the Black Whale room tone through Fugetsu’s return to Room 1011."""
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
    ship_time = t + 349
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 6.9, 7.2, 10.6, 11.0, 20], [.625, .625, .83, .83, .69, .69])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * distance
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, gain, pan in [
        (6.81,.010,.20), (7.27,.014,.14), (7.79,.016,.13), (8.30,.017,.03),
        (8.79,.015,.12), (9.25,.016,.03), (9.74,.015,-.08), (10.27,.013,.07),
        (10.78,.011,-.15), (11.24,.010,-.19), (11.68,.009,.04),
    ]:
        t = opening.clock(.19)
        step = .72 * opening.band(t, 72, 260) + .28 * opening.band(t, 320, 1450)
        step *= (1 - np.exp(-460 * t)) * np.exp(-34 * t)
        opening.add(mix, step, (at, gain, pan))
    for at, duration, gain, low, high, pan in [
        (1.52,.15,.018,218,1850,-.18),
        (8.99,.57,.012,115,654,.15),
        (11.68,.75,.010,313,1380,.08),
        (12.14,.71,.008,147,687,-.04),
        (13.56,.75,.0059,405,1800,.03),
        (14.63,.56,.007,437,1140,-.06),
        (19.37,.53,.004,157,780,.09),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('returnScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
