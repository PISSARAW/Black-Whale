"""The rain gives way to the quiet of the vigil."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

VIGIL_STEM = "Meteor-City-La-Veillee-De-Salassa-770-820s-Kokoro-EN"
VIGIL_LINES = [
    dict(role="Uvô", start=4.81, end=7.68, text="Let's take her home.", speed=.89),
    dict(role="Machi", start=18.40, end=21.01, text="She looks like she's sleeping.", speed=.94),
    dict(role="Rizole", start=21.55, end=25.19, text="Renkon looked after her. That's her by the door.", speed=1.02),
    dict(role="Machi", start=32.76, end=36.50, text="If I learn what you do, could I help someone like that too?", speed=1.02),
    dict(role="Machi", start=37.42, end=40.27, text="Does it have to do with the light around you?", speed=1.09),
    dict(role="Renkon", start=40.75, end=43.37, text="You can see that light?", speed=.90),
    dict(role="Renkon", start=44.04, end=48.46, text="Come to Kirimori Valley. I'll show you where to begin.", speed=.96),
]


def vigil_sound(rng, time):
    rain = bandpass(rng.normal(0, 1, len(time)), 820, 6150)
    stone = bandpass(rng.normal(0, 1, len(time)), 110, 1250)
    rain_gain = np.interp(time, [0, 6.6, 8.44, 9.40, 11.02, 30.87, 32.4, 49.40, 50],
                          [.069, .084, .088, .062, .008, .005, .020, .016, .011])
    bed = rain * rain_gain + stone * (.009 + .27 * rain_gain)
    music = cue_music("Les petites tombes", 18.0, 23.0)
    gain = np.interp(time[:len(music)],
                     [0, 2.8, 6.35, 7.28, 14.40, 15.6, 18.8, 20.5, 23],
                     [0, .036, .054, .008, .008, .03, .028, .009, 0])
    put(bed, 11.02, bandpass(music, 84, 4480) * gain)
    for at, duration, level in ((3.28, .48, .056), (6.15, .41, .059), (7.38, .32, .044), (8.26, .37, .048),
                                 (12.07, .85, .039), (13.35, .29, .029), (14.56, .26, .029), (17.03, .44, .038),
                                 (25.30, .30, .044), (26.11, .26, .046), (27.34, .29, .035), (29.34, .19, .053),
                                 (31.08, .27, .034), (31.56, .27, .036), (32.06, .23, .032), (46.94, .36, .038)):
        tail = time[:round(RATE * duration)]
        foley = bandpass(rng.normal(0, 1, len(tail)), 260, 3650)
        put(bed, at, level * foley * np.sin(np.pi * tail / duration) ** 2)
    tail = time[:RATE // 3]
    knock = (np.sin(2 * np.pi * 163 * tail) + .21 * np.sin(2 * np.pi * 391 * tail)) * np.exp(-tail * 24)
    put(bed, 28.63, .041 * knock * (1 - np.exp(-tail * 310)))
    return bed
