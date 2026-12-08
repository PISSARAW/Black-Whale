"""The end of the rehearsal, wind in the dump, and the van."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

COMET_RETURN_STEM = "Meteor-City-Retour-A-La-Comete-220-240s-V2-Kokoro-EN"
COMET_RETURN_LINES = [
    dict(role="Sheera", start=.24, end=1.98, text="He was born in the wrong place.", speed=1.13),
    dict(role="Paku", start=2.05, end=2.73, text="No...", speed=1.08),
    dict(role="Kuroro", start=2.85, end=4.55, text="Orange is full of energy.", speed=1.14),
    dict(role="Salassa", start=4.62, end=6.17, text="That's why I picked her!", speed=1.16, take_gain=.96),
]


def van_engine(time):
    roll = np.maximum(0, time - 17.08)
    pulse = np.clip((time - 16.61) / .37, 0, 1)
    frequency = 24.3 + 5.4 * pulse + 8.0 * np.minimum(roll, 1.05) - 2.25 * np.maximum(0, roll - 1.05) + 1.28 * np.sin(time * 9.3)
    phase = 2 * np.pi * np.cumsum(frequency) / RATE
    harmonics = np.sin(phase) + .57 * np.sin(2 * phase) + .26 * np.sin(3 * phase)
    levels = np.interp(time, [0, 16.57, 16.75, 17.08, 17.47, 18.29, 19.2, 19.96],
                      [0, 0, .057, .048, .104, .054, .024, .012])
    return levels * harmonics


def comet_return_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 92, 1510)
    air = bandpass(rng.normal(0, 1, len(time)), 95, 1730)
    gust = bandpass(rng.normal(0, 1, len(time)), 55, 390)
    turn = np.interp(time, [0, 4.97, 6.26, 6.62, 9.14, 12.26, 13.33, 15.93, 16.24, 20],
                     [0, 0, .55, 1, .84, .61, .34, .33, .71, .86])
    bed = room * (.020 - .010 * turn)
    bed += turn * (air * (.026 + .012 * np.sin(time * 1.71) ** 2) + .044 * gust)
    closing_theme = cue_music("Salassa", 7.10, 6.27)
    gain = np.interp(time[:len(closing_theme)], [0, .33, 1.84, 3.50, 4.67, 5.82, 6.27],
                     [0, .20, .14, .16, .16, .05, 0])
    put(bed, 0, bandpass(closing_theme, 88, 4600) * gain)
    pressure = np.interp(time, [6.62, 8.6, 9.16, 11.6, 12.3, 14.7, 16.68, 17.02, 20],
                         [0, 0, .015, .034, .006, .022, .048, 0, 0])
    bed += pressure * (np.sin(2 * np.pi * 43 * time) + .36 * np.sin(2 * np.pi * 47 * time))
    for begin, duration, level in ((10.79, .21, .073), (11.41, 1.0, .036), (14.2, .86, .027)):
        tail = time[:round(RATE * duration)]
        metal = bandpass(rng.normal(0, 1, len(tail)), 390, 3850)
        grain = np.sin(2 * np.pi * (390 * tail - 75 * tail ** 2))
        put(bed, begin, level * (metal + .35 * grain) * np.sin(np.pi * tail / duration) ** 2)
    bed += van_engine(time)
    for begin, duration, level in ((.51, .28, .024), (4.38, .44, .016), (6.28, .84, .038),
                                   (13.94, .36, .008), (16.15, .55, .033), (16.96, .18, .111),
                                   (17.12, .87, .041), (18.01, 1.29, .017)):
        tail = time[:round(RATE * duration)]
        air = bandpass(rng.normal(0, 1, len(tail)), 290, 3860)
        put(bed, begin, level * air * np.sin(np.pi * tail / duration) ** 2)
    for begin, pitch, volume in ((16.71, 133, .036), (16.98, 111, .078), (17.02, 277, .045)):
        tail = time[:RATE // 4]
        ring = np.sin(2 * np.pi * pitch * tail) * (1 - np.exp(-tail * 210)) * np.exp(-tail * 22)
        put(bed, begin, ring * volume)
    return bed
