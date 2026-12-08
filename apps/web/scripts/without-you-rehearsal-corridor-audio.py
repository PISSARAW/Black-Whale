"""Carry the rehearsal's room tone into the corridor with timed dialogue and foley."""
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


def ambience(mix):
    t = opening.clock(len(mix) / RATE)
    ship_time = t + 409
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, .62, 2.37, 3.25, 20], [.61, .64, .69, .73, .73])
    for channel in range(2):
        air = .0009 * opening.band(t, 102, 327) + .00061 * opening.band(t, 325, 745)
        mix[:, channel] = (motor + air) * distance
    tail = opening.clock(.19)
    page = opening.band(tail, 636, 3480) * np.exp(-22 * tail)
    opening.add(mix, page, (0, .00165, .08))


def latch(mix, at):
    t = opening.clock(.2)
    strike = opening.band(t, 92, 520) * .73 + opening.band(t, 1400, 3900) * .27
    strike *= (1 - np.exp(-820 * t)) * np.exp(-39 * t)
    opening.add(mix, strike, (at, .038, -.19))
    opening.add(mix, strike, (at + .031, .008, -.09))
    opening.add(mix, strike, (4.98, .018, -.26))


def steps(mix):
    for pan, footfalls in [
        (-.19, [.14, .57, 1.0, 1.46, 1.92, 2.4, 2.9, 3.48, 4.17, 4.9, 5.66, 6.41, 7.16, 7.91, 8.66, 9.41, 10.17, 10.92, 11.69, 12.48, 13.26, 14.08, 14.92, 15.78, 16.67]),
        (.17, [.36, .8, 1.25, 1.72, 2.22, 2.76, 3.32, 3.93, 4.61, 5.35, 6.13, 6.9, 7.68, 8.45, 9.23, 10.0, 10.78, 11.54, 12.31, 13.1, 13.94, 14.8, 15.67, 16.54]),
    ]:
        for index, at in enumerate(footfalls):
            t = opening.clock(.17)
            heel = .69 * opening.band(t, 82, 290) + .31 * opening.band(t, 341, 1870)
            shape = (1 - np.exp(-580 * t)) * (np.exp(-34 * t) + .17 * np.exp(-12 * t))
            gain = (.016 + .0028 * np.sin(index * 2.42)) * (.83 if at > 14 else 1)
            opening.add(mix, heel * shape, (at, gain, pan))
            opening.add(mix, heel * shape, (at + .039, .19 * gain, -pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('rehearsalCorridorScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    ambience(mix)
    latch(mix, score['doorLatchAt'])
    steps(mix)
    passage.voices(mix, score, out)
    n = round(.024 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
