"""The sound perspectives for the concert exit, earplugs, and Keeney's launch."""

import json
from pathlib import Path
import runpy
import sys

import numpy as np


HERE = Path(__file__).parent
SHOTS = HERE.parent / 'demos/without-you-opening/shots'
SOUND = runpy.run_path(str(HERE / 'without-you-shot-audio.py'))
RATE, clock, band, add, fade, lowpass, reverb, melody, foley, write = (SOUND[key] for key in (
    'RATE', 'clock', 'band', 'add', 'fade', 'lowpass', 'reverb', 'melody', 'foley', 'write',
))


def touch_noise(rng, length, passband):
    time = clock(length)
    return band(rng, time, passband) * np.sin(np.pi * (time / length)**.68)**2.1


def motion_foley(mix, rng, times):
    for index, at in enumerate(times):
        sole = foley(rng, .31, (83 + 7 * (index % 4), 1250, 21 - 4 * (at > 10)))
        heel = foley(rng, .18, (290, 2110, 31))
        reverb(mix, sole, (at, .027 + .014 * (at > 10), -.19 + .28 * (index % 2)))
        add(mix, heel, (at + .027, .009, -.17 + .22 * (index % 2)))


def concert_route(rng, time, score):
    music = melody(rng, score['duration'], {'offset': -score['attack'], 'gain': .17, 'pan': -.13})
    distance = fade(time, 1.69, 5.98)
    sealed = fade(time, *score['muffle'])
    hall = music * (1 - .37 * distance[:, None])
    hall *= np.stack([1 - .23 * distance, 1 + .23 * distance], axis=1)
    mix = hall * (1 - sealed[:, None]) + .51 * lowpass(hall, 570) * sealed[:, None]
    for at, length, amount, position in [(.19, .56, .052, -.19), (4.09, .54, .023, -.21),
                                          (7.08, .73, .029, .18), (10.03, .41, .024, .11),
                                          (12.6, .89, .035, -.09), (14.19, .73, .038, -.10)]:
        add(mix, touch_noise(rng, length, (300, 2300)), (at, amount, position))
    motion_foley(mix, rng, [6.91, 7.64, 8.17, 8.71, 9.23, 9.77, 10.35, 10.78, 11.28,
                             11.69, 12.19, 12.62, 13.03, 13.48, 13.91, 14.33, 14.72])
    reverb(mix, foley(rng, .64, (119, 1960, 8.2)), (score['threshold'] + .1, .026, .29))
    return mix


def heart(rng, mix, time):
    for at in [3.02, 3.93, 4.82, 5.68, 6.52, 7.34, 8.13, 8.91, 9.68, 10.52, 11.36]:
        beat = clock(.41)
        carrier = np.sin(2 * np.pi * (59 * beat - 18 * beat**2))
        two = np.exp(-((beat - .060) / .032)**2) + .55 * np.exp(-((beat - .183) / .038)**2)
        add(mix, (carrier * .53 + .18 * band(rng, beat, (39, 139))) * two, (at, .105, .01))
    breath = .0065 * band(rng, time, (104, 283)) + .003 * band(rng, time, (235, 451))
    add(mix, breath * fade(time, 2.43, 3.24), (0, 1, -.035))


def covered_ears(rng, time, score):
    seal, contact = score['seal'], score['touch']
    sealed = fade(time, seal - .02, seal + .15)
    corridor = fade(time, score['crossing'] - .42, score['crossing'] + .9)
    air = melody(rng, score['duration'], {'offset': score['offset'], 'gain': .153, 'pan': -.17})
    body = .44 * lowpass(air, 448) + .045 * lowpass(air, 838)
    mix = air * (1 - sealed[:, None]) + body * (sealed * (1 - .16 * corridor))[:, None]
    heart(rng, mix, time)
    motion_foley(mix, rng, [4.79, 5.4, 5.99, 6.57, 7.15, 7.76, 8.36, 8.91, 9.46, 10.24, 10.92, 11.55])
    for at, length, gain, pan in [(seal - .25, .51, .036, .25), (4.11, .87, .028, .10), (5.84, .74, .032, .04),
                                  (7.43, .84, .044, -.10), (8.62, .9, .049, -.10), (10.64, .78, .027, .05)]:
        add(mix, touch_noise(rng, length, (220, 1830)), (at, gain, pan))
    cuff = touch_noise(rng, .61, (370, 3550)) * (0.82 + .18 * np.sin(clock(.61) * 3744)**2)
    add(mix, cuff, (contact - .06, .122, .22))
    opening = fade(time, contact, contact + .16) * (1 - fade(time, contact + .34, contact + .84))
    mix += (0.23 * air + .005 * band(rng, time, (690, 1450))[:, None]) * opening[:, None]
    return mix


def night_launch(rng, time, score):
    mix = np.zeros((len(time), 2))
    launch, impact, pan = (score[key] for key in ('launch', 'impact', 'pan'))
    movement = fade(time, launch, launch + .66) * (1 - fade(time, impact - .6, impact + .41))
    room = 1 - .64 * fade(time, pan + .18, 8.95)
    tread = .085 * band(rng, time, (43, 249)) + .016 * band(rng, time, (196, 1200))
    add(mix, movement * (tread + .014 * np.sin(2 * np.pi * (59 * time + 6 * time**2))), (0, 1, -.22))
    add(mix, room * .013 * band(rng, time, (51, 174)), (0, 1, .14))
    reverb(mix, foley(rng, .46, (147, 2900, 11.4)), (launch, .084, -.28))
    hit = foley(rng, 1.35, (45, 1050, 5.7))
    reverb(mix, hit, (impact, .21, -.44))
    splash = touch_noise(rng, 1.56, (274, 4410)) * np.exp(-2.72 * clock(1.56))
    add(mix, splash, (impact + .027, .26, -.41))
    for side in [-1, 1]:
        air = band(rng, time, (149, 639)) * .018 + band(rng, time, (670, 1820)) * .0079
        swell = .66 + .34 * np.sin((time * 2.1 + side * .23) + .17 * np.sin(time * 2.6))**2
        open_sea = .22 + .78 * fade(time, pan + .28, 9.83)
        add(mix, air * swell * open_sea, (0, 1, side * .57))
    for at, gain in [(2.05, .020), (4.32, .042), (5.14, .031)]:
        add(mix, touch_noise(rng, .54, (255, 1890)), (at, gain, -.045))
    add(mix, foley(rng, .42, (530, 2880, 17)), (5.60, .036, .28))
    return mix


def main(slug, output):
    score = json.loads((SHOTS / 'routeMusicScore.json').read_text())[slug]
    time = clock(score['duration'])
    builders = {'la-note-ouvre-l-issue': concert_route,
                'le-monde-derriere-les-bouchons': covered_ears,
                'la-camera-hesite-avec-keeney': night_launch}
    mix = builders[slug](np.random.default_rng(31325), time, score)
    tail = fade(time, 0, .11) * (1 - fade(time, score['duration'] - .46, score['duration']))
    write(output, mix * tail[:, None])


if __name__ == '__main__':
    main(sys.argv[1], Path(sys.argv[2]))
