"""Sound from the VHS and the opening of the children's dubbing scene."""

import os
from pathlib import Path
import subprocess

import numpy as np

from formation_395_tour_sound import RATE, put

RANGER_STEM = "Meteor-City-Les-Clean-Rangers-160-180s-V2-Kokoro-EN"
RANGER_LINES = [
    dict(role="Clean Red", start=.72, end=2.05, text="Tara! Vesh anora!", speed=1.13),
    dict(role="Paku", start=2.15, end=4.26, text="Wait… that's Clean Pink!", parts=[
        (.00, .62, "Wait.", 1.11, .66),
        (.63, 2.10, "That's Clean Pink!", 1.07, 1.11),
    ]),
    dict(role="Kuroro", start=4.43, end=7.25, text="Ten minutes of blank tape. Then this.", speed=1.06, take_gain=.93),
    dict(role="Clean Pink", start=7.29, end=8.55, text="Talésha!", speed=1.11),
    dict(role="Paku", start=8.60, end=10.22, text="Let’s show everyone!", speed=1.06, take_gain=.82),
    dict(role="Kuroro", start=10.23, end=12.10, text="Let's dub it together.", speed=1.03),
    dict(role="Paku", start=12.20, end=13.50, text="What's dubbing?", speed=1.02, take_gain=.92),
    dict(role="Kuroro", start=13.62, end=16.49, text="I'll write the lines and match them to their lips.", speed=1.12),
    dict(role="Kuroro", start=16.53, end=17.88, text="Will you play Pink?", speed=1.10),
    dict(role="Paku", start=17.96, end=19.96, text="Sure. You're like my little brother.", speed=1.17),
]


def bandpass(samples, low, high):
    bins = np.fft.rfftfreq(len(samples), 1 / RATE)
    curve = (1 - np.exp(-(bins / low) ** 2)) * np.exp(-(bins / high) ** 4)
    return np.fft.irfft(np.fft.rfft(samples) * curve, len(samples))


def television_voice(samples):
    signal = bandpass(samples, 400, 3260)
    return .43 * np.tanh(signal * 2.64)


def cue_music(title, offset, duration):
    folder = Path(__file__).resolve().parents[4] / "output" / "sarasa" / "music"
    track = folder / (title + ".wav")
    if not track.is_file():
        return np.zeros(round(RATE * duration))
    output = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(offset), "-i", str(track), "-t", str(duration),
         "-ar", str(RATE), "-ac", "1", "-f", "f32le", "pipe:1"],
        stdout=subprocess.PIPE, check=True,
    )
    return np.frombuffer(output.stdout, dtype="<f4")


def cleaners_reel_sound():
    reel = os.environ.get("METEOR_POWER_CLEANERS_REEL")
    if not reel:
        return None
    audio = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", reel, "-map", "0:a:0", "-ar", str(RATE), "-ac", "1",
        "-f", "f32le", "pipe:1",
    ])
    return np.frombuffer(audio, dtype="<f4")


def ranger_sound(rng, time):
    room = bandpass(rng.normal(0, 1, len(time)), 96, 1230)
    bed = room * np.interp(time, [0, .39, .44, 20], [.021, .021, .017, .017])
    tape = cleaners_reel_sound()
    reel = tape is not None
    if not reel:
        tape = cue_music("Power Cleaners", 0, 19.58)
    tv = bandpass(tape, 390, 3450)
    level = np.interp(time[:len(tv)], [0, .09, .47, 1.1, 1.93, 2.25, 4, 4.29, 6.65, 7.41,
                                       8.35, 8.67, 9.70, 10.04, 18.75, 19.58],
                      [0, .8, .26, .21, .22, .10, .10, .052, .08, .31, .26, .11, .073, .045, .031, 0])
    if reel:
        level *= np.clip((len(tv) - np.arange(len(tv))) / (0.32 * RATE), 0, 1)
    put(bed, .42, tv * level * 1.43)
    warmth = cue_music("On joue dimanche", 2.10, 8.44)
    movement = np.interp(time[:len(warmth)], [0, .48, 1.80, 4.65, 5.63, 6.90, 8.12, 8.44],
                         [0, .11, .17, .15, .16, .32, .42, 0])
    put(bed, 11.56, bandpass(warmth, 95, 4350) * movement)
    for begin, duration, volume in ((.42, .62, .076), (4.38, .43, .033), (9.67, .22, .028),
                                     (10.02, .19, .035), (11.26, .22, .041), (15.83, .25, .026)):
        tail = time[:round(RATE * duration)]
        sound = bandpass(rng.normal(0, 1, len(tail)), 360, 3410)
        put(bed, begin, volume * sound * (1 - np.exp(-tail * 190)) * np.exp(-tail * 12))
    for begin, duration, volume in ((1.85, .27, .019), (9.94, .24, .017), (11.52, .26, .014),
                                     (13.55, .28, .015), (18.73, .36, .016), (19.48, .29, .011)):
        tail = time[:round(RATE * duration)]
        breath = bandpass(rng.normal(0, 1, len(tail)), 580, 2800)
        put(bed, begin, volume * breath * np.sin(np.pi * tail / duration) ** 2)
    for begin, volume in ((2.64, .030), (4.06, .016), (10.13, .032), (11.21, .018)):
        tail = time[:round(RATE * .25)]
        floor = bandpass(rng.normal(0, 1, len(tail)), 120, 1570) + .38 * np.sin(2 * np.pi * 138 * tail)
        put(bed, begin, volume * floor * (1 - np.exp(-tail * 210)) * np.exp(-tail * 28))
    return bed
