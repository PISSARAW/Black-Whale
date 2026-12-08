"""The broken tape, a voice from the benches, and the first line at the stage microphone."""

import numpy as np

from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

LIVE_STEM = "Meteor-City-Kuroro-Prend-Le-Micro-340-360s-V2-Kokoro-EN"
LIVE_LINES = [
    dict(role="Rizole", start=.48, end=3.76,
         text="The sound tape’s tangled. I’ll have to cut it.", speed=1.02, take_gain=.92),
    dict(role="Rizole", start=3.82, end=5.13,
         text="It'll take a while.", speed=1.11, take_gain=.90),
    dict(role="AudienceChild", start=5.18, end=6.22, text="It broke!", speed=1.19),
    dict(role="SecondSpectator", start=6.15, end=7.29, text="It's all junk.", speed=1.20),
    dict(role="Kuroro", start=7.30, end=9.30,
         text="May I borrow your mic, Father?", speed=1.14, take_gain=.95),
    dict(role="Uvô", start=9.50, end=12.82,
         text="Come on, Kuroro! Show us the rest! Or are you done?", speed=1.14, take_gain=1.03),
    dict(role="Machi", start=12.90, end=13.63, text="Be quiet!", speed=1.12, take_gain=.98),
    dict(role="KuroroYellow", start=14.97, end=16.09, text="Sorry, folks!", speed=1.05, amplified=True),
    dict(role="KuroroYellow", start=16.28, end=19.83,
         text="Too many snacks! My stomach hurt. I had to run to the bathroom!", speed=1.10,
         amplified=True),
]


def live_dub_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 92, 1760)
    near = np.interp(time, [0, 4.65, 5.12, 6.32, 7.24, 9.50, 13.42, 14.43, 14.94, 20],
                     [.58, .60, .98, 1.05, .86, .79, .55, .42, .61, .71])
    bed = room * .026 * near
    crowd = bandpass(rng.normal(0, 1, len(time)), 232, 933)
    swell = np.interp(time, [0, 2.6, 5.12, 6.44, 7.29, 9.50, 13.43, 15.01, 18.37, 19.9],
                     [.14, .12, .52, .47, .12, .24, .08, .04, .29, .41])
    bed += crowd * .033 * swell
    for voice in range(12):
        start = rng.uniform(4.88, 6.55)
        duration = min(rng.uniform(.36, 1.05), 7.27 - start)
        elapsed = time[:round(RATE * duration)]
        pitch = rng.uniform(205, 426)
        flutter = np.maximum(0, np.sin(2 * np.pi * rng.uniform(3.2, 5.4) * elapsed))
        drone = np.sin(2 * np.pi * (pitch * elapsed - 28 * elapsed ** 2))
        envelope = np.sin(np.pi * elapsed / duration) ** 2
        put(bed, start, .007 * envelope * flutter * drone)
    for at, duration, level in ((.33, .36, .048), (1.17, .41, .059), (2.31, .29, .047),
                                (5.62, .41, .024), (9.25, .48, .029), (12.52, .36, .030),
                                (13.77, .22, .026), (14.33, .31, .021), (19.15, .41, .020)):
        tail = time[:round(RATE * duration)]
        rustle = bandpass(rng.normal(0, 1, len(tail)), 430, 5410)
        put(bed, at, level * rustle * np.sin(np.pi * tail / duration) ** 2)
    for at in (9.30, 9.68, 10.06, 10.44, 10.82, 11.19, 11.58, 11.97, 12.36):
        tail = time[:RATE // 5]
        heel = bandpass(rng.normal(0, 1, len(tail)), 149, 3000)
        floor = np.sin(2 * np.pi * (123 * tail - 155 * tail ** 2))
        step = (.054 * heel + .037 * floor) * tail * 156 * np.exp(-tail * 51)
        put(bed, at, step)
        put(bed, at + .07, .235 * step)
    for at, hz, level in ((2.66, 281, .040), (14.19, 823, .080), (14.37, 205, .026)):
        tail = time[:RATE // 6]
        tick = bandpass(rng.normal(0, 1, len(tail)), 312, 4470)
        put(bed, at, level * (tick * .57 + .43 * np.sin(2 * np.pi * hz * tail))
            * (1 - np.exp(-tail * 490)) * np.exp(-tail * 54))
    tail = time[:round(RATE * .48)]
    breath = bandpass(rng.normal(0, 1, len(tail)), 490, 3030)
    put(bed, 14.42, .035 * breath * np.sin(np.pi * tail / .48) ** 2)
    return bed
