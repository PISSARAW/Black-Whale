"""The children leave the screening and persuade Uvô to join them."""

import numpy as np

from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

AFTER_SCREENING_STEM = "Meteor-City-Apres-La-Projection-420-470s-Kokoro-EN"
AFTER_SCREENING_LINES = [
    dict(role="Franklin", start=.94, end=3.10, text="The whole crowd loved it, Kuroro.", speed=1.09),
    dict(role="Kuroro", start=3.24, end=6.29, text="It was thanks to those three. I couldn't do it alone.", speed=1.09),
    dict(role="Franklin", start=11.04, end=13.22, text="You don't have to go over there.", speed=1.03),
    dict(role="Kuroro", start=13.34, end=16.09, text="I used Uvo's tape. I have to face him.", speed=1.04),
    dict(role="SalassaUvo", start=17.55, end=21.47, text="Kuroro! You were incredible! I had you all wrong!", speed=1.00),
    dict(role="Salassa", start=22.65, end=25.56, text="That was me doing Uvo's voice!", speed=1.02),
    dict(role="Uvô", start=26.41, end=28.99, text="Are there any more episodes on that tape?", speed=1.07),
    dict(role="Kuroro", start=29.20, end=31.63, text="I've seen eight. I haven't finished the tape.", speed=1.11),
    dict(role="Uvô", start=31.88, end=34.42, text="Let me voice the next monsters.", speed=1.00),
    dict(role="Nobunaga", start=34.71, end=35.95, text="I'll be Green!", speed=1.18),
    dict(role="Feitan", start=36.03, end=37.23, text="I want Yellow.", speed=1.14),
    dict(role="Phinks", start=37.34, end=38.63, text="I'll do Blue!", speed=1.10),
    dict(role="Sharl", start=38.72, end=40.35, text="I'll play the genius professor!", speed=1.20),
    dict(role="Franklin", start=40.45, end=42.12, text="I'll be king. And you, Machi?", speed=1.17),
    dict(role="Machi", start=42.22, end=43.43, text="I don't want a role.", speed=1.18),
    dict(role="Uvô", start=43.95, end=48.90, text="What you did out there hit me harder than any punch I've ever taken.", speed=1.01),
]


def after_screening_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 92, 1940)
    bed = wind * (.012 + .008 * np.sin(.79 * time) ** 2)
    chatter = bandpass(rng.normal(0, 1, len(time)), 290, 1700)
    bed += chatter * np.interp(time, [0, .7, 3.2, 6.4, 10.5, 15.7, 27, 38, 43.4, 50],
                              [.063, .056, .035, .02, .012, .007, .01, .018, .008, .005])
    music = cue_music("On joue dimanche", 17.0, 32)
    music_time = time[:len(music)]
    strength = np.interp(music_time, [0, 1.2, 3.5, 9.5, 14.1, 21, 28.7, 31.9],
                         [0, .036, .081, .10, .088, .09, .12, 0])
    put(bed, 17.85, music * strength)
    taps = list(np.arange(.48, 4.84, .40)) + list(np.arange(14.55, 17.34, .40))
    taps.extend(np.arange(15.27, 18.25, .31))
    for pos in taps:
        elapsed = time[:round(RATE * .16)]
        clip = bandpass(rng.normal(0, 1, len(elapsed)), 144, 2180)
        put(bed, pos, clip * rng.uniform(.040, .080) * elapsed * 114 * np.exp(-elapsed * 49))
    for pos in (12.28, 17.21, 21.73, 24.81, 32.10, 44.45, 48.48):
        elapsed = time[:round(RATE * .20)]
        cloth = bandpass(rng.normal(0, 1, len(elapsed)), 330, 3290)
        put(bed, pos, .029 * cloth * np.sin(np.pi * elapsed / .20) ** 2)
    return bed
