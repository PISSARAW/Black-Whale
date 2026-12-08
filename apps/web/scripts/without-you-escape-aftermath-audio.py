"""Lead with the sisters' breathing and save the sea for the cut to the pod."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-escape-reunion-audio.py')
spec = importlib.util.spec_from_file_location('reunion_audio', script)
reunion = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reunion)
opening = reunion.opening
RATE = opening.RATE


def spaces(mix):
    t = opening.clock(20)
    tunnel = np.interp(t, [0, 3.5, 7.5, 11.88, 12.13, 20], [.27, .24, .26, .27, 0, 0])
    opening.add(mix, opening.band(t, 153, 681) * tunnel, (0, .035, .23))
    sea = np.interp(t, [0, 11.62, 11.92, 12.11, 13.72, 15.42, 15.60, 20],
                    [0, 0, .21, .61, .96, .69, .10, .088])
    top = np.interp(t, [0, 15.44, 15.62, 20], [1, 1, .24, .24])
    for pan in [-.59, .57]:
        wash = .037 * opening.band(t, 55, 318) + top * .028 * opening.band(t, 275, 2060)
        opening.add(mix, wash * sea, (0, 1, pan))
    hit = opening.clock(.73)
    decay = (1 - np.exp(-185 * hit)) * np.exp(-11.5 * hit)
    hollow = .6 * opening.band(hit, 53, 201) + np.sin(2 * np.pi * 72 * hit) * .23
    opening.add(mix, hollow * decay, (15.02, .11, -.14))
    opening.add(mix, hollow * decay, (15.54, .021, .06))


def contacts(mix):
    marks = [
        (.08, .79, .015, 431, 2240, .10), (.47, .63, .010, 352, 1224, -.21),
        (2.73, .33, .010, 230, 1290, -.20), (5.72, .63, .010, 340, 1840, .16),
        (6.9, .45, .019, 113, 710, .09), (7.56, .27, .037, 110, 515, -.21),
        (7.84, .23, .029, 74, 382, .18), (8.34, .26, .039, 132, 612, -.26),
        (8.77, .26, .028, 87, 390, .22), (9.17, .24, .039, 119, 553, -.18),
        (9.59, .24, .030, 90, 390, .18), (10.01, .25, .033, 126, 535, -.25),
        (10.45, .26, .030, 77, 382, .21), (10.84, .24, .031, 123, 570, -.20),
        (11.28, .24, .027, 78, 449, .22),
    ]
    for at, length, gain, lo, hi, pan in marks:
        t = opening.clock(length)
        contour = np.sin(np.pi * (t / length) ** .56) ** 1.72
        opening.add(mix, opening.band(t, lo, hi) * contour, (at, gain, pan))


def main():
    out, previous_dir = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_dir / 'mix.wav')
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('escapeAftermathScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    spaces(mix)
    contacts(mix)
    reunion.threat.reveal.concert.rehearsal.passage.voices(mix, score, out)
    n = round(.032 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
