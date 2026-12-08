"""English dialogue and sound transitions for the Without You finale."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-justice-confession-audio.py')
spec = importlib.util.spec_from_file_location('confession_audio', script)
confession = importlib.util.module_from_spec(spec)
spec.loader.exec_module(confession)
opening = confession.opening
RATE = opening.RATE


def ambience(mix):
    t = opening.clock(len(mix) / RATE)
    level = np.interp(t, [0, 2, 8, 28, 46, 51, 58, 134, 142, 186, 194, 201, 232, 260, 268],
                      [.85, .95, .58, .72, .51, .2, .55, .74, .48, .82, .62, .48, .37, .26, .16])
    for pan in (-.53, .52):
        air = .0029 * opening.band(t, 94, 330) + .0011 * opening.band(t, 305, 810)
        opening.add(mix, air * level, (0, 1, pan))


def foley(mix):
    for at, span, gain, low, high, pan in [
        (.10, .28, .015, 135, 1480, -.12), (1.08, .19, .023, 240, 1840, .10),
        (2.10, .19, .010, 90, 760, -.08), (2.87, .21, .014, 88, 830, .13),
        (3.58, .21, .013, 85, 780, -.09), (7.46, .31, .016, 122, 860, .19),
        (19.46, .13, .026, 1050, 5950, .10), (23.42, .24, .010, 300, 1690, -.09),
        (83.36, .23, .007, 312, 1540, -.15), (132.2, .27, .014, 320, 1840, .08),
        (138.73, .28, .018, 110, 1080, .04), (146.20, .31, .016, 434, 1690, -.11),
        (149.0, .40, .023, 570, 2760, .13), (161.53, .29, .014, 430, 1840, -.04),
        (164.37, .30, .013, 395, 1680, -.06), (171.62, .31, .015, 332, 1510, .12),
        (184.41, .37, .015, 429, 2410, -.09), (186.18, .20, .014, 88, 810, .03),
        (194.64, .28, .014, 528, 2050, .05), (218.53, .44, .008, 158, 840, -.10),
        (221.00, .47, .020, 448, 2280, .04), (231.28, .37, .012, 260, 1840, .10),
        (263.32, 3.65, .009, 90, 690, .01),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * t / span) ** 1.6 * np.exp(-1.4 * t / span)
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))
    confession.heartbeat(mix, [29.79, 30.69, 46.72, 47.76, 48.60, 49.81, 50.51, 51.67],
                         lambda at: .014 if at < 35 else .028)


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path, start=-1, dtype='float32')
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceFinaleScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2), dtype=np.float32)
    ambience(mix)
    foley(mix)
    voices = confession.resolve.hearing.concert.rehearsal.passage.voices
    voices(mix, score, out, {
        'zhang': 'am_onyx', 'attorney': 'af_alloy', 'vantine': 'am_echo',
        'benjamin': 'am_fenrir', 'luzurus': 'am_eric', 'basho': 'am_puck', 'kurapika': 'af_aoede',
    })
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    tail = round(.24 * RATE)
    mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
    peak = np.max(np.abs(mix))
    if peak > .94:
        # Leave the ambience join untouched and round off only isolated loud peaks.
        loud = np.abs(mix) > .82
        mix[loud] = np.sign(mix[loud]) * (.82 + .12 * np.tanh((np.abs(mix[loud]) - .82) / .12))
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
