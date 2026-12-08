"""Bridge the lifeboat, Magical Worm, and Room 1011 without spoken narration."""
import importlib.util
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-escape-aftermath-audio.py')
spec = importlib.util.spec_from_file_location('aftermath_audio', script)
aftermath = importlib.util.module_from_spec(spec)
spec.loader.exec_module(aftermath)
opening = aftermath.opening
RATE = opening.RATE


def spaces(mix):
    time = opening.clock(20)
    sea = np.interp(time, [0, 1.19, 2.95, 3.05, 20], [.088, .11, .080, 0, 0])
    for pan in [-.59, .57]:
        wash = .037 * opening.band(time, 55, 318) + .00672 * opening.band(time, 275, 2060)
        opening.add(mix, wash * sea, (0, 1, pan))
    tunnel = np.interp(time, [0, 2.99, 3.19, 7.03, 8.84, 10.19, 20], [0, 0, .27, .30, .15, 0, 0])
    opening.add(mix, opening.band(time, 153, 681) * tunnel, (0, .035, .23))
    room = np.interp(time, [0, 7.32, 8.24, 9.44, 11.53, 20], [0, 0, .37, 1, 1, 1])
    shimmer = .0018 * opening.band(time, 123, 480) + .00085 * np.sin(2 * np.pi * 42.8 * time)
    opening.add(mix, room * shimmer, (0, 1, .05))


def foley(mix):
    for at, span, gain, low, high, pan in [
        (3.04, .28, .037, 111, 657, -.14), (3.78, .63, .013, 350, 1860, .16),
        (4.58, .24, .027, 105, 529, .20), (5.44, .34, .018, 145, 544, -.15),
        (6.60, .32, .014, 122, 586, -.28), (8.62, .29, .039, 91, 629, .22),
        (9.12, .36, .024, 95, 585, .08), (10.08, .38, .020, 211, 1241, -.27),
        (10.77, .58, .011, 321, 1514, -.14), (11.58, .86, .029, 245, 2280, .14),
        (13.46, .72, .017, 317, 2007, .24), (15.76, .93, .008, 413, 1660, -.19),
        (17.90, .84, .009, 383, 1610, .13),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .58) ** 1.74
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))
    t = opening.clock(.15)
    latch = opening.band(t, 390, 3600) * (1 - np.exp(-1420 * t)) * np.exp(-68 * t)
    opening.add(mix, latch, (7.31, .039, -.19))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    mix = np.zeros((20 * RATE, 2))
    spaces(mix)
    foley(mix)
    n = round(.032 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
