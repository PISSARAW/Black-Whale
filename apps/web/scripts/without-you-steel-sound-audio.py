"""Keep one flute note audible through the microphone, wire, speaker and earplug."""

import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCORE = HERE.parent / 'demos/without-you-opening/steelSoundScore.json'
spec = importlib.util.spec_from_file_location('two_kachos_audio', HERE / 'without-you-two-kachos-audio.py')
sound = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sound)


def shape(time, begin, end):
    normal = np.clip((time - begin) / (end - begin), 0, 1)
    return normal**2 * (3 - 2 * normal)


def lowpass(sample, cutoff):
    frequency = np.fft.rfftfreq(sample.size, 1 / sound.RATE)
    spectrum = np.fft.rfft(sample)
    return np.fft.irfft(spectrum / (1 + (frequency / cutoff)**4), n=sample.size)


def delay(sample, seconds):
    samples = round(seconds * sound.RATE)
    return np.pad(sample[:-samples], (samples, 0))


def flute_through_steel(time, rng, score):
    attack = score['attack']
    elapsed = np.maximum(0, time - attack)
    fade = shape(time, attack, attack + .17) * (1 - shape(time, score['plug'] + .07, score['duration'] - .23))
    cents = -14 * np.exp(-elapsed * 18) + (1 - np.exp(-4 * elapsed)) * 8 * np.sin(2 * np.pi * 5.1 * elapsed)
    pitch = 440 * 2**((score['pitch'] - 69) / 12 + cents / 1200)
    phase = 2 * np.pi * np.cumsum(pitch) / sound.RATE
    note = .89 * np.sin(phase) + .19 * np.sin(2 * phase + .42) + .055 * np.sin(3 * phase - .4)
    breath = sound.band(rng, time, (1200, 3680)) * (.023 + .112 * np.exp(-14 * elapsed))
    flute = .16 * (note + breath) * fade * (.88 + .12 * np.sin(2.9 * elapsed)**2)
    pickup = shape(time, score['grille'] - .32, score['wire'] + .25)
    speaker = shape(time, score['speaker'] - .54, score['air'] + .23)
    plug = shape(time, score['plug'] - .045, score['plug'] + .17)
    current = (np.sin(phase) + .41 * np.sin(2 * phase) + .23 * np.sin(3 * phase)
               + .14 * np.sin(4 * phase + .38)) * (.74 + .26 * np.sin(19 * time)**2)
    signal = .095 * current * fade + .009 * sound.band(rng, time, (1680, 2910)) * fade
    membrane = np.tanh(5.1 * flute) * .205
    air = lowpass(membrane, 2950)
    blocked = .15 * lowpass(air, 440)
    mix = np.zeros((time.size, 2))
    hall = (1 - pickup) * (1 - plug)
    wire = pickup * (1 - speaker)
    room = speaker * (1 - plug)
    for channel, side in enumerate([-1, 1]):
        reverb = .23 * delay(flute, .069 + .018 * side) + .14 * delay(flute, .175 + .023 * side)
        bounce = .25 * delay(air, .063 + .013 * side) + .09 * delay(air, .146 - .028 * side)
        stereo = 1 + side * .20 * np.sin(time * 2.18) * wire
        mix[:, channel] = (flute + reverb) * hall + signal * wire * stereo + (air + bounce) * room + blocked * plug
    return mix


def decks(mix, rng, score, time):
    enclosure = shape(time, score['wire'], score['wire'] + .8) * (1 - shape(time, score['speaker'] - .75, score['air']))
    corridor = shape(time, score['air'] - .25, score['air'] + .75)
    plug = shape(time, score['plug'] - .17, score['plug'] + .18)
    air = sound.band(rng, time, (112, 420)) * (.003 + .003 * corridor)
    vibration = (.004 * sound.band(rng, time, (53, 151)) + .0045 * np.sin(2 * np.pi * 57.2 * time)) * enclosure
    sound.add(mix, air + vibration, (0, 1, -.09))
    for at, gain, pan in [(score['grille'], .025, -.2), (6.17, .013, .37), (8.55, .019, -.31), (10.52, .017, .23), (score['speaker'], .024, -.12)]:
        t = sound.clock(.46)
        grit = sound.band(rng, t, (220, 2350)) * (1 - np.exp(-870 * t)) * np.exp(-16 * t)
        sound.add(mix, grit, (at, gain, pan))
    for index, at in enumerate(np.arange(score['air'] + .54, score['duration'] - .28, .44)):
        t = sound.clock(.26)
        punch = sound.band(rng, t, (73, 580)) * (1 - np.exp(-410 * t)) * np.exp(-22 * t)
        gain = .018 + .019 * plug[round(at * sound.RATE)]
        sound.add(mix, punch, (at, gain, (-1)**index * .17))
    for at, span in [(14.73, .76), (16.20, .93), (17.18, .72)]:
        t = sound.clock(span)
        breath = sound.band(rng, t, (205, 1230)) * np.sin(np.pi * t / span)**2.1
        sound.add(mix, breath, (at, .029, .06))


def main(destination):
    score = json.loads(SCORE.read_text())
    time = sound.clock(score['duration'])
    rng = np.random.default_rng(131040)
    mix = flute_through_steel(time, rng, score)
    decks(mix, rng, score, time)
    mix *= (1 - shape(time, score['duration'] - .22, score['duration']))[:, None]
    pcm = np.round(mix * (.68 / max(.34, np.abs(mix).max())) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as output:
        output.setparams((2, 2, sound.RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(Path(sys.argv[1]))
