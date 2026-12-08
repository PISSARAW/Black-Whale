"""The second show gives way to a call for volunteers."""

import numpy as np

from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

SEARCH_CALL_STEM = "Meteor-City-L-Appel-Aux-Recherches-620-670s-Kokoro-EN"
SEARCH_CALL_LINES = [
    dict(role="AudienceChild", start=3.10, end=4.52, text="There he is!", speed=1.09),
    dict(role="SecondSpectator", start=4.72, end=6.16, text="It's Red!", speed=1.06, group=True),
    dict(role="Kuroro", start=7.20, end=10.88, text="You all came to see us. I'm afraid I have bad news.", speed=1.02, amplified=True),
    dict(role="Kuroro", start=11.15, end=13.18, text="We have to cancel the show.", speed=1.08, amplified=True),
    dict(role="AudienceChild", start=13.39, end=14.37, text="What?", speed=1.18),
    dict(role="Kuroro", start=14.68, end=19.75, text="Salassa, who plays Clean Orange, never made it home. She's been missing since yesterday.", speed=1.05, amplified=True),
    dict(role="Kuroro", start=21.93, end=25.09, text="Children have been disappearing. I let her go alone. It's my fault.", speed=1.14, amplified=True),
    dict(role="Kuroro", start=25.57, end=28.99, text="We're going to look for her. I'm so sorry.", speed=1.02, amplified=True),
    dict(role="AudienceChild", start=29.79, end=32.11, text="Red! I'll help you look!", speed=1.04),
    dict(role="SecondSpectator", start=32.33, end=33.79, text="Me too!", speed=1.20, group=True),
    dict(role="Kuroro", start=34.02, end=36.12, text="Thanks, but it's too dangerous.", speed=1.09, amplified=True),
    dict(role="Uvô", start=36.43, end=39.83, text="Tell the foster families in every block. Get the factory to send help!", speed=1.16),
    dict(role="Phinks", start=40.10, end=42.43, text="Come on! Let's go find Clean Orange!", speed=1.12),
    dict(role="SecondSpectator", start=42.58, end=43.62, text="Yeah!", speed=1.10, group=True),
    dict(role="Phinks", start=43.86, end=46.43, text="Kuroro, go with Uvo. Take my bike!", speed=1.10),
    dict(role="Uvô", start=47.18, end=49.73, text="Don't cry, Kuroro. We'll find her.", speed=1.12),
]


def search_call_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 190, 2100)
    crowd = np.interp(time, [0, 1.36, 1.75, 4.65, 5.6, 6.85, 7.24, 13.2, 13.68, 14.54, 19.89, 21.63,
                             29.74, 31.90, 32.65, 34.0, 36.3, 39.9, 41.1, 42.8, 44.6, 46.7, 50],
                      [.006, .006, .055, .106, .153, .046, .022, .021, .075, .018, .013, .004,
                       .008, .016, .102, .065, .030, .060, .098, .133, .081, .040, .012])
    bed = room * crowd
    for at in (1.55, 1.94, 2.32, 2.71, 3.10, 3.49, 3.87, 4.26, 6.93, 13.83, 24.44, 25.04, 30.15, 36.31):
        tail = time[:RATE // 5]
        rub = bandpass(rng.normal(0, 1, len(tail)), 230, 2900)
        put(bed, at, .048 * rub * (1 - np.exp(-tail * 116)) * np.exp(-tail * 32))
    tail = time[:RATE // 4]
    ring = sum(np.sin(2 * np.pi * f * tail) for f in (732, 1480, 2691)) * np.exp(-tail * 35)
    for at in (46.21, 46.48, 47.07):
        put(bed, at, .036 * ring)
    return bed
