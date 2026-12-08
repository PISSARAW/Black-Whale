"""Fit the reunion performance and threshold Foley to the continuous tunnel shot."""

import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCORE = HERE.parent / 'demos/without-you-opening/emptyDoorScore.json'
spec = importlib.util.spec_from_file_location('two_kachos_audio', HERE / 'without-you-two-kachos-audio.py')
sound = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sound)


def performance(source, score, time):
    pcm = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', str(score['start']), '-i', str(source),
        '-t', str(score['duration']), '-map', '0:a:0', '-ac', '2',
        '-ar', str(sound.RATE), '-f', 'f32le', 'pipe:1',
    ])
    data = np.frombuffer(pcm, dtype='<f4').reshape(-1, 2)
    mix = np.zeros((time.size, 2))
    count = min(len(data), len(mix))
    mix[:count] = data[:count]
    absolute = time + score['start']
    room = np.interp(absolute, [5.5, 7.8, 8.35, 9.64, 9.85, 11.19, 11.53, 13.27, 14.92, 20],
                     [.84, .92, .57, .57, .96, .96, .57, .54, .69, .70])
    return mix * room[:, None]


def close_breath(mix, rng, score):
    for at, span, gain in [(8.54, .89, .023), (11.57, .92, .014), (15.97, 1.18, .014)]:
        time = sound.clock(span)
        breath = sound.band(rng, time, (265, 1610))
        envelope = np.sin(np.pi * (time / span)**.73)**2.16
        sound.add(mix, breath * envelope, (at - score['start'], gain, .19))


def wood_and_cloth(mix, rng, score):
    at = score['fingers'] - score['start']
    time = sound.clock(.76)
    touch = sound.band(rng, time, (630, 3250))
    scrape = np.sin(np.pi * (time / .76)**.87)**4
    scrape *= .68 + .32 * np.sin(time * 48)**2
    sound.add(mix, touch * scrape, (at - .16, .019, -.29))
    knock = sound.band(rng, time, (160, 1190)) * (1 - np.exp(-290 * time)) * np.exp(-35 * time)
    for delay, gain, pan in [(0, .039, -.37), (.115, .013, .42), (.24, .005, -.37)]:
        sound.add(mix, knock, (at + delay, gain, pan))

    time = sound.clock(1.18)
    fabric = sound.band(rng, time, (320, 1840)) * np.sin(np.pi * (time / 1.18)**.85)**2
    sound.add(mix, fabric, (16.31 - score['start'], .013, .03))


def main(source, destination):
    score = json.loads(SCORE.read_text())
    time = sound.clock(score['duration'])
    mix = performance(source, score, time)
    rng = np.random.default_rng(640660)
    close_breath(mix, rng, score)
    wood_and_cloth(mix, rng, score)
    fade = np.interp(time, [0, .10, score['duration'] - .38, score['duration']], [.3, 1, 1, 0])
    mix *= fade[:, None]
    pcm = np.round(mix * (.9 / max(.9, np.abs(mix).max())) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as output:
        output.setparams((2, 2, sound.RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
