"""Render the stereo sound for the room-to-lifeboat shot."""

import json
from pathlib import Path
import sys
import wave

import numpy as np

RATE = 48000
SCORE = Path(__file__).parent.parent / 'demos/without-you-opening/twoKachosScore.json'


def clock(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def band(rng, time, passband):
    low, high = passband
    frequencies = np.fft.rfftfreq(time.size, 1 / RATE)
    envelope = frequencies**2 / (low**2 + frequencies**2)
    envelope /= 1 + (frequencies / high)**4
    noise = np.fft.irfft(
        np.fft.rfft(rng.standard_normal(time.size)) * envelope, n=time.size,
    )
    return noise / max(.001, noise.std())


def add(mix, signal, cue):
    at, gain, pan = cue
    start = round(at * RATE)
    end = min(len(mix), start + len(signal))
    mix[start:end] += signal[:end - start, None] * gain * np.sqrt([1 - pan, 1 + pan])


def bedroom(mix, rng, score):
    time = clock(score['duration'])
    opening, closing = score['join']
    room = np.interp(time, [0, opening, closing + .45], [1, .9, 0])
    air = band(rng, time, (55, 205)) * .0026 + band(rng, time, (240, 600)) * .0013
    add(mix, air * room, (0, 1, -.17))
    for at, gain in [(.56, 1), (2.79, .91), (5.02, .77)]:
        inhale = clock(1.08)
        exhale = clock(1.17)
        catch = np.sin(np.pi * (inhale / 1.08) ** .76) ** 1.84
        release = np.sin(np.pi * (exhale / 1.17) ** .58) ** 2.26
        add(mix, band(rng, inhale, (290, 1740)) * catch, (at, .017 * gain, -.27))
        add(mix, band(rng, exhale, (180, 1160)) * release, (at + 1.01, .010 * gain, -.22))


def seam(mix, rng, score):
    start, end = score['cloth']
    elapsed = clock(score['join'][1] - start + 1)
    absolute = elapsed + start
    texture = band(rng, elapsed, (340, 2150))
    cloth = np.interp(absolute, [start, start + .23, end - .34, end, end + .44], [0, .012, .025, .010, 0])
    spray = np.interp(absolute, [start, end, end + .7, score['join'][1], absolute[-1]], [0, .006, .019, .013, 0])
    grains = .51 + .31 * np.sin(elapsed * 36 + .2)**2 + .18 * np.sin(elapsed * 81)**2
    add(mix, texture * (cloth * grains + spray), (start, 1, -.03))
    for at, gain in [(start + .66, .015), (end - .27, .010)]:
        time = clock(.29)
        ticks = band(rng, time, (660, 3630)) * np.sin(np.pi * time / .29)**2
        add(mix, ticks, (at, gain, -.23))


def lifeboat(mix, rng, score):
    time = clock(score['duration'])
    opening, closing = score['join']
    level = np.interp(time, [0, opening - .21, opening + 1.15, closing, score['duration']], [0, 0, .31, .93, 1])
    swell = .56 + .32 * np.sin(1.83 * time - .9) + .12 * np.sin(2.31 * time + .4)
    hull = band(rng, time, (27, 106)) * level * swell
    add(mix, hull, (0, .026, .12))
    for pan, phase in [(-.65, -.25), (.63, .38)]:
        crest = (.48 + .26 * np.sin(1.83 * time - .9 + phase) + .13 * np.sin(2.31 * time + phase))**1.48
        wash = .029 * band(rng, time, (82, 420)) + .013 * band(rng, time, (410, 2790))
        add(mix, wash * level * crest, (0, 1, pan))
    for at, pan, frequency in [(6.94, .37, 116), (9.92, -.29, 82), (11.7, .46, 96)]:
        time = clock(.82)
        contour = np.sin(np.pi * time / .82)**2
        membrane = np.sin(2 * np.pi * (frequency * time - 13 * time**2)) * .31
        signal = (band(rng, time, (62, 255)) + membrane) * contour
        add(mix, signal, (at, .010, pan))


def main(destination):
    score = json.loads(SCORE.read_text())
    time = clock(score['duration'])
    mix = np.zeros((time.size, 2))
    rng = np.random.default_rng(110720)
    bedroom(mix, rng, score)
    seam(mix, rng, score)
    lifeboat(mix, rng, score)
    soft_end = np.interp(time, [0, .18, score['fade'][0] + .15, score['duration']], [0, 1, 1, 0])
    mix *= soft_end[:, None]
    mix *= .75 / max(.21, np.abs(mix).max())
    pcm = np.round(mix * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as file:
        file.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(Path(sys.argv[1]))
