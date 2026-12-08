"""A quiet exchange in the clearing as Uvô recognizes Kuroro as leader."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import put

LEADERSHIP_STEM = "Meteor-City-Le-Premier-Chef-920-970s-Kokoro-EN"
LEADERSHIP_LINES = [
    dict(role="Kuroro", start=3.12, end=6.76, text="I don't believe people who could do that will ever truly regret it.", speed=.97),
    dict(role="Kuroro", start=10.60, end=14.75, text="I want the people outside to think twice before they come for anyone here.", speed=.93),
    dict(role="Kuroro", start=15.46, end=18.94, text="If they need someone to be afraid of, let it be me.", speed=.95),
    dict(role="Kuroro", start=22.54, end=25.77, text="Uvô. I want you to lead the troupe.", speed=.92),
    dict(role="Uvô", start=28.74, end=30.62, text="You've got it backwards.", speed=.91),
    dict(role="Uvô", start=32.4, end=35.48, text="You're the one who should lead us, Kuroro.", speed=.9),
    dict(role="Uvô", start=37.42, end=41.68, text="With you at the head, I'll follow you all the way to the end.", speed=.92),
]


def leadership_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 105, 1120)
    leaves = bandpass(rng.normal(0, 1, len(time)), 700, 4200)
    envelope = np.interp(time, [0, 8, 15, 22, 32, 41, 50], [.87, 1, .77, .63, .76, .9, 1])
    bed = wind * .032 * envelope + leaves * .015 * envelope
    motif = cue_music("Le serment de l’Araignée", 4, 19)
    gain = np.interp(time[:len(motif)], [0, 4, 10, 14, 19], [0, .025, .049, .063, 0])
    put(bed, 30.0, bandpass(motif, 85, 4400) * gain)
    return bed
