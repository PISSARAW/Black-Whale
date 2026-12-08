"""Keep the reunion voices and change the hull's acoustic perspective at the sill."""

import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCORE = HERE.parent / 'demos/without-you-opening/twoHorizonsScore.json'
spec = importlib.util.spec_from_file_location('two_kachos_audio', HERE / 'without-you-two-kachos-audio.py')
sound = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sound)


def original_performance(source, duration):
    pcm = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(source), '-t', str(duration),
        '-map', '0:a:0', '-ac', '2', '-ar', str(sound.RATE), '-f', 'f32le', 'pipe:1',
    ])
    return np.frombuffer(pcm, dtype='<f4').reshape(-1, 2)


def sea_against_steel(mix, rng, score):
    time = sound.clock(score['duration'])
    sill, latch = score['threshold'], score['latch']
    opening = np.interp(time, [0, sill - .2, sill + .3, latch - .39, latch - .01, latch + .05],
                        [1, 1, .58, .41, .19, 0])
    aperture = np.interp(time, [0, sill - .4, sill + .28, latch + .05], [1, 1, .38, .32])
    wave_envelope = .63 + .32 * np.sin(time * 1.69 - .95) + .05 * np.sin(time * 3.08 + .21)
    foundation = sound.band(rng, time, (25, 158)) * wave_envelope
    sound.add(mix, foundation * opening, (0, .038, -.21))
    for side in [-1, 1]:
        surge = sound.band(rng, time, (92, 660)) + .29 * sound.band(rng, time, (450, 3060))
        crest = .63 + .32 * np.sin(time * 1.69 - .95 + .38 * side)
        pan = .67 * side * aperture - .21 * (1 - aperture)
        mix += (surge * crest * opening * .029)[:, None] * np.sqrt(1 + pan[:, None] * [-1, 1])


def contact(mix, rng, score):
    latch = score['latch']
    time = sound.clock(.46)
    attack = (1 - np.exp(-time * 350)) * np.exp(-time * 24)
    floor = sound.band(rng, time, (86, 845)) * attack
    sound.add(mix, floor, (score['landing'] - .07, .064, .25))
    sound.add(mix, floor, (score['landing'] + .16, .033, -.11))
    time = sound.clock(1.31)
    squeeze = np.sin(np.pi * (time / 1.31) ** 1.40) ** 2.0
    scrape = .75 * sound.band(rng, time, (810, 2220))
    scrape += .33 * np.sin((188 + time * 110) * time * 2 * np.pi)
    sound.add(mix, scrape * squeeze, (latch - 1.31, .019, -.34))
    strike = sound.band(rng, time, (240, 1740)) * (1 - np.exp(-time * 2000)) * np.exp(-time * 37)
    sound.add(mix, strike, (latch, .073, -.26))
    sound.add(mix, strike, (latch + .086, .013, .51))


def close_breath(mix, rng):
    for at, span, gain in [(6.04, .56, .019), (8.09, .91, .025), (11.15, .70, .016)]:
        time = sound.clock(span)
        air = sound.band(rng, time, (265, 1830))
        shape = np.sin(np.pi * (time / span) ** .68) ** 2.2
        sound.add(mix, air * shape, (at, gain, .18))


def lip_sync(source, marks):
    fps = 24
    frames = np.sqrt(np.mean(source.reshape(-1, sound.RATE // fps, 2) ** 2, axis=(1, 2)))
    cues = []
    for speaker, at, span, roundness in marks:
        first = round(at * fps)
        energy = frames[first:round((at + span) * fps)]
        opened = np.sqrt(np.clip((energy - .018) / .14, 0, 1))
        mouth = [[round(float(value), 3), round(1 - roundness * float(value), 3)] for value in opened]
        cues.append({'speaker': speaker, 'firstFrame': first, 'mouth': mouth})
    return cues


def main(source, out):
    score = json.loads(SCORE.read_text())
    original = original_performance(source, score['duration'])
    time = sound.clock(score['duration'])
    mix = np.zeros((len(time), 2))
    mix[:len(original)] = original
    duck = np.interp(time, [0, 3.15, 3.27, 4.02, 4.17, 8.3, 9.71, 9.86, 10.73, 10.92, 12],
                     [.72, .72, .98, .98, .78, .58, .62, 1, 1, .60, .60])
    mix *= duck[:, None]
    rng = np.random.default_rng(230640)
    sea_against_steel(mix, rng, score)
    contact(mix, rng, score)
    close_breath(mix, rng)
    fade = np.interp(time, [0, .10, score['duration'] - .34, score['duration']], [.28, 1, 1, 0])
    mix *= fade[:, None]
    pcm = np.round(mix * (.91 / max(.91, np.abs(mix).max())) * 32767).astype('<i2')
    out.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out / 'mix.wav'), 'wb') as output:
        output.setparams((2, 2, sound.RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())
    cues = lip_sync(original, [('kacho', 3.27, .57, .37), ('fugetsu', score['call'], 1.0, .12)])
    (out / 'speech.json').write_text(json.dumps(cues))


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
