"""Perspective beds for the second Without You wave. Dialogue stays with the master."""

from pathlib import Path
import runpy
import sys

import numpy as np


audio = runpy.run_path(str(Path(__file__).parents[3] / 'scripts/without-you-shot-audio.py'))
clock, band, add, fade, foley, reverb = (
    audio[key] for key in ('clock', 'band', 'add', 'fade', 'foley', 'reverb')
)


def room(mix, rng, settings):
    time, gain, pan, bands = settings
    body = band(rng, time, bands)
    add(mix, body, (0, gain, pan))


def opening(mix, rng, time):
    room(mix, rng, (time, .008, -.65, (196, 875)))
    room(mix, rng, (time, .0044, .43, (57, 385)))
    shoe = foley(rng, .25, (85, 815, 20))
    for at, gain, pan in [(0.18, .014, -.55), (.66, .021, -.39), (3.94, .014, -.27),
                          (5.62, .020, .23), (6.56, .032, -.24), (7.19, .036, -.44), (7.90, .033, -.61)]:
        reverb(mix, shoe, (at, gain, pan))
    sleeve = shape(rng, .88, (240, 1650))
    add(mix, sleeve, (4.09, .014, -.25))
    add(mix, sleeve, (7.35, .012, .08))


def shape(rng, length, frequencies):
    time = clock(length)
    return band(rng, time, frequencies) * np.sin(np.pi * time / length)**2


def knee(mix, rng, time):
    room(mix, rng, (time, .007, -.2, (85, 580)))
    scuff = foley(rng, .38, (158, 2110, 14))
    for at, gain, pan in [(1.46, .029, .42), (2.53, .024, .29), (4.94, .021, .23)]:
        add(mix, scuff, (at, gain, pan))
        add(mix, scuff, (at + .45, gain * .24, -.50))
        add(mix, scuff, (at + .73, gain * .12, .43))
    rush = shape(rng, 1.64, (79, 1340))
    reverb(mix, rush, (5.17, .040, -.19))
    for delay, gain, side in [(0, .027, -.63), (.14, .018, -.22), (.214, .008, .28)]:
        add(mix, scuff, (6.24 + delay, gain, side))
    add(mix, foley(rng, .29, (330, 2270, 22)), (6.79, .041, -.11))


def cloth(mix, rng, time):
    room(mix, rng, (time, .0038, .41, (68, 348)))
    tissue = shape(rng, .4, (190, 2050))
    for at, gain in [(1.24, .017), (2.13, .019), (3.33, .025), (4.74, .025), (5.93, .023), (6.49, .020)]:
        add(mix, tissue, (at, gain, -.26))
    for at in [.22, 1.01, 1.76, 2.47, 3.13, 3.76, 4.37, 4.98, 5.59, 6.18, 6.77, 7.35, 7.92, 8.50, 9.12, 9.76, 10.42]:
        beat = foley(rng, .23, (33, 122, 21))
        add(mix, beat, (at, .026 + .026 * fade(at, 1.1, 7.4), -.10))
        add(mix, beat, (at + .13, .020, -.13))
    add(mix, shape(rng, .52, (220, 1210)), (8.17, .018, .27))


def outside(mix, rng, time):
    sea = (fade(time, 1.55, 3.04) * (1 - fade(time, 6.56, 8.17)))
    for side in [-1, 1]:
        wave = band(rng, time, (32, 243)) + .25 * band(rng, time, (260, 925))
        wave *= .67 + .20 * np.sin(time * 2.61 + side * .58)
        add(mix, sea * wave, (0, .045, side * .59))
    resonance = band(rng, time, (83, 210)) * np.sin(2 * np.pi * 6 * time) ** 2
    add(mix, resonance * fade(time, 6.91, 7.88) * (1 - fade(time, 8.92, 10.61)), (0, .020, -.14))
    add(mix, shape(rng, .76, (252, 2100)), (9.45, .014, .12))


def foot(mix, rng, time):
    stale = (1 - fade(time, 2.67, 3.30)) * band(rng, time, (72, 410))
    add(mix, stale, (0, .013, -.39))
    pad = foley(rng, .18, (154, 1510, 28))
    reverb(mix, pad, (.63, .040, .32))
    reverb(mix, pad, (1.58, .031, .11))
    add(mix, pad, (2.79, .066, .43))
    add(mix, pad, (3.20, .040, .31))
    dry = fade(time, 2.55, 2.82) * band(rng, time, (325, 1345))
    add(mix, dry, (0, .0067, .45))
    add(mix, shape(rng, .85, (198, 1240)), (6.82, .024, -.17))
    add(mix, shape(rng, 1.06, (263, 1650)), (8.81, .015, -.18))


def main(kind, destination):
    jobs = {
        'opening': (12, opening), 'knee': (9, knee), 'cloth': (11, cloth),
        'outside': (11, outside), 'foot': (11, foot),
    }
    length, create = jobs[kind]
    time = clock(length)
    mix = np.zeros((len(time), 2))
    create(mix, np.random.default_rng(128827), time)
    level = fade(time, 0, .10) * (1 - fade(time, length - .21, length))
    audio['write'](destination, mix * level[:, None])


if __name__ == '__main__':
    main(sys.argv[1], Path(sys.argv[2]))
