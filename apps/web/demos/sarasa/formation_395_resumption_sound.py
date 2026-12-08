"""Live voices and the audience's hush before the mission resumes."""

import numpy as np

from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

RESUMPTION_STEM = "Meteor-City-La-Reprise-De-La-Mission-360-380s-Kokoro-EN"
RESUMPTION_LINES = [
    dict(role="AudienceChild", start=.28, end=1.63, text="That's Clean Yellow!", speed=1.09),
    dict(role="SecondSpectator", start=1.66, end=3.10, text="They're kids like us!", speed=1.12),
    dict(role="KuroroYellow", start=3.18, end=5.81,
         text="Now, where were we? Clean Blue! Where are you?", speed=1.14, amplified=True),
    dict(role="KuroroBlue", start=6.01, end=9.16,
         text="Graffino trapped Clean Pink. We're going to rescue her!", speed=1.08, amplified=True),
    dict(role="AudienceChild", start=10.05, end=11.50, text="He does Blue too?", speed=1.14),
    dict(role="SecondSpectator", start=11.52, end=13.46,
         text="And Red, Green and Graffino?", speed=1.11),
    dict(role="Kuroro", start=16.20, end=18.40, text="Mission resumes in three seconds!", speed=1.08,
         amplified=True),
    dict(role="Kuroro", start=18.48, end=19.92, text="Ready, brats?", speed=1.16,
         amplified=True),
]


def resumption_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 105, 1790)
    air = np.interp(time, [0, .35, 2.45, 3.22, 9.10, 10.1, 13.2, 14.15, 15.37, 16.3, 19.49, 20],
                    [.45, .96, .61, .28, .34, .83, 1, .40, .095, .10, .42, .65])
    bed = room * (.004 + .026 * air)
    crowd = bandpass(rng.normal(0, 1, len(time)), 340, 1830)
    bed += crowd * np.interp(time, [0, .54, 2.69, 3.15, 9.34, 10.3, 13.14, 14.61, 15.35, 19.49, 20],
                            [0, .048, .027, 0, 0, .029, .042, .014, 0, 0, .031])
    for start, span in ((.09, 2.68), (9.51, 4.93)):
        for _ in range(14):
            onset = rng.uniform(start, start + span - .31)
            duration = min(rng.uniform(.25, .75), start + span - onset)
            elapsed = time[:round(RATE * duration)]
            pitch = rng.uniform(227, 515)
            voice = np.sin(2 * np.pi * (pitch * elapsed - 29 * elapsed ** 2))
            shake = np.maximum(0, np.sin(2 * np.pi * rng.uniform(3.2, 5.6) * elapsed))
            put(bed, onset, .012 * np.sin(np.pi * elapsed / duration) ** 2 * shake * voice)
    cloth = time[:round(RATE * .38)]
    put(bed, 13.68, .019 * bandpass(rng.normal(0, 1, len(cloth)), 90, 3900)
        * np.sin(np.pi * cloth / .38) ** 2)
    return bed
