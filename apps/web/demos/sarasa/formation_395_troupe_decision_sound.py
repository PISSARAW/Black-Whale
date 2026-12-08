"""The clearing falls quiet as Kuroro tells the troupe what he has decided."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

DECISION_STEM = "Meteor-City-Le-Choix-De-La-Troupe-870-920s-Kokoro-EN"
DECISION_LINES = [
    dict(role="Sharl", start=1.18, end=4.26, text="Three years will go by fast. We've got a lot to do.", speed=1.02),
    dict(role="Sharl", start=4.72, end=7.20, text="First we need to learn how to find them.", speed=1.0),
    dict(role="Sharl", start=7.68, end=10.14, text="Then we'll need the strength to face them.", speed=1.0),
    dict(role="Kuroro", start=18.0, end=20.96, text="There's one more thing we have to do.", speed=.94),
    dict(role="Sharl", start=21.04, end=21.72, text="What?", speed=.93),
    dict(role="Kuroro", start=22.66, end=25.98, text="So no other child here ends up like Salassa...", speed=.91),
    dict(role="Kuroro", start=26.49, end=28.81, text="We have to be ready to give our lives.", speed=.99),
    dict(role="Kuroro", start=29.47, end=33.43, text="In three years, I'll start killing people. A lot of them.", speed=.93),
    dict(role="Uvô", start=33.79, end=35.1, text="Kuroro?", speed=1.0),
    dict(role="Kuroro", start=35.28, end=37.91, text="I know Salassa would never want this.", speed=.92),
    dict(role="Kuroro", start=38.30, end=41.68, text="If I could see her again, I'd beg her to forgive me.", speed=.92),
    dict(role="Kuroro", start=42.30, end=44.39, text="But I know I never will.", speed=.89),
    dict(role="Kuroro", start=45.09, end=48.24, text="And I can't let them get away with it.", speed=.88),
]


def troupe_decision_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 105, 1120)
    leaves = bandpass(rng.normal(0, 1, len(time)), 700, 4200)
    room = np.interp(time, [0, 10.2, 20, 34.4, 49.9], [1, .95, .75, .59, .87])
    bed = wind * .032 * room + leaves * .015 * room
    motif = cue_music("Les petites tombes", 4, 24)
    gain = np.interp(time[:len(motif)], [0, 5.3, 12.6, 18.4, 24], [0, .062, .069, .017, 0])
    put(bed, 17.0, bandpass(motif, 84, 4700) * gain)
    arrivals = [(1.0 + .31 * i, .025 + (i % 3) * .007) for i in range(15)]
    departure = [(at, .058 - .0034 * i) for i, at in enumerate(
        (10.53, 11.07, 11.67, 12.22, 12.76, 13.12, 13.87, 14.44, 15.03, 15.59, 16.16, 16.74, 17.31, 17.90)
    )]
    for at, level in arrivals + departure:
        tail = time[:round(RATE * .28)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 190, 3900)
        put(bed, at, level * rustle * np.sin(np.pi * tail / .28) ** 2)
    return bed
