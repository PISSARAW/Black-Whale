"""The recorded dub cuts out while the image and the room remain alive."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

BREAKDOWN_STEM = "Meteor-City-La-Panne-De-La-Projection-320-340s-Kokoro-EN"
DUB_CUT = 14.00
BREAKDOWN_LINES = [
    dict(role="AudienceChild", start=.28, end=1.57, text="It's the Power Cleaners!", speed=1.10),
    dict(role="Salassa", start=2.19, end=3.82, text="Tokyoland, Chiba.", speed=1.19, projected=True),
    dict(role="Kuroro", start=3.80, end=5.40, text="Long lines. Let's ride!", speed=1.22, projected=True),
    dict(role="AudienceChild", start=4.83, end=6.11, text="They speak our language!", speed=1.22),
    dict(role="SecondSpectator", start=6.20, end=7.21, text="Someone dubbed it!", speed=1.14),
    dict(role="Sharl", start=7.36, end=8.77, text="That's Kuroro and Paku!", speed=1.17),
    dict(role="Paku", start=8.98, end=10.05, text="I saw him first!", speed=1.09, projected=True),
    dict(role="Sheera", start=10.11, end=11.15, text="Gold digger!", speed=1.04, projected=True),
    dict(role="Kuroro", start=11.22, end=11.99, text="Please!", speed=1.18, projected=True),
    dict(role="Paku", start=12.18, end=13.91, text="A different voice for every guy!", speed=1.24),
    dict(role="AudienceChild", start=14.26, end=15.45, text="I can't hear anything.", speed=1.14),
    dict(role="SecondSpectator", start=16.48, end=17.68, text="Did it break?", speed=1.09),
    dict(role="Kuroro", start=18.34, end=19.99, text="Father, what happened?", speed=1.14),
]


def breakdown_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 105, 1810)
    air = np.interp(time, [0, 1.4, 3.4, 8.46, 11.4, 12.17, 14.01, 15.33, 17.6, 20],
                    [.88, 1, .61, .52, .94, .79, .41, .96, .77, .63])
    bed = room * .026 * air
    tape = cue_music("Power Cleaners", 4.55, DUB_CUT)
    projected = bandpass(tape, 235, 3320)
    level = np.interp(time[:len(tape)], [0, 1.58, 2.0, 4.6, 8.62, 11.85, 13.87, 13.99, DUB_CUT],
                      [.24, .26, .13, .11, .13, .20, .17, .18, 0])
    put(bed, 0, projected * level)
    put(bed, .066, (projected * level)[:round((DUB_CUT - .066) * RATE)] * .13)
    for begin, span, strength in ((.04, 1.93, .10), (10.91, 2.12, .077), (14.63, 2.29, .039)):
        elapsed = time[:round(RATE * span)]
        mass = bandpass(rng.normal(0, 1, len(elapsed)), 285, 1720)
        envelope = np.sin(np.pi * elapsed / span) ** 1.25
        for voice in range(13):
            offset = rng.uniform(0, .38)
            pitch = rng.uniform(295, 554)
            phase = np.maximum(0, elapsed - offset)
            cycles = 2 * np.pi * (pitch * phase - 69 * phase ** 2)
            rhythm = np.maximum(0, np.sin(2 * np.pi * rng.uniform(3.1, 5.2) * phase)) ** 1.5
            mass += .07 * rhythm * (np.sin(cycles) + .28 * np.sin(2 * cycles))
        put(bed, begin, strength * envelope * mass)
    fan = np.interp(time, [0, DUB_CUT, 17.35, 17.72, 18.07, 20], [.65, .71, .72, .93, .12, .10])
    motor = bandpass(rng.normal(0, 1, len(time)), 155, 1410)
    bed += fan * (.017 * motor + .013 * np.sin(2 * np.pi * 86 * time) * (.8 + .20 * np.sin(149 * time)))
    for begin, duration, level in ((.42, .3, .025), (1.72, .48, .027), (3.81, .58, .021),
                                   (8.88, .39, .027), (11.06, .48, .019), (13.48, .24, .031),
                                   (14.63, .47, .042), (15.74, .46, .029), (17.18, .34, .040),
                                   (18.28, .33, .035)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 390, 4110)
        put(bed, begin, level * rustle * np.sin(np.pi * tail / duration) ** 2)
    for begin, pitch, level in ((DUB_CUT, 421, .047), (17.37, 173, .059), (17.58, 97, .056)):
        tail = time[:RATE // 6]
        tick = bandpass(rng.normal(0, 1, len(tail)), 167, 4370)
        put(bed, begin, level * (.57 * tick + .43 * np.sin(2 * np.pi * pitch * tail))
            * (1 - np.exp(-tail * 390)) * np.exp(-tail * 49))
    return bed
