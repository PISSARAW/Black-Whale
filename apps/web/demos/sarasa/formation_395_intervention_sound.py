"""English guide performances and courtyard sound for Salassa's intervention."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

INTERVENTION_STEM = "Meteor-City-Salassa-Prend-La-Main-280-300s-V2-Kokoro-EN"
INTERVENTION_LINES = [
    dict(role="Phinks", start=5.58, end=6.66, text="What? For me?", speed=1.08),
    dict(role="Salassa", start=6.85, end=8.62, text="Can you help me hand these out?", speed=1.06),
    dict(role="Phinks", start=8.70, end=9.54, text="Why me?", speed=1.08),
    dict(role="Phinks", start=11.17, end=12.86, text="Who still needs a cookie?", speed=1.03, take_gain=1.05),
    dict(role="Salassa", start=14.75, end=16.95, text="Phinks means well. Leave Uvo to me.", speed=1.10),
    dict(role="Kuroro", start=16.98, end=17.67, text="Yes.", speed=1.27),
    dict(role="Sheera", start=17.70, end=19.98, text="With Salassa on your side, you're everyone's little brother.", speed=1.34),
]


def intervention_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 96, 1760)
    bed = wind * (.014 + .0036 * np.sin(.93 * time) ** 2)
    music = cue_music("Power Cleaners", 16.0, 13.26)
    gain = np.interp(time[:len(music)], [0, .38, 1.17, 3.8, 4.72, 5.38, 6.85, 8, 9.42, 10.25, 11.24, 12.62, 13.26],
                     [0, .012, .035, .032, 0, 0, .014, .04, .001, 0, .028, .048, 0])
    put(bed, 0, bandpass(music, 130, 2890) * gain)
    reprise = cue_music("Power Cleaners", 9.5, 6.7)
    gain = np.interp(time[:len(reprise)], [0, .6, 1.9, 3.6, 5.1, 6.7], [0, .034, .042, .032, .022, 0])
    put(bed, 13.26, bandpass(reprise, 145, 3170) * gain)
    for begin in (.45, .87, 1.29, 1.68, 2.0, 2.34, 2.72, 3.05,
                  3.65, 3.99, 4.29, 4.63, 9.29, 9.61, 9.94,
                  10.00, 10.53, 11.03, 11.52, 12.63, 12.98, 13.34, 13.71, 14.06,
                  14.5, 14.88, 15.26, 15.65, 16.02, 16.41):
        tail = time[:RATE // 6]
        tread = bandpass(rng.normal(0, 1, len(tail)), 156, 2660)
        stamp = np.sin(2 * np.pi * (110 * tail - 179 * tail ** 2))
        put(bed, begin, (.031 * tread + .016 * stamp) * tail * 170 * np.exp(-tail * 59))
    for begin, duration, level in ((3.37, .25, .026), (4.72, .19, .027), (9.60, .29, .039), (12.74, .19, .035),
                                   (14.84, .43, .021), (17.59, .25, .017)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 400, 4800)
        put(bed, begin, level * rustle * np.sin(np.pi * tail / duration) ** 2)
    gulp = time[:round(RATE * .15)]
    throat = bandpass(rng.normal(0, 1, len(gulp)), 180, 645)
    put(bed, 10.03, .043 * throat * np.sin(np.pi * gulp / .15) ** 2)
    yard = bandpass(rng.normal(0, 1, len(time)), 375, 1950)
    hubbub = np.interp(time, [0, 11.43, 11.68, 12.35, 13.17, 13.70, 20], [0, 0, .011, .024, .031, 0, 0])
    bed += yard * hubbub * (0.65 + 0.35 * np.sin(time * 17.1) ** 2)
    for index, begin in enumerate(np.arange(11.62, 13.35, .128)):
        tail = time[:RATE // 8]
        run = bandpass(rng.normal(0, 1, len(tail)), 162, 2560)
        put(bed, begin + .019 * (index % 3), .028 * run * tail * 175 * np.exp(-tail * 59))
    return bed
