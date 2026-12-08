"""Foley for Fugetsu's climb, synchronized to the same contacts as the geometry."""

import json
from pathlib import Path
import runpy
import sys
import wave

import numpy as np

DIRECTORY = Path(__file__).parent
SCORE = DIRECTORY.parent / 'demos/without-you-opening/rollingStairsScore.json'
HELPERS = runpy.run_path(str(DIRECTORY / 'without-you-two-kachos-audio.py'))
RATE, clock, band, add = (HELPERS[key] for key in ('RATE', 'clock', 'band', 'add'))


def reflections(mix, signal, cue):
    at, level, pan = cue
    add(mix, signal, cue)
    for delay, decay, side in [(.043, .22, -.85), (.082, .14, .76), (.151, .085, -.54), (.248, .046, .52)]:
        add(mix, signal, (at + delay, level * decay, side))


def footsteps(mix, rng, contacts):
    for index, contact in enumerate(contacts[1:], 1):
        t, step = contact['at'], contact['step']
        time = clock(.37)
        heel = (.44 * np.sin(2 * np.pi * ((113 - step * 2) * time - 38 * time**2))
                + .54 * band(rng, time, (110, 1600))) * np.exp(-time * (16 - .39 * step))
        sole = band(rng, time, (470, 2350)) * np.exp(-np.abs(time - .038) * 67)
        toe = np.sin(2 * np.pi * (490 + 22 * step) * time) * np.exp(-time * 20)
        signal = .57 * heel + .13 * sole + (.13 if step else .03) * toe
        gain = .125 + (.047 if index % 2 else .021) + .012 * (step > 0)
        reflections(mix, signal, (t, gain, -.12 if index % 2 else .09))


def hinge(mix, rng, cues):
    for index, (at, travel, lock) in enumerate(cues):
        time = clock(lock + .36)
        frequency = [148, 132, 105][index]
        spin = (np.sin(2 * np.pi * (frequency * time - 44 * time**2))
                + .35 * np.sin(2 * np.pi * (frequency * 2.03 * time - 77 * time**2)))
        grind = band(rng, time, (188, 1170)) * (.60 + .40 * np.sin(2 * np.pi * (19 - 5 * time) * time)**2)
        motion = np.interp(time, [0, .048, .19, travel - .12, travel, time[-1]], [0, .18, 1, .65, 0, 0])
        reflections(mix, motion * (.65 * spin + .36 * grind), (at + .026, .13, .32 - .265 * index))
        for delay, level, metal in [(.062, .047, 980), (lock - .05, .077, 601)]:
            ring = clock(.52)
            knock = .58 * np.sin(2 * np.pi * ring * (metal - 43 * index)) * np.exp(-ring * 22)
            knock += .38 * band(rng, ring, (165, 3000)) * np.exp(-ring * 38)
            reflections(mix, knock, (at + delay, level, .25 - .22 * index))


def room(mix, rng, score):
    time = clock(score['duration'])
    drift = .81 + .19 * np.sin(time * 1.49 - .38)
    hull = band(rng, time, (35, 122)) * .012 * drift + band(rng, time, (230, 710)) * .0018
    add(mix, hull, (0, 1, -.11))
    for at, effort in [(0.49, .021), (1.85, .026), (3.16, .031), (4.49, .040), (5.59, .030),
                       (7.04, .042), (8.64, .037), (10.50, .022)]:
        breath = clock(min(1.03, score['duration'] - at))
        envelope = np.sin(np.pi * (breath / 1.03)**.62)**2.55
        texture = .75 * band(rng, breath, (390, 1910)) + .25 * band(rng, breath, (151, 540))
        add(mix, envelope * texture, (at, effort, -.08))
    rail = clock(.33)
    touch = band(rng, rail, (650, 4300)) * np.exp(-rail * 22) * (1 - np.exp(-rail * 210))
    reflections(mix, touch, (score['hand'], .039, .30))
    fade = np.interp(time, [0, .16, score['duration'] - .48, score['duration']], [0, 1, 1, 0])
    mix *= fade[:, None]


def main(destination):
    score = json.loads(SCORE.read_text())
    mix = np.zeros((round(RATE * score['duration']), 2))
    rng = np.random.default_rng(5290)
    footsteps(mix, rng, score['contacts'])
    hinge(mix, rng, [(score['contacts'][mark['contact']]['at'], mark['travel'], mark['lock']) for mark in score['hinges']])
    room(mix, rng, score)
    pcm = np.round(mix * (.78 * 32767 / max(.26, np.max(np.abs(mix))))).astype('<i2')
    with wave.open(str(destination), 'wb') as file:
        file.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(Path(sys.argv[1]))
