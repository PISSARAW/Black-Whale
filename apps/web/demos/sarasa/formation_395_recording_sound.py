"""Engine receding into the dump and the recording-room sound perspective."""

import numpy as np

from formation_395_comet_return_sound import van_engine
from formation_395_ranger_sound import bandpass, cleaners_reel_sound, cue_music
from formation_395_tour_sound import RATE, put

RECORDING_STEM = "Meteor-City-Avant-Le-Premier-Enregistrement-240-260s-V2-Kokoro-EN"
RECORDING_LINES = [
    dict(role="Paku", start=8.91, end=10.30, text="Is it recording?", speed=1.09),
    dict(role="Kuroro", start=10.52, end=12.52, text="Almost. Ready, Orange?", speed=1.11, take_gain=.94),
    dict(role="Salassa", start=13.22, end=14.20, text="Ready.", speed=1.00, take_gain=.88),
]


def recording_sound(rng, time):
    wind = bandpass(rng.normal(0, 1, len(time)), 75, 1820)
    chamber = bandpass(rng.normal(0, 1, len(time)), 100, 1300)
    street = np.interp(time, [0, 4.99, 5.90, 6, 20], [1, .84, .67, 0, 0])
    inside = np.interp(time, [0, 5.99, 6.24, 20], [0, 0, 1, 1])
    bed = wind * street * (.027 + .011 * np.sin(.89 * time) ** 2) + .012 * chamber * inside
    previous_and_current = np.arange(26 * RATE) / RATE
    running = van_engine(previous_and_current)[20 * RATE:]
    retreat = np.interp(time[:len(running)], [0, .48, 1.37, 2.64, 4.24, 5.72, 6],
                         [.88, .78, .65, .39, .13, .025, 0])
    put(bed, 0, retreat * bandpass(running, 38, 1210))
    grit = bandpass(rng.normal(0, 1, len(time)), 205, 2440)
    bed += grit * street * .019 * np.exp(-time * .67)
    tube = cleaners_reel_sound()
    if tube is None:
        tube = cue_music("Power Cleaners", 6.46, 4.68)
    tube = tube[:round(4.68 * RATE)]
    tube_gain = np.interp(time[:len(tube)], [0, .18, 2.2, 4.68], [0, .106, .085, .06])
    put(bed, 15.32, bandpass(tube, 395, 2740) * tube_gain)
    bed += .0054 * inside * np.sin(2 * np.pi * 59 * time)
    for begin, duration, level in ((6.66, .72, .033), (7.68, .47, .045), (12.50, .39, .019),
                                   (14.80, .19, .013), (15.07, .42, .052), (16.71, .35, .016), (17.72, .46, .023)):
        tail = time[:round(RATE * duration)]
        paper = bandpass(rng.normal(0, 1, len(tail)), 580, 4820)
        put(bed, begin, level * paper * np.sin(np.pi * tail / duration) ** 2)
    for begin, pitch, volume in ((15.00, 379, .075), (15.08, 620, .023)):
        tail = time[:RATE // 6]
        snap = bandpass(rng.normal(0, 1, len(tail)), 170, 3350)
        click = (snap * .60 + .41 * np.sin(2 * np.pi * pitch * tail))
        put(bed, begin, volume * click * (1 - np.exp(-tail * 390)) * np.exp(-tail * 61))
    for begin, duration, level in ((15.13, .22, .009), (18.35, .48, .016)):
        tail = time[:round(RATE * duration)]
        breath = bandpass(rng.normal(0, 1, len(tail)), 460, 3150)
        put(bed, begin, level * breath * np.sin(np.pi * tail / duration) ** 2)
    return bed
