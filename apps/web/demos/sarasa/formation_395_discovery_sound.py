"""Rain, softened dialogue, and the pause after Kuroro opens the bag."""

import numpy as np

from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

DISCOVERY_STEM = "Meteor-City-La-Decouverte-720-770s-Kokoro-EN"
DISCOVERY_LINES = [
    dict(role="Uvô", start=1.05, end=2.63, text="Ready down there?", speed=.98),
    dict(role="Kuroro", start=2.77, end=3.56, text="Yeah.", speed=.89),
    dict(role="Nobunaga", start=24.54, end=26.87, text="Kuroro… is it Salassa?", speed=.93),
    dict(role="Phinks", start=27.27, end=29.03, text="Tell us, Kuroro.", speed=.91),
    dict(role="Sharl", start=29.38, end=31.23, text="Is that really her?", speed=.94),
    dict(role="Uvô", start=33.24, end=36.12, text="What does the note say?", speed=.86),
    dict(role="Kuroro", start=37.42, end=40.51, text="I won't tell you what they wrote.", speed=.82),
    dict(role="Uvô", start=41.37, end=42.67, text="Kuroro…", speed=.87),
    dict(role="Kuroro", start=44.30, end=46.43, text="I can't. I won't.", speed=.83),
]


def discovery_sound(rng, time):
    near = bandpass(rng.normal(0, 1, len(time)), 1090, 7150)
    canopy = bandpass(rng.normal(0, 1, len(time)), 172, 2190)
    level = np.interp(time, [0, 4.2, 6.7, 12.35, 13.51, 13.92, 17, 22.6, 25.3, 32.2, 46.7, 50],
                      [.135, .111, .122, .111, .043, .0005, .001, .008, .030, .047, .042, .065])
    bed = near * level + canopy * (level * .59 + .005)
    for at, duration, volume in ((.42, .27, .046), (3.68, .14, .065), (4.39, .36, .12),
                                  (4.91, .21, .078), (5.26, .29, .078), (7.21, .29, .047), (8.80, .41, .049),
                                  (10.08, .36, .041), (12.07, .69, .053), (22.68, .41, .062),
                                  (30.92, .36, .043), (44.88, .37, .042), (47.28, .52, .059)):
        tail = time[:round(RATE * duration)]
        foley = bandpass(rng.normal(0, 1, len(tail)), 175, 3150)
        put(bed, at, volume * foley * np.sin(np.pi * tail / duration) ** 1.3)
    for at, duration, level in ((5.16, .43, .06), (6.28, .58, .048), (13.48, .19, .092),
                                (17.07, .61, .113), (19.29, .53, .075), (22.42, .44, .053),
                                (36.77, .44, .053), (43.62, .48, .054), (46.66, .52, .059)):
        tail = time[:round(RATE * duration)]
        breath = bandpass(rng.normal(0, 1, len(tail)), 313, 3150)
        put(bed, at, level * breath * np.sin(np.pi * tail / duration) ** 2)
    tail = time[:RATE // 2]
    impact = np.sin(2 * np.pi * (68 * tail - 29 * tail ** 2))
    put(bed, 4.46, impact * .10 * (1 - np.exp(-tail * 218)) * np.exp(-tail * 17))
    return bed
