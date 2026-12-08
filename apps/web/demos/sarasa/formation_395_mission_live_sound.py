"""The audience counts the movie back in and the four children dub it live."""
import numpy as np

from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

MISSION_LIVE_STEM = "Meteor-City-La-Mission-En-Direct-380-400s-Kokoro-EN"
MISSION_LIVE_LINES = [
    dict(role="AudienceChild", start=.12, end=1.09, text="Yeah!", speed=1.08),
    dict(role="AudienceChild", start=1.33, end=2.15, text="Three!", speed=1.04, group=True),
    dict(role="SecondSpectator", start=2.33, end=3.15, text="Two!", speed=1.04, group=True),
    dict(role="AudienceChild", start=3.33, end=4.22, text="One!", speed=1.02, group=True),
    dict(role="Kuroro", start=4.30, end=6.49, text="The hideout's this way! Come on, Green!", speed=1.19, amplified=True),
    dict(role="KuroroBlue", start=6.56, end=8.50, text="Red, wait for Blue and Yellow!", speed=1.13, amplified=True),
    dict(role="Sheera", start=8.70, end=10.30, text="Pink fell for that guy!", speed=1.19, amplified=True),
    dict(role="Salassa", start=10.49, end=12.27, text="You were flirting, too!", speed=1.12, amplified=True),
    dict(role="Kuroro", start=12.64, end=14.85, text="Graffino! Let Pink go!", speed=1.10, amplified=True),
    dict(role="KuroroGraffino", start=15.28, end=17.03, text="Ha! Ha! Ha! Ha!", speed=1.10, amplified=True),
    dict(role="KuroroGraffino", start=17.02, end=19.25, text="Too bad for you, Power Cleaners!", speed=1.06, amplified=True),
]


def mission_live_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 96, 1880)
    air = np.interp(time, [0, .45, 2.45, 4.23, 5.2, 8.5, 11.6, 12.50, 15.05, 19.3, 20],
                    [.4, .94, .72, 1, .53, .42, .88, .53, .24, .26, .53])
    bed = room * (.014 + .031 * air)
    crowd = bandpass(rng.normal(0, 1, len(time)), 245, 2170)
    for begin, duration, level in ((.05, 1.25, .085), (4.11, 1.53, .083), (11.4, 1.24, .046), (19.16, .83, .031)):
        elapsed = time[:round(RATE * duration)]
        cluster = np.sin(np.pi * elapsed / duration) ** 1.25
        put(bed, begin, cluster * crowd[:len(elapsed)] * level)
    for at in (4.21, 4.47, 5.03, 5.44, 5.95, 6.42, 6.86, 7.51):
        tail = time[:RATE // 6]
        put(bed, at, .066 * bandpass(rng.normal(0, 1, len(tail)), 145, 1770)
            * (1 - np.exp(-tail * 390)) * np.exp(-tail * 42))
    tail = time[:round(RATE * .90)]
    put(bed, 4.16, .031 * np.sin(2 * np.pi * 86 * tail) * (1 - np.exp(-tail * 56)) * np.exp(-tail * 2))
    return bed
