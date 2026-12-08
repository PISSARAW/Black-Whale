"""The group imagines its future before Salassa leaves to look for more tapes."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

DREAM_STEM = "Meteor-City-Le-Reve-De-La-Troupe-520-570s-Kokoro-EN"
DREAM_LINES = [
    dict(role="Phinks", start=.28, end=2.55, text="I wish we could find the rest of the episodes.", speed=1.09),
    dict(role="Nobunaga", start=2.72, end=5.79, text="Kuroro could write a play. They already watch us more than the screen.", speed=1.17),
    dict(role="Sheera", start=5.94, end=8.29, text="They're watching you, Kuroro. What do you think?", speed=1.12),
    dict(role="Kuroro", start=8.40, end=11.94, text="We'd need costumes, materials and more time to rehearse.", speed=1.07),
    dict(role="Kuroro", start=12.25, end=14.85, text="Three episodes left to dub. I'll think it over.", speed=1.10),
    dict(role="Uvô", start=15.04, end=18.45, text="After rehearsal, let's guess what happens next.", speed=1.02),
    dict(role="Salassa", start=18.69, end=20.83, text="I've never seen you this excited, Uvo.", speed=1.09),
    dict(role="Uvô", start=21.12, end=24.86, text="I only wanted to try it at first. Now I know what I want to do.", speed=1.00),
    dict(role="Kuroro", start=25.07, end=26.42, text="What is it?", speed=1.10),
    dict(role="Uvô", start=26.64, end=32.15, text="Travel the world with you and our troupe. I want to be the best at playing villains.", speed=1.08),
    dict(role="Kuroro", start=33.61, end=35.48, text="Where did Salassa go?", speed=.98),
    dict(role="Phinks", start=35.65, end=37.42, text="She went home for her sorting shift.", speed=1.13),
    dict(role="Kuroro", start=37.60, end=38.67, text="Alone?", speed=1.15),
    dict(role="Sharl", start=38.85, end=43.37, text="She lives nearby. Orange barely speaks today. She swapped shifts for next time.", speed=1.17),
    dict(role="Salassa", start=44.40, end=47.30, text="I can surprise everyone with the next tape!", speed=1.11, thought=True),
    dict(role="Salassa", start=47.49, end=49.85, text="Nobody checks near Uga Forest.", speed=1.14, thought=True),
]


def dream_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 105, 1790)
    outside = np.interp(time, [0, 43.15, 44.12, 50], [0, 0, 1, 1])
    wind = bandpass(rng.normal(0, 1, len(time)), 220, 1110)
    bed = .022 * room * (1 - outside) + .025 * wind * outside
    theme = cue_music("On joue dimanche", 34.0, 14)
    gain = np.interp(time[:len(theme)], [0, 2.8, 5.2, 10.1, 12.2, 14], [0, .075, .090, .105, .055, 0])
    put(bed, 19.1, bandpass(theme, 80, 5100) * gain)
    for at in (0.25, 4.77, 9.03, 12.1, 17.9, 33.26, 34.63, 39.5, 43.91, 44.41, 44.87, 45.34,
               45.82, 46.27, 46.75, 47.20, 47.67, 48.13, 48.58, 49.02):
        tail = time[:RATE // 5]
        rub = bandpass(rng.normal(0, 1, len(tail)), 190, 3200)
        put(bed, at, .05 * rub * (1 - np.exp(-tail * 104)) * np.exp(-tail * 29))
    return bed
