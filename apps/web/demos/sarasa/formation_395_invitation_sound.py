"""Street transition, dialogue and foley for Paku's invitation."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

INVITATION_STEM = "Meteor-City-Le-Rendez-Vous-Du-Dimanche-180-200s-V2-Kokoro-EN"
INVITATION_LINES = [
    dict(role="Paku", start=.10, end=1.41, text="I'm older than you.", speed=1.12),
    dict(role="Kuroro", start=1.48, end=2.57, text="You don't look it.", speed=1.15),
    dict(role="Paku", start=2.63, end=4.78, text="Sheera and Salassa? Purple and Orange?", speed=1.12),
    dict(role="Kuroro", start=4.81, end=6.42, text="I adore you, Paku!", speed=1.17),
    dict(role="Paku", start=6.46, end=8.22, text="No flattery. I can ask them.", speed=1.18),
    dict(role="Kuroro", start=8.26, end=9.25, text="I meant it!", speed=1.15),
    dict(role="Paku", start=9.29, end=10.40, text="Sure. Thanks!", speed=1.16),
    dict(role="Paku", start=10.68, end=11.91, text="Sheera! Salassa!", speed=1.19, take_gain=1.05),
    dict(role="Paku", start=12.02, end=13.10, text="Want to dub a show?", speed=1.16),
    dict(role="Salassa", start=13.16, end=14.44, text="Count me in!", speed=1.1, take_gain=1.09),
    dict(role="Sheera", start=14.49, end=16.09, text="If she’s in, so am I.", speed=1.12),
    dict(role="Paku", start=16.14, end=19.94, text="Next Sunday. In the church auditorium. Not a word to Uvo.", parts=[
        (.00, 2.42, "Next Sunday. In the church auditorium.", 1.18, .94),
        (2.44, 3.75, "Not a word to Uvo.", 1.16, .79),
    ]),
]


def invitation_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 75, 1200)
    street = bandpass(rng.normal(0, 1, len(time)), 130, 1780)
    outdoors = np.interp(time, [0, 9.24, 9.47, 20], [0, 0, 1, 1])
    bed = room * (.014 - .003 * outdoors) + street * outdoors * (
        .012 + .008 * np.sin(.79 * time) ** 2
    )
    tape = cue_music("Power Cleaners", 19.20, 9.24)
    indoor = np.interp(time[:len(tape)], [0, 2.62, 4.83, 6.30, 7.62, 9.24],
                       [.067, .055, .07, .034, .051, 0])
    put(bed, 0, .94 * bandpass(tape, 390, 3450) * indoor)
    score = cue_music("On joue dimanche", 11.0, 17.50)
    volume = np.interp(time[:len(score)], [0, 1.34, 3.44, 5.15, 7.30, 11.94, 13.45, 16.81, 17.5],
                       [0, .08, .27, .33, .19, .13, .32, .36, 0])
    put(bed, 2.50, bandpass(score, 69, 4630) * volume)
    for begin in (5.64, 5.96, 6.26, 6.57, 6.87, 7.22, 7.57, 7.9, 8.23, 8.57, 8.85, 9.14,
                  10.70, 10.96, 11.25, 11.54, 11.83, 12.12, 14.04):
        tail = time[:RATE // 6]
        grains = bandpass(rng.normal(0, 1, len(tail)), 138, 2950 if begin >= 5.95 else 1700)
        toe = np.sin(2 * np.pi * (141 if begin >= 5.95 else 237) * tail) * .32
        level = .036 if 5.95 <= begin < 8.44 else .023
        put(bed, begin, level * (grains + toe) * (1 - np.exp(-tail * 210)) * np.exp(-tail * 29))
    for begin, duration, level in ((4.73, .67, .023), (7.94, .36, .024), (9.74, .41, .016), (15.47, .28, .018), (17.02, .44, .020)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 620, 4240)
        put(bed, begin, level * rustle * np.sin(np.pi * tail / duration) ** 2)
    return bed
