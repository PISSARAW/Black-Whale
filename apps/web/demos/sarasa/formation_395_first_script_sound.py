"""Dino Hunter, the walk to rehearsal, and the first script."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

FIRST_SCRIPT_STEM = "Meteor-City-Le-Premier-Scenario-200-220s-V2-Kokoro-EN"
FIRST_SCRIPT_LINES = [
    dict(role="Paku", start=.50, end=1.59, text="What's that book?", speed=1.12),
    dict(role="Sheera", start=1.65, end=2.63, text="Dino Hunter.", speed=1.15),
    dict(role="Paku", start=2.66, end=3.55, text="Again?", speed=1.12),
    dict(role="Sheera", start=3.58, end=4.83, text="I want to be a Hunter.", speed=1.21),
    dict(role="Paku", start=4.89, end=6.01, text="Try another book.", speed=1.18),
    dict(role="Sheera", start=6.07, end=8.24, text="This book will make me a Hunter!", speed=1.16),
    dict(role="Kuroro", start=9.19, end=11.46, text="I wrote out the whole script.", speed=1.08),
    dict(role="Paku", start=11.72, end=13.49, text="You wrote all this while I was gone?", speed=1.16),
    dict(role="Kuroro", start=13.53, end=15.26, text="Sheera, don't read while walking.", speed=1.16),
    dict(role="Paku", start=15.31, end=16.50, text="All the other voices?", speed=1.10),
    dict(role="Salassa", start=16.55, end=17.83, text="I want Orange!", speed=1.16, take_gain=1.05),
    dict(role="Kuroro", start=17.88, end=19.94, text="Yes. Faster. Less attention.", speed=1.10),
]


def first_script_sound(rng, time):
    air = bandpass(rng.normal(0, 1, len(time)), 96, 1420)
    bed = air * np.interp(time, [0, 7.79, 8.29, 8.62, 20], [.036, .032, .016, .012, .012])
    walking = cue_music("On joue dimanche", 28.1, 13.55)
    volume = np.interp(time[:len(walking)], [0, .45, 3.80, 5.75, 7.74, 8.29, 9.18, 12.02, 13.55],
                       [0, .18, .16, .21, .29, .12, .068, .14, 0])
    put(bed, 0, bandpass(walking, 74, 5210) * volume)
    salassa = cue_music("Salassa", 1.35, 5.75)
    warmth = np.interp(time[:len(salassa)], [0, .72, 1.68, 3.56, 4.86, 5.75], [0, .12, .18, .13, .23, 0])
    put(bed, 14.25, bandpass(salassa, 104, 4820) * warmth)
    for begin in (2.87, 2.94, 3.21, 3.30, 3.66, 3.71, 3.99, 4.12, 4.40, 4.59, 4.81, 5.04,
                  5.22, 5.50, 5.64, 5.96, 6.05, 6.42, 6.47, 6.90, 7.30, 7.39, 7.76, 7.86, 8.20, 8.25):
        tail = time[:RATE // 6]
        dirt = bandpass(rng.normal(0, 1, len(tail)), 145, 2420)
        step = (1 - np.exp(-tail * 190)) * np.exp(-tail * 29)
        put(bed, begin, rng.uniform(.011, .021) * dirt * step)
    for begin, duration, level in ((.57, .41, .023), (3.15, .41, .021), (9.88, .33, .021), (10.59, .42, .067),
                                   (12.74, .91, .047), (14.63, .34, .018), (18.7, .38, .013)):
        tail = time[:round(RATE * duration)]
        paper = bandpass(rng.normal(0, 1, len(tail)), 580, 5320)
        put(bed, begin, level * paper * np.sin(np.pi * tail / duration) ** 2)
    return bed
