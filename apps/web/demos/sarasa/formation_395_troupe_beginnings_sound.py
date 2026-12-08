"""A second show gives way to work and casting decisions in the rehearsal room."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

BEGINNINGS_STEM = "Meteor-City-Les-Debuts-De-La-Troupe-470-520s-Kokoro-EN"
BEGINNINGS_LINES = [
    dict(role="Nobunaga", start=.78, end=2.36, text="Watch out, Red!", speed=1.09, amplified=True),
    dict(role="Uvô", start=2.94, end=4.94, text="You'll never get away from me!", speed=1.05, amplified=True),
    dict(role="Kuroro", start=5.20, end=6.75, text="Ready, Power Cleaners?", speed=1.13, amplified=True),
    dict(role="Machi", start=16.29, end=18.40, text="No. I'll only play a villain.", speed=1.04),
    dict(role="Uvô", start=18.66, end=20.72, text="It's the princess. Everybody loves her!", speed=1.15),
    dict(role="Machi", start=20.91, end=22.66, text="Then you play her.", speed=1.09),
    dict(role="Franklin", start=22.87, end=25.58, text="The villainous queen is in the next episode.", speed=1.10),
    dict(role="Paku", start=25.74, end=28.74, text="She's Purple's twin. Sheera should play both.", speed=1.08),
    dict(role="Phinks", start=29.25, end=32.55, text="Orange barely speaks next time. Salassa could play the princess.", speed=1.12),
    dict(role="Kuroro", start=32.75, end=36.08, text="They have a big scene together in the episode after that.", speed=1.04),
    dict(role="Sharl", start=36.32, end=39.68, text="Then let's recruit people. There aren't enough of us.", speed=1.09),
    dict(role="Franklin", start=40.07, end=41.72, text="What kind of group are we?", speed=1.13),
    dict(role="Uvô", start=41.88, end=43.24, text="A company of actors!", speed=1.18),
    dict(role="Nobunaga", start=43.42, end=45.09, text="A traveling troupe.", speed=1.08),
    dict(role="Paku", start=45.24, end=46.90, text="So let's call it a troupe.", speed=1.13),
    dict(role="Uvô", start=47.08, end=49.78, text="Each of us is worth a hundred. One more word!", speed=1.16),
]


def beginnings_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 105, 1790)
    bed = .022 * room
    audience = bandpass(rng.normal(0, 1, len(time)), 260, 1820)
    bed += audience * np.interp(time, [0, .4, 2.15, 4.7, 6.05, 7.46, 8.17, 50],
                                 [.04, .052, .029, .042, .025, .087, 0, 0])
    show = cue_music("Power Cleaners", 16.2, 8)
    gain = np.interp(time[:len(show)], [0, .65, 3.13, 6.75, 7.62, 8], [.05, .18, .16, .28, .34, 0])
    put(bed, 0, bandpass(show, 185, 3480) * gain)
    melody = cue_music("On joue dimanche", 26.0, 8.15)
    gain = np.interp(time[:len(melody)], [0, .33, 1.8, 5.54, 7.17, 8.15], [0, .064, .08, .097, .058, 0])
    put(bed, 8, bandpass(melody, 82, 5420) * gain)
    for onset in (7.02, 7.11, 7.29, 7.40, 7.49, 7.66, 7.75, 8.65, 9.16, 9.72, 10.05, 11.57,
                  12.85, 13.41, 14.62, 15.14, 22.76, 25.69, 32.64, 36.22, 39.91, 46.96):
        elapsed = time[:round(RATE * .22)]
        hi = bandpass(rng.normal(0, 1, len(elapsed)), 435, 3890)
        put(bed, onset, hi * .046 * (elapsed * 92) * np.exp(-elapsed * 38))
    return bed
