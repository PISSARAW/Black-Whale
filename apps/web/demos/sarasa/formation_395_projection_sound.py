"""A courtyard bridge, footsteps in the hall, and the start of the projector."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

PROJECTION_STEM = "Meteor-City-L-Allumage-Du-Projecteur-300-320s-Kokoro-EN"
PROJECTION_LINES = [
    dict(role="Paku", start=.29, end=1.84, text="Is that what you want?", speed=1.09),
    dict(role="Kuroro", start=1.92, end=2.56, text="Uh.", speed=1.15),
    dict(role="Paku", start=2.63, end=6.22, text="You bring flowers here every day. I like you just the way you are.", speed=1.09),
    dict(role="Kuroro", start=6.35, end=7.21, text="Yeah.", speed=1.15),
    dict(role="Rizole", start=8.40, end=11.54, text="The screening is about to begin. Please stay seated.", speed=1.04),
    dict(role="Kuroro", start=18.40, end=19.94, text="The Power Cleaners!", speed=1.09, projected=True),
]


def projection_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 92, 1750)
    inside = np.interp(time, [0, 7.18, 7.50, 20], [0, 0, 1, 1])
    settle = np.interp(time, [0, 7.5, 8.44, 13.42, 14.81, 20], [.5, 1, 1, .52, .23, .42])
    room = bandpass(rng.normal(0, 1, len(time)), 128, 2220)
    bed = wind * .016 * (1 - inside) + room * .026 * inside * settle
    music = cue_music("On joue dimanche", 2.26, 9.0)
    gain = np.interp(time[:len(music)], [0, .35, 1.45, 4.12, 5.36, 7.42, 9], [0, .026, .033, .059, .082, .039, 0])
    put(bed, 0, bandpass(music, 105, 3730) * gain)
    for begin in (7.23, 7.53, 7.64, 7.94,
                  8.19, 8.34, 8.51, 8.79, 9.12, 9.37, 10.43, 11.02, 11.69, 12.26):
        tail = time[:RATE // 3]
        grain = bandpass(rng.normal(0, 1, len(tail)), 125, 2330)
        board = np.sin(2 * np.pi * (147 * tail - 179 * tail ** 2))
        step = (.033 * grain + .025 * board) * tail * 170 * np.exp(-tail * 59)
        put(bed, begin, step)
        put(bed, begin + .084, .27 * step)
    for begin, duration, level in ((3.77, .35, .014), (5.03, .37, .024), (7.94, .36, .038),
                                   (11.52, .27, .036), (13.19, .40, .029), (16.91, .35, .037)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 390, 4240)
        put(bed, begin, level * rustle * np.sin(np.pi * tail / duration) ** 2)
    for at, pitch, volume in ((12.42, 553, .038), (13.11, 385, .084), (15.22, 639, .046)):
        tail = time[:RATE // 5]
        metal = bandpass(rng.normal(0, 1, len(tail)), 205, 3680)
        put(bed, at, volume * (.40 * metal + .60 * np.sin(2 * np.pi * pitch * tail))
            * (1 - np.exp(-tail * 280)) * np.exp(-tail * 58))
    fan = np.interp(time, [0, 15.16, 15.25, 15.63, 18.34, 20], [0, 0, .03, 1, .73, .63])
    motor = bandpass(rng.normal(0, 1, len(time)), 147, 1680)
    bed += fan * (.019 * motor + .013 * np.sin(2 * np.pi * 86 * time) * (.79 + .21 * np.sin(149 * time)))
    cassette = cue_music("Power Cleaners", .81, 3.69)
    gain = np.interp(time[:len(cassette)], [0, .19, .71, 2.19, 3.69], [0, .10, .224, .272, .29])
    projected = bandpass(cassette, 230, 3070) * gain
    put(bed, 16.3125, projected)
    put(bed, 16.40, projected * .15)
    return bed
