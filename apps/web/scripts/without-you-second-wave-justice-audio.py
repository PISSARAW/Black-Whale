"""Stereo room tones and Foley for the second-wave Tour takes."""

from pathlib import Path
import runpy
import sys

import numpy as np


base = runpy.run_path(str(Path(__file__).with_name('without-you-shot-audio.py')))
add, band, clock, fade, foley, lowpass, reverb, write = (
    base[name] for name in ('add', 'band', 'clock', 'fade', 'foley', 'lowpass', 'reverb', 'write')
)

SHOTS = {
    'la-distance-reglementaire': (11, 54, -0.27),
    'le-proces-verbal-a-son-propre-cadre': (17, 41, 0.17),
    'l-aveu-reste-chez-melody': (35, 44, -0.18),
    'le-dehors-tient-sous-un-pouce': (17, 58, 0.24),
    'kacho-doit-prendre-la-porte': (15, 45, 0.21),
}


def air(mix, rng, mark):
    duration, frequency, pan = mark
    time = clock(duration)
    floor = band(rng, time, (43, 260)) * .0011
    ventilation = band(rng, time, (80, 480)) * .0021
    motor = .0014 * np.sin(2 * np.pi * frequency * time) * (.86 + .14 * np.sin(time * .67))
    add(mix, floor + motor + ventilation, (0, 1, pan))


def fabric(mix, rng, cue):
    at, length, gain, pan = cue
    time = clock(length)
    swish = band(rng, time, (365, 2810)) * np.sin(np.pi * time / length)**2.9
    add(mix, swish, (at, gain, pan))


def step(mix, rng, cue):
    at, gain, pan = cue
    heel = foley(rng, .25, (74, 558, 27))
    sole = foley(rng, .25, (471, 2180, 52))
    reverb(mix, heel * .65 + sole * .24, (at, gain, pan))


def distance(mix, rng):
    for cue in [(.79, .020, .42), (1.28, .014, .37), (2.01, .017, -.36), (2.62, .018, -.52),
                (3.19, .013, -.27), (3.86, .017, -.23), (4.56, .014, -.38), (5.13, .013, .28),
                (5.94, .010, -.21), (6.58, .012, -.27), (7.29, .014, .38), (7.84, .017, .42),
                (8.35, .012, .32), (8.90, .015, -.37), (8.90, .016, .24), (9.44, .017, -.35),
                (9.44, .016, .29), (9.98, .015, -.36), (9.98, .014, .25), (10.47, .012, -.29),
                (10.47, .013, .29)]:
        step(mix, rng, cue)
    fabric(mix, rng, (1.14, .69, .0084, .37))
    fabric(mix, rng, (7.79, .61, .0055, -.24))


def office(mix, rng, slug):
    if slug == 'l-aveu-reste-chez-melody':
        fabric(mix, rng, (3.81, .74, .0058, -.27))
        fabric(mix, rng, (5.45, .52, .0039, .43))
        fabric(mix, rng, (29.69, .59, .0050, -.36))
        fabric(mix, rng, (31.7, .48, .0041, -.31))
        return
    fabric(mix, rng, (6.63, .52, .0048, .41))
    fabric(mix, rng, (12.1, .85, .0068, -.34))
    tap = foley(rng, .19, (332, 1610, 49))
    add(mix, tap, (12.946, .0095, -.36))


def wing(mix, rng):
    time = clock(17)
    body = band(rng, time, (120, 565)) * .0024
    corridor = band(rng, time, (320, 1150)) * .0031 * fade(time, 8.3, 13.7)
    add(mix, body * (1 - .55 * fade(time, 8.3, 13.7)), (0, 1, .33))
    add(mix, corridor, (0, 1, -.57))
    fabric(mix, rng, (5.48, .57, .0087, .23))
    fabric(mix, rng, (8.75, .66, .0062, .34))
    case = foley(rng, .22, (320, 1920, 38))
    add(mix, case, (8.99, .011, .32))


def route(mix, rng):
    for index, at in enumerate(np.arange(2.46, 14.27, .45)):
        sole = foley(rng, .24, (74, 1830, 31))
        depth = float(fade(np.array([at]), 3.29, 6.55)[0] * (1 - fade(np.array([at]), 12.34, 13.85)[0]))
        through = lowpass(sole, 1510 - 1280 * depth)
        pan = -.36 + .63 * at / 15 + .045 * (-1)**index
        reverb(mix, through, (at, .023 * (1 - .69 * depth), pan))
    fabric(mix, rng, (13.46, .61, .008, .35))


def main(slug, destination):
    mark = SHOTS[slug]
    time = clock(mark[0])
    rng = np.random.default_rng(71149 + len(slug) * 31)
    mix = np.zeros((time.size, 2))
    air(mix, rng, mark)
    if slug == 'la-distance-reglementaire':
        distance(mix, rng)
    elif slug == 'le-dehors-tient-sous-un-pouce':
        wing(mix, rng)
    elif slug == 'kacho-doit-prendre-la-porte':
        route(mix, rng)
    else:
        office(mix, rng, slug)
    mix *= (.15 + .85 * fade(time, 0, .16))[:, None]
    mix *= (1 - .87 * fade(time, mark[0] - .35, mark[0]))[:, None]
    write(destination, mix)


if __name__ == '__main__':
    main(*sys.argv[1:])
