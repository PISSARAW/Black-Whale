"""The search runs from the borrowed motorcycle to the bag in the clearing."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

FOREST_SEARCH_STEM = "Meteor-City-La-Foret-Sous-La-Pluie-670-720s-Kokoro-EN"
FOREST_SEARCH_LINES = [
    dict(role="Sharl", start=11.46, end=13.38, text="Salassa!", speed=.90),
    dict(role="Franklin", start=15.25, end=17.33, text="Salassa! Can you hear us?", speed=1.09),
    dict(role="Kuroro", start=26.49, end=28.99, text="She must be in the forest.", speed=.89),
    dict(role="Uvô", start=37.91, end=40.51, text="No. We don't know what's inside.", speed=.93),
    dict(role="Kuroro", start=41.72, end=43.56, text="I'll look.", speed=.88),
    dict(role="Uvô", start=44.06, end=46.45, text="Kuroro, what does the note say?", speed=1.03),
    dict(role="Kuroro", start=47.54, end=49.67, text="Uvo. Get the bag down.", speed=.96),
]


def forest_search_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 165, 1370)
    grit = bandpass(rng.normal(0, 1, len(time)), 830, 6100)
    frequency = np.interp(time, [0, .61, 2.8, 6.1, 10, 17.99, 18.58, 19.65, 20.25, 50],
                          [22, 38, 51, 42, 34, 39, 43, 26, 19, 19])
    phase = 2 * np.pi * np.cumsum(frequency) / RATE
    engine = np.interp(time, [0, .18, 2.1, 7.6, 9.91, 10.77, 17.93, 18.58, 19.86, 20.44, 50],
                       [.031, .057, .104, .094, .046, 0, 0, .075, .047, 0, 0])
    bed = wind * .016 + engine * (np.sin(phase) + .54 * np.sin(2 * phase) + .28 * np.sin(4 * phase))
    bed += grit * np.interp(time, [0, 28.45, 28.90, 30.03, 30.83, 38.9, 50], [0, 0, .032, .086, .071, .060, .075])
    bed += wind * np.interp(time, [0, 28.45, 30.8, 50], [0, 0, .028, .036])
    melody = cue_music("Les petites tombes", 15, 11)
    envelope = np.interp(time[:len(melody)], [0, 1.64, 3.2, 7.92, 9, 11], [0, .058, .063, .015, 0, 0])
    put(bed, 19.80, bandpass(melody, 82, 4800) * envelope)
    for at in (0.32, 1.02, 3.63, 8.75, 12.21, 14.65, 15.18, 16.61, 19.65, 21.67, 22.16, 23.01,
               24.40, 25.11, 33.02, 34.07, 36.49, 37.19, 41.07, 41.49, 43.81, 45.71):
        tail = time[:RATE // 5]
        rub = bandpass(rng.normal(0, 1, len(tail)), 260, 4200)
        put(bed, at, .068 * rub * (1 - np.exp(-tail * 108)) * np.exp(-tail * 31))
    for at, duration, level in ((31.62, .51, .064), (32.37, .27, .053), (43.18, .38, .037), (47.16, .23, .046)):
        tail = time[:round(RATE * duration)]
        breath = bandpass(rng.normal(0, 1, len(tail)), 390, 3500)
        put(bed, at, level * breath * np.sin(np.pi * tail / duration) ** 2)
    return bed
