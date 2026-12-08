"""Sound perspective for the cut from the first take to the public screening."""

import numpy as np

from formation_395_ranger_sound import bandpass, cleaners_reel_sound, cue_music
from formation_395_tour_sound import RATE, put

SCREENING_STEM = "Meteor-City-Le-Jour-De-La-Projection-260-280s-Kokoro-EN"
SCREENING_LINES = [
    dict(role="Salassa", start=.28, end=2.03, text="Orange here! Leave it to me.", speed=1.12),
    dict(role="Rizole", start=2.98, end=6.92, text="We're showing a video at today's gathering. Come one, come all!", speed=1.10),
    dict(role="Rizole", start=7.84, end=10.4, text="Welcome! Help yourselves to some cookies.", speed=1.08),
    dict(role="Kuroro", start=10.94, end=12.78, text="Go on. There's plenty.", speed=1.09),
    dict(role="Uvô", start=14.26, end=15.18, text="Hey, Kuroro.", speed=1.17),
    dict(role="Uvô", start=15.23, end=16.33, text="Enjoying my tapes?", speed=1.17),
    dict(role="Uvô", start=16.38, end=17.88, text="After the show, you're mine.", speed=1.20),
    dict(role="Phinks", start=17.94, end=19.96, text="Soccer? If Uvo leaves you any energy.", speed=1.22),
]


def screening_sound(rng, time):
    room = np.interp(time, [0, 1.98, 2.21, 20], [1, 1, 0, 0])
    yard = np.interp(time, [0, 2.74, 3.11, 14.94, 15.18, 20], [0, 0, 1, 1, .77, .77])
    air = bandpass(rng.normal(0, 1, len(time)), 92, 1760)
    bed = (.010 * room + .018 * yard) * air
    bustle = bandpass(rng.normal(0, 1, len(time)), 260, 1820)
    bustle_level = np.interp(time, [0, 5.74, 6.10, 7.68, 8.13, 12.70, 13.55, 20],
                             [0, 0, .023, .034, .018, .013, 0, 0])
    bed += bustle * bustle_level * (0.72 + 0.28 * np.sin(11.9 * time) ** 2)
    bed += .0048 * room * np.sin(2 * np.pi * 59 * time)
    tube = cleaners_reel_sound()
    if tube is not None:
        tape = tube[round(2.18 * RATE):round(4.39 * RATE)]
        put(bed, 0, .085 * bandpass(tape, 395, 2740) * room[:len(tape)])
    music = cue_music("Power Cleaners", 6.46, 12.5)
    score = np.interp(time[:len(music)], [0, .45, 1.68, 2.21, 2.73, 8.6, 11.6, 12.5],
                      [.0, .024, .053, .068, .034, .032, .027, 0])
    put(bed, 0, bandpass(music, 190, 3230) * score)
    for begin, duration, level in ((.12, .48, .020), (9.17, .50, .030), (11.72, .35, .036),
                                   (14.58, .24, .056), (15.54, .24, .019)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 370, 4500)
        put(bed, begin, rustle * level * np.sin(np.pi * tail / duration) ** 2)
    for begins, level in ((np.arange(5.83, 7.78, .178), .036),
                          (np.arange(4.3, 10.36, .44), .036),
                          ((13.51, 13.87, 14.24, 14.61, 14.88, 14.25, 14.62, 14.99, 15.37), .049)):
        for begin in begins:
            tail = time[:RATE // 6]
            grain = bandpass(rng.normal(0, 1, len(tail)), 185, 2930)
            tread = np.sin(2 * np.pi * (111 * tail - 210 * tail ** 2))
            put(bed, begin, level * (grain * .53 + tread * .47) * tail * 185 * np.exp(-tail * 67))
    return bed
