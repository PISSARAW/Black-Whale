"""From the tapes at the forest edge to the wait at the church."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

ABSENCE_STEM = "Meteor-City-L-Absence-De-Salassa-570-620s-Kokoro-EN"
ABSENCE_LINES = [
    dict(role="Salassa", start=.75, end=4.32, text="I know what the title looks like. I just have to check the labels.", speed=1.14, thought=True),
    dict(role="Companion", start=6.78, end=9.76, text="People here are keeping a closer watch now.", speed=1.06),
    dict(role="Driver", start=10.30, end=13.77, text="We've got enough to make the payment. Time to stop coming here.", speed=1.10),
    dict(role="Driver", start=15.62, end=18.75, text="Unless we find one more before we leave.", speed=.98),
    dict(role="Rizole", start=22.40, end=25.36, text="This week, we'll show a new Power Cleaners episode.", speed=1.09, amplified=True),
    dict(role="Sheera", start=25.52, end=26.99, text="Salassa's always on time.", speed=1.17),
    dict(role="Kuroro", start=27.14, end=28.14, text="I'll go.", speed=1.19),
    dict(role="Sheera", start=28.23, end=29.25, text="Me too.", speed=1.18),
    dict(role="Kuroro", start=30.76, end=32.64, text="Have you seen Salassa?", speed=1.18),
    dict(role="Guardian", start=32.88, end=36.43, text="I haven't seen her since yesterday. I thought she was with you.", speed=1.06),
    dict(role="Rizole", start=37.91, end=40.65, text="Please bear with us. We'll need a few more minutes.", speed=1.08, amplified=True),
    dict(role="Phinks", start=41.37, end=43.77, text="She hasn't come back to the hamlet.", speed=1.03),
    dict(role="Uvô", start=44.06, end=46.91, text="Could she have gone looking for more tapes?", speed=1.07),
    dict(role="Paku", start=47.39, end=49.45, text="Kuroro. What do we do?", speed=1.02),
]


def absence_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 145, 1050)
    air = np.interp(time, [0, 5.85, 6.45, 14.1, 21.64, 22.27, 50], [.035, .035, .012, .032, .027, .004, .004])
    bed = wind * air
    engine = np.interp(time, [0, 4.18, 5.1, 6.28, 12, 14, 17.2, 20, 22, 50],
                       [0, 0, .009, .050, .055, .074, .041, .018, 0, 0])
    phase = 2 * np.pi * (36 * time + .19 * time ** 2 + .75 * np.sin(.91 * time))
    bed += engine * (np.sin(phase) + .36 * np.sin(2 * phase) + .18 * np.sin(3 * phase))
    for at in (1.36, 1.77, 3.64, 4.13, 6.28, 9.81, 11.92, 12.63, 23.8, 29.63, 36.88, 41.00):
        tail = time[:RATE // 4]
        rub = bandpass(rng.normal(0, 1, len(tail)), 190, 3100)
        put(bed, at, .068 * rub * (1 - np.exp(-tail * 117)) * np.exp(-tail * 31))
    auditorium = np.interp(time, [0, 36.93, 37.43, 38.53, 40.35, 41.05, 50],
                           [0, 0, .084, .033, .049, 0, 0])
    bed += auditorium * bandpass(rng.normal(0, 1, len(time)), 245, 1940)
    music = cue_music("Les petites tombes", 15.0, 10.0)
    envelope = np.interp(time[:len(music)], [0, 1.2, 3.6, 8.3, 10], [0, .060, .069, .084, .092])
    put(bed, 40, bandpass(music, 80, 4100) * envelope)
    hamlet = np.interp(time, [0, 29.08, 29.55, 36.37, 37.21, 50], [0, 0, .065, .054, 0, 0])
    bed += hamlet * bandpass(rng.normal(0, 1, len(time)), 220, 1670)
    return bed
