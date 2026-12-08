"""Keep Melody's phrase in the room as the exit is heard through the glass."""

import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCORES = HERE.parent / 'demos/without-you-opening'


def existing_scene(name):
    path = HERE / f'without-you-{name}-audio.py'
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


sound = existing_scene('two-kachos')
RATE = sound.RATE


def flute(rng, note):
    length, pitch, strength = note
    time = sound.clock(length)
    vibrato = .0027 * np.sin(2 * np.pi * 5.1 * time) * (1 - np.exp(-5 * time))
    frequency = 440 * 2 ** ((pitch - 69) / 12)
    phase = 2 * np.pi * np.cumsum(frequency * (1 + vibrato - .006 * np.exp(-24 * time))) / RATE
    breath = sound.band(rng, time, (895, 2600)) * (.033 + .053 * np.exp(-12 * time))
    harmonic = np.sin(phase) + .14 * np.sin(2 * phase + .42) + .032 * np.sin(3 * phase - .4)
    swell = np.sin(np.clip(time / .142, 0, 1) * np.pi / 2)**2
    release = np.sin(np.clip((length - time) / .181, 0, 1) * np.pi / 2)**2
    return strength * (harmonic + breath) * swell * release


def melody(mix, rng, score):
    time = sound.clock(score['duration'])
    score_start = score['concertStart']
    score_rate = score['concertRate']
    preroll = 1
    original = json.loads((SCORES / 'concertOpeningScore.json').read_text())['phrase']
    performance = np.zeros((len(mix) + RATE * 2, 2))
    for at, stop, pitch, gain in original:
        begin = (at - score_start) / score_rate + preroll
        if not 0 <= begin < score['duration'] + preroll:
            continue
        note = flute(rng, ((stop - at) / score_rate, pitch, gain))
        for delay, volume, pan in [(0, .058, .31), (.063, .017, -.39), (.143, .008, .44), (.24, .004, -.2)]:
            sound.add(performance, note, (begin + delay, volume, pan))
    hush = np.interp(time, [0, score['crossing'] - .55, score['crossing'] + .9,
                            score['slam'] - .23, score['slam'] - .02, score['slam'] + .42],
                     [.53, .62, .47, .43, .16, .55])
    mix += performance[RATE:RATE + len(mix)] * hush[:, None]


def room(mix, rng, score):
    time = sound.clock(score['duration'])
    machinery = .0038 * np.sin(2 * np.pi * 45.3 * time) + .0021 * np.sin(2 * np.pi * 71.8 * time)
    for pan, phase in [(-.56, .7), (.57, 2.4)]:
        murmurs = sound.band(rng, time, (145, 838)) * (.68 + .32 * np.sin(time * 1.9 + phase)**2)
        details = sound.band(rng, time, (585, 1890)) * (.38 + .62 * np.sin(time * 3.1 - phase)**4)
        sound.add(mix, machinery + .0041 * murmurs + .0016 * details, (0, 1, pan))


def latch(mix, rng, score):
    time = sound.clock(.61)
    ring = np.sin(2 * np.pi * (1168 * time - 52 * time**2)) * np.exp(-12 * time)
    rub = sound.band(rng, time, (214, 1660)) * np.sin(np.pi * time / .61)**1.68
    click = sound.band(rng, time, (690, 4100)) * (1 - np.exp(-690 * time)) * np.exp(-56 * time)
    opening = score['opens']
    sound.add(mix, click * .026 + ring * .016, (opening - score['lead'], 1, -.76))
    sound.add(mix, rub * .043 + ring * .011 + click * .081, (opening, 1, .39))
    sound.add(mix, rub[::-1] * .033, (score['closes'] - .079, 1, .30))


def aisle(mix, rng, score):
    time = sound.clock(.24)
    step = (1 - np.exp(-620 * time)) * np.exp(-27 * time)
    for at, gain, pan in [(-.86, .014, -.72), (-.42, .036, -.56), (.03, .054, -.10),
                          (.44, .041, .42), (.84, .021, .71), (2.22, .018, .33), (2.63, .017, .42),
                          (2.98, .012, .48)]:
        grain = .58 * sound.band(rng, time, (76, 330)) + .24 * sound.band(rng, time, (474, 2500))
        sound.add(mix, grain * step, (score['crossing'] + at, gain, pan))
    time = sound.clock(1.69)
    swish = sound.band(rng, time, (337, 3160)) * np.sin(np.pi * time / 1.69)**2.6
    pan = -.86 + 1.69 * time / 1.69
    start = round((score['crossing'] - .84) * RATE)
    mix[start:start + len(time)] += .024 * swish[:, None] * np.sqrt(np.array([1 - pan, 1 + pan]).T)


def impact(mix, rng, score):
    time = sound.clock(1.38)
    attack = 1 - np.exp(-1600 * time)
    heavy = sum(g * np.sin(2 * np.pi * note * time) * np.exp(-decay * time) for g, note, decay in
                [(.27, 53, 8.7), (.158, 96, 10.3), (.085, 152, 16.1), (.033, 991, 30)])
    strike = .16 * sound.band(rng, time, (117, 1650)) * np.exp(-43 * time)
    bolt = .048 * sound.band(rng, time, (1410, 4930)) * np.exp(-78 * time)
    event = score['slam']
    sound.add(mix, (heavy + strike + bolt) * attack, (event, 1, .16))
    for delay, gain, pan in [(.054, .19, -.59), (.112, .12, .65), (.221, .065, -.37), (.354, .034, .19)]:
        sound.add(mix, (heavy + .42 * strike) * attack, (event + delay, gain, pan))


def main(destination):
    score = json.loads((SCORES / 'futureReflectionScore.json').read_text())
    time = sound.clock(score['duration'])
    mix = np.zeros((time.size, 2))
    rng = np.random.default_rng(715429)
    melody(mix, rng, score)
    room(mix, rng, score)
    latch(mix, rng, score)
    aisle(mix, rng, score)
    impact(mix, rng, score)
    duration = score['duration']
    mix *= np.interp(time, [0, .12, duration - .56, duration], [.1, 1, 1, .06])[:, None]
    pcm = np.round(mix * (.86 / max(.50, np.abs(mix).max())) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as output:
        output.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(Path(sys.argv[1]))
