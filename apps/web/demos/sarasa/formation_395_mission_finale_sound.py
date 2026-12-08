"""Live dubbing, the Cleaners' combined attack and the audience's payoff."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

MISSION_FINALE_STEM = "Meteor-City-Victoire-Des-Power-Cleaners-400-420s-Kokoro-EN"
MISSION_FINALE_LINES = [
    dict(role="AudienceChild", start=.14, end=1.25, text="I'm scared!", speed=1.04),
    dict(role="Kuroro", start=1.72, end=4.04,
         text="You can paint her face. You can't stain her heart!", speed=1.18, amplified=True),
    dict(role="Paku", start=4.28, end=6.30,
         text="Together, we can clean up anything!", speed=1.13, amplified=True),
    dict(role="SecondSpectator", start=6.49, end=8.10,
         text="Combine our powers!", speed=1.12, amplified=True, group=True),
    dict(role="AudienceChild", start=13.26, end=14.32, text="Just like this!", speed=1.12),
    dict(role="SecondSpectator", start=14.58, end=15.76, text="Do it again!", speed=1.10),
    dict(role="Rizole", start=16.78, end=18.40, text="You did well, Kuroro.", speed=1.09),
    dict(role="Kuroro", start=18.56, end=19.92, text="We all did.", speed=1.10),
]


def mission_finale_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 109, 2150)
    bed = .022 * room
    tape = cue_music("Power Cleaners", 6.0, 12.58)
    level = np.interp(time[:len(tape)], [0, 1.50, 2.0, 6.45, 8.32, 10.52, 11.96, 12.58],
                      [0, 0, .13, .18, .42, .37, .25, 0])
    put(bed, 0, level * bandpass(tape, 180, 3700))
    for onset, span, gain, peak in ((8.16, 1.49, .089, 430), (9.63, 1.21, .064, 806),
                                    (10.51, 1.34, .095, 208), (11.26, .85, .039, 162)):
        elapsed = time[:round(RATE * span)]
        wind = bandpass(rng.normal(0, 1, len(elapsed)), 326, 3950)
        sweep = np.sin(2 * np.pi * (peak * elapsed + (peak * .5 - 180) * elapsed ** 2))
        envelope = np.minimum(elapsed * 12, 1) * np.exp(-2.7 * elapsed)
        put(bed, onset, gain * envelope * (.56 * wind + .44 * sweep))
    for _ in range(125):
        onset = rng.uniform(11.02, 17.62)
        duration = rng.uniform(.040, .095)
        elapsed = time[:round(RATE * duration)]
        tick = bandpass(rng.normal(0, 1, len(elapsed)), 510, 3870)
        intensity = .020 if onset < 15.65 else .009
        put(bed, onset, tick * intensity * np.sin(np.pi * elapsed / duration) ** 2)
    crowd = bandpass(rng.normal(0, 1, len(time)), 260, 1820)
    air = np.interp(time, [0, .84, 3.2, 8.9, 10.85, 11.7, 13.6, 16.9, 18.2, 20],
                    [.014, .03, 0, 0, .006, .074, .059, .035, .012, .012])
    return bed + crowd * air
