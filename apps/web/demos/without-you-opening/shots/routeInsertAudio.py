"""Stereo perspective for the four standalone escape inserts."""

from pathlib import Path
import runpy
import sys

import numpy as np


audio = runpy.run_path(str(Path(__file__).parents[3] / 'scripts/without-you-shot-audio.py'))
clock, band, add, fade, foley, reverb = (
    audio[key] for key in ('clock', 'band', 'add', 'fade', 'foley', 'reverb')
)


def corridor(mix, rng):
    time = clock(8)
    bed = .0078 * band(rng, time, (67, 390))
    bed += .005 * np.sin(2 * np.pi * 62 * time)
    add(mix, bed, (0, 1, -.13))
    shoe = foley(rng, .17, (62, 605, 31))
    for i, at in enumerate([.61, 1.18, 1.71, 2.28, 2.81, 3.22]):
        add(mix, shoe, (at, .060 + .007 * i, (-1)**i * .24))
    heard = foley(rng, .29, (185, 2460, 23))
    add(mix, heard, (3.31, .104, .58))
    add(mix, audio['lowpass'](heard, 360), (3.45, .038, -.63))
    for at, pan in [(3.98, .42), (4.39, .48), (4.83, .31), (5.30, .21), (5.75, .22), (6.20, .18), (6.78, .35)]:
        reverb(mix, shoe, (at, .037 - .0034 * (at - 4), pan))
    time = clock(1.18)
    breath = band(rng, time, (240, 1380)) * np.sin(np.pi * time / 1.18)**2
    for at, gain, pan in [(.65, .014, -.22), (2.18, .018, -.28), (4.28, .022, -.26), (6.31, .020, -.17)]:
        add(mix, breath, (at, gain, pan))


def stairwell(mix, rng):
    time = clock(8.5)
    vent = band(rng, time, (59, 299)) * (.42 + .25 * fade(time, 2, 7))
    add(mix, vent, (0, .020, .18))
    step = foley(rng, .29, (68, 1120, 19))
    for offset, pan, gain in [(0, -.47, .035), (.29, -.16, .061), (.50, .48, .072)]:
        for t in [.46, .87, 1.39, 1.87, 2.36, 2.81, 3.29, 3.81, 4.33, 4.86, 5.39, 5.92, 6.40]:
            if pan == -.47 and t > 2.85:
                break
            reverb(mix, step, (t + offset, gain * (.60 + .064 * t), pan))
    time = clock(1.25)
    strike = foley(rng, 1.25, (260, 3020, 15))
    for pitch, mass in [(371, .11), (642, .32), (992, .20), (1502, .11)]:
        strike += np.sin(2 * np.pi * pitch * time) * mass * np.exp(-time * (6 + pitch / 192))
    reverb(mix, strike, (6.87, .072, .32))


def gate(mix, rng, origin):
    span = len(mix) / audio['RATE'] - origin
    time = clock(span)
    swell = fade(time, .76, 1.70) * (1 - fade(time, 5.10, 7.03))
    motor = .034 * band(rng, time, (31, 164)) + .010 * band(rng, time, (115, 446))
    motor += .023 * np.sin(2 * np.pi * (46.9 * time + .83 * np.sin(time * .77)))
    add(mix, motor * swell, (origin, 1, -.11))
    room = fade(time, 1, 2.7) * band(rng, time, (160, 1000))
    add(mix, room, (origin, .012, -.58))
    add(mix, np.roll(room, 690), (origin, .010, .63))
    reverb(mix, foley(rng, .22, (640, 4720, 36)), (origin + .69, .127, .23))
    reverb(mix, foley(rng, .47, (108, 1270, 12)), (origin + .86, .078, -.30))
    pulse = foley(rng, .23, (54, 1150, 28))
    for t in [1.76, 2.20, 2.66, 3.16, 3.63, 4.12, 4.68, 5.17, 5.74, 6.30]:
        reverb(mix, pulse, (origin + t, .055 - .0042 * (t - 1.7), -.34 + .18 * np.cos(7 * t)))


def match(mix, rng):
    score = audio['melody'](rng, 20, {'score': 'launchBay', 'gain': .12, 'pan': -.14})[:len(mix)]
    time = clock(9)
    sleeve = band(rng, time, (950, 1780)) * fade(time, .08, .34)
    mix += score * (1 - fade(time, 1.46, 1.62))[:, None]
    mix += audio['lowpass'](score, 590) * (fade(time, 1.47, 1.62) * (1 - fade(time, 1.62, 2.35)))[:, None] * .25
    add(mix, sleeve * (1 - fade(time, 1.40, 1.59)), (0, .008, .13))
    contact = foley(rng, .18, (990, 5540, 24))
    reverb(mix, contact, (1.473, .066, .24))
    gate(mix, rng, 25 / 24)


def main(kind, destination):
    choices = {
        'guard': (8, 8131, corridor),
        'stairs': (8.5, 8134, stairwell),
        'bay': (8, 8141, lambda mix, rng: gate(mix, rng, 0)),
        'note': (9, 8143, match),
    }
    duration, seed, create = choices[kind]
    time = clock(duration)
    mix = np.zeros((len(time), 2))
    create(mix, np.random.default_rng(seed))
    tail = fade(time, 0, .14) * (1 - fade(time, duration - .33, duration))
    audio['write'](destination, mix * tail[:, None])


if __name__ == '__main__':
    main(sys.argv[1], Path(sys.argv[2]))
