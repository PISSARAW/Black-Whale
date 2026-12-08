"""Dissolve the Black Whale's launch into the watch's escapement."""

import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCORE = HERE.parent / 'demos/without-you-opening/keeneyTwoTimesScore.json'
spec = importlib.util.spec_from_file_location('two_kachos_audio', HERE / 'without-you-two-kachos-audio.py')
sound = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sound)


def rise(time, start, end):
    x = np.clip((time - start) / (end - start), 0, 1)
    return x * x * (3 - 2 * x)


def launch_deck(mix, rng, score):
    time = sound.clock(score['duration'])
    launch = score['launch']
    ocean = score['ocean']
    entrance, depth, retreat, back = score['reflection']
    outside = 1 - .985 * rise(time, entrance - .6, depth)
    outside += .30 * rise(time, retreat, back + 1.3)
    elapsed = np.maximum(0, time - launch)
    motor_hz = 51 + 38 * rise(time, launch, ocean - .5) - 29 * rise(time, ocean - .42, ocean + .8)
    phase = 2 * np.pi * np.cumsum(motor_hz) / sound.RATE
    rev = rise(time, launch - .28, launch + .69) * (1 - rise(time, ocean - .49, ocean + 1.2))
    engines = (.73 * np.sin(phase) + .21 * np.sin(phase * 2.02) + .09 * np.sin(phase * 3.08))
    tram = .19 * sound.band(rng, time, (59, 265)) + .038 * sound.band(rng, time, (720, 2690))
    passing = (engines * .23 + tram * (.72 + .28 * np.sin(elapsed * 12.5)**2)) * rev
    cabin = .0078 * np.sin(2 * np.pi * 44.7 * time) + .0069 * sound.band(rng, time, (92, 410))
    surf = .027 * sound.band(rng, time, (131, 1210)) * rise(time, ocean - .35, ocean + .33)
    surf *= (1 - rise(time, ocean + .2, entrance + .76))
    pan = -.61 + .76 * rise(time, launch, ocean + .5)
    mix[:, 0] += (passing + surf) * np.sqrt(1 - pan) * outside + cabin * outside
    mix[:, 1] += (passing + surf) * np.sqrt(1 + pan) * outside + cabin * outside
    for at, strength, side in [(launch - .09, .076, -.56), (launch + .33, .031, -.42), (ocean + .52, .030, .3)]:
        local = sound.clock(.71)
        buckle = sound.band(rng, local, (65, 435)) * (1 - np.exp(-230 * local)) * np.exp(-11.5 * local)
        sound.add(mix, buckle, (at, strength, side))


def breath_and_sleeve(mix, rng):
    for at, span, gain, pan in [(3.01, .58, .020, .19), (4.34, .83, .016, -.12),
                                 (8.34, .84, .030, -.08), (10.81, 1.38, .024, .21),
                                 (13.51, .69, .015, -.14), (15.47, 1.41, .027, .03)]:
        time = sound.clock(span)
        contour = np.sin(np.pi * (time / span)**.89)**2.7
        human = sound.band(rng, time, (187, 1490)) * (.89 + .11 * np.sin(time * 86)**2)
        sound.add(mix, human * contour, (at, gain, pan))
    for at, span, gain, pan in [(3.8, .41, .019, -.32), (5.17, .46, .013, .08), (13.95, .47, .019, .23)]:
        time = sound.clock(span)
        cloth = sound.band(rng, time, (460, 2210)) * np.sin(np.pi * time / span)**2
        cloth *= .54 + .28 * np.sin(time * 84)**2 + .18 * np.sin(time * 141)**2
        sound.add(mix, cloth, (at, gain, pan))


def escapement(mix, rng, score):
    entrance, depth, retreat, back = score['reflection']
    for i, at in enumerate([score['latch'], 6.43, 7.66, 8.86, 10.06, 11.25, 12.33, 13.51, score['click']]):
        t = sound.clock(.24)
        shutter = at == score['click']
        case = np.sin(2 * np.pi * (881 * t - 307 * t**2)) * np.exp(-33 * t)
        metal = .66 * np.sin(2 * np.pi * 2691 * t) + .31 * np.sin(2 * np.pi * 3479 * t)
        shape = (1 - np.exp(-2800 * t)) * np.exp(-171 * t)
        grit = sound.band(rng, t, (1030, 7280)) * .29
        strength = .122 if shutter else .044 if i == 0 else .013 + .008 * np.sin(.6 * i)**2
        sound.add(mix, (metal + grit) * shape + case * (.47 if shutter else .12), (at, strength, 0.095 * (-1)**i))
        sound.add(mix, metal * shape, (at + .0129, strength * .18, -.28))
    t = sound.clock(score['duration'])
    pool = rise(t, entrance, depth) * (1 - rise(t, retreat, back))
    apartment = .0043 * sound.band(rng, t, (115, 385)) + .0018 * sound.band(rng, t, (985, 1710))
    sound.add(mix, apartment * pool, (0, 1, -.34))


def main(destination):
    score = json.loads(SCORE.read_text())
    time = sound.clock(score['duration'])
    mix = np.zeros((time.size, 2))
    rng = np.random.default_rng(702815)
    launch_deck(mix, rng, score)
    breath_and_sleeve(mix, rng)
    escapement(mix, rng, score)
    fade = (.5 + .5 * rise(time, 0, .34)) * (1 - rise(time, score['duration'] - .37, score['duration']))
    mix *= fade[:, None]
    pcm = np.round(mix * (.79 / max(.5, np.abs(mix).max())) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as file:
        file.setparams((2, 2, sound.RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(Path(sys.argv[1]))
