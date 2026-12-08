"""The vote, Paku's resolve, and the founding of the Spider."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

FOUNDING_STEM = "Meteor-City-Le-Poids-Du-Choix-970-1020s-Kokoro-EN"
FOUNDING_LINES = [
    dict(role="Renkon", start=14.05, end=17.88, text="You're a Specialist, like me. Have you thought about a condition?", speed=1.04),
    dict(role="Paku", start=18.40, end=20.53, text="Yes. I've made up my mind.", speed=.97),
    dict(role="Renkon", start=21.14, end=24.31, text="People regret asking too much of themselves at the start.", speed=1.05),
    dict(role="Renkon", start=24.72, end=27.47, text="Take it one step at a time as you train.", speed=1.02),
    dict(role="Paku", start=28.20, end=30.63, text="I picked something simple.", speed=.91),
    dict(role="Paku", start=31.58, end=34.81, text="I can never touch the person who means the most to me.", speed=.97),
    dict(role="Paku", start=36.61, end=37.91, text="Not ever again.", speed=.94),
    dict(role="Paku", start=40.60, end=41.87, text="I'll be all right.", speed=.94),
    dict(role="Kuroro", start=46.91, end=49.75, text="From this day on, we are the Phantom Troupe.", speed=1.05),
]


def founding_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 96, 1230)
    leaves = bandpass(rng.normal(0, 1, len(time)), 640, 4300)
    distance = np.interp(time, [0, 8, 17, 29, 34, 41, 43.3, 43.6, 50],
                         [1, .95, .89, .66, .53, .58, .48, .82, 1])
    bed = wind * .032 * distance + leaves * .015 * distance
    motif = cue_music("Les petites tombes", 8, 29)
    gain = np.interp(time[:len(motif)], [0, 3.2, 10.4, 17.2, 23.2, 27, 29],
                     [0, .050, .036, .037, .025, 0, 0])
    put(bed, 5.7, bandpass(motif, 88, 4600) * gain)
    for i in range(14):
        at = 15.06 + .31 * i
        tail = time[:round(RATE * .22)]
        step = bandpass(rng.normal(0, 1, len(tail)), 190, 3100)
        put(bed, at, .04 * step * np.sin(np.pi * tail / .22) ** 2)
    return bed
