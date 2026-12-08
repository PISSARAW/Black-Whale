"""After burial, Kuroro asks Uvô for time."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

THREE_YEARS_STEM = "Meteor-City-Trois-Ans-820-870s-Kokoro-EN"
THREE_YEARS_LINES = [
    dict(role="Kuroro", start=4.88, end=7.65, text="Uvo. Can you wait three years?", speed=1.00),
    dict(role="Kuroro", start=8.04, end=11.94, text="By fourteen, I'll be stronger. I'll get Meteor City organized.", speed=1.10),
    dict(role="Uvô", start=12.21, end=15.28, text="No. I'm leaving today to find who killed Salassa.", speed=1.10),
    dict(role="Kuroro", start=15.60, end=18.81, text="Where would you start? You wanted us to see the world together.", speed=1.14),
    dict(role="Uvô", start=19.03, end=21.47, text="What difference will three years make?", speed=1.07),
    dict(role="Kuroro", start=21.78, end=25.83, text="Everything. People will be able to share pictures across the world in an instant.", speed=1.14),
    dict(role="Uvô", start=26.10, end=27.17, text="And?", speed=1.01),
    dict(role="Kuroro", start=27.49, end=30.97, text="I'm sure they filmed it. The note was meant to be found.", speed=1.08),
    dict(role="Kuroro", start=31.23, end=34.78, text="They staged it. I found cigarette ends where someone stood watching.", speed=1.08),
    dict(role="Kuroro", start=35.03, end=38.44, text="Give them an audience, and they won't be able to resist.", speed=1.03),
    dict(role="Kuroro", start=38.80, end=42.04, text="They'll look for a place to hide. We can make them come to us.", speed=1.14),
    dict(role="Uvô", start=42.30, end=44.12, text="Can you make that simpler?", speed=1.13),
    dict(role="Sharl", start=44.33, end=47.12, text="If they go there, we can pick them out. I get it.", speed=1.14),
    dict(role="Sharl", start=47.37, end=49.69, text="We'll help you too!", speed=1.05),
]


def three_years_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 96, 1420)
    grass = bandpass(rng.normal(0, 1, len(time)), 571, 4720)
    recall = np.interp(time, [0, 24.65, 26.10, 30.72, 31.12, 34.73, 35.18, 50], [0, 0, .45, .05, .76, .12, 0, 0])
    bed = wind * (.023 + .025 * recall) + grass * (.012 + .042 * recall)
    music = cue_music("Les petites tombes", 8.0, 14)
    gain = np.interp(time[:len(music)], [0, 2.8, 6.75, 10.77, 14], [0, .069, .081, .054, 0])
    put(bed, .23, bandpass(music, 83, 4800) * gain)
    for at, duration, level in ((2.67, .36, .053), (4.11, .33, .057), (6.98, .30, .036),
                                 (10.02, .22, .051), (10.45, .26, .059), (10.88, .22, .049),
                                 (11.26, .23, .052), (11.74, .24, .047), (12.18, .29, .039),
                                 (16.71, .31, .038), (21.00, .33, .040), (33.95, .44, .042),
                                 (38.83, .39, .041), (45.59, .31, .038)):
        tail = time[:round(RATE * duration)]
        foley = bandpass(rng.normal(0, 1, len(tail)), 220, 3500)
        put(bed, at, level * foley * np.sin(np.pi * tail / duration) ** 2)
    return bed
