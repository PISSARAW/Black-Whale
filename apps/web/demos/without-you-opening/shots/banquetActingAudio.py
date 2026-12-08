"""Render distinct listening perspectives on the native banquet flute line."""

import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parents[2] / 'scripts'
SPEC = importlib.util.spec_from_file_location('two_kachos_audio', SCRIPTS / 'without-you-two-kachos-audio.py')
SOUND = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SOUND)

PERSPECTIVES = {
    'un-regard-en-prend-un-autre': (11.5, [0, 2.7, 3.55, 5.95, 6.6, 11.5],
                                   [.96, .94, .32, .28, .47, .39], [-.24, -.08, .18, .08, -.49, -.53]),
    'le-tour-qui-rend-la-sortie-possible': (12.0, [0, 3, 6.2, 8.1, 12],
                                          [.87, .58, .21, .36, .87], [-.09, .28, .43, -.55, -.09]),
    'l-evasion-entre-deux-epaules': (10.0, [0, 2.6, 5.2, 8.65, 10],
                                    [.45, .37, .42, .28, .20], [-.31, -.31, -.32, -.37, -.43]),
    'le-roi-ecoute-la-salle-se-vide': (10.5, [0, 2.8, 6.8, 10.5],
                                     [.48, .37, .34, .47], [.21, .23, .23, .19]),
}

TRACES = {
    'un-regard-en-prend-un-autre': [
        (2.98, .27, .038, 150, 990, -.30, 'cloth'), (6.24, .40, .051, 184, 1700, .39, 'cloth'),
        (7.21, .36, .024, 432, 1792, -.02, 'cloth'), (8.4, .19, .027, 120, 972, -.11, 'tick'),
        (8.89, .22, .019, 83, 769, -.05, 'tick'), (9.26, .18, .020, 119, 921, .23, 'tick'),
        (9.64, .19, .016, 103, 956, .41, 'tick'), (9.98, .25, .018, 113, 1029, .57, 'tick'),
        (10.62, .47, .031, 118, 1186, .66, 'tick'),
    ],
    'le-tour-qui-rend-la-sortie-possible': [
        (4.12, .61, .026, 535, 1840, -.51, 'cloth'), (5.45, .48, .020, 162, 1814, .28, 'cloth'),
        (7.14, .24, .036, 140, 531, -.37, 'tick'), (7.42, .35, .031, 152, 1299, -.28, 'cloth'),
        (7.86, .16, .020, 134, 1500, -.15, 'tick'), (8.22, .24, .025, 111, 706, .05, 'tick'),
        (8.56, .23, .022, 117, 810, .23, 'tick'), (9.02, .22, .021, 116, 960, .41, 'tick'),
    ],
    'l-evasion-entre-deux-epaules': [
        (.94, .48, .027, 440, 1790, -.33, 'cloth'), (3.68, .47, .025, 390, 1540, .08, 'cloth'),
        (4.36, .18, .015, 180, 790, -.09, 'tick'), (5.67, .24, .019, 128, 884, .22, 'tick'),
        (6.29, .5, .035, 480, 2060, .35, 'cloth'), (6.74, .20, .020, 120, 590, .46, 'tick'),
        (7.33, .24, .022, 92, 792, .51, 'tick'), (8.12, .55, .027, 343, 1790, -.37, 'cloth'),
    ],
    'le-roi-ecoute-la-salle-se-vide': [
        (2.71, .58, .105, 173, 1380, -.52, 'slide'),
        (3.38, .22, .035, 82, 666, -.42, 'tick'), (3.78, .2, .034, 107, 599, -.31, 'tick'),
        (4.16, .23, .027, 119, 501, -.24, 'tick'), (4.58, .27, .026, 95, 529, -.12, 'tick'),
        (4.98, .23, .019, 84, 448, -.08, 'tick'), (5.38, .37, .055, 103, 781, .03, 'tick'),
        (5.43, .56, .036, 1870, 5506, .32, 'tick'), (8.39, .41, .038, 934, 4910, .31, 'tick'),
    ],
}


def grain(rng, note):
    start, end, pitch, gain = note
    seconds = end - start
    t = SOUND.clock(seconds)
    amplitude = np.sin(np.clip(t / .15, 0, 1) * np.pi / 2)**2
    amplitude *= np.sin(np.clip((seconds - t) / .14, 0, 1) * np.pi / 2)**2
    vibrato = np.sin(2 * np.pi * 5.1 * t + start) * (1 - np.exp(-4.8 * t))
    cents = -13 * np.exp(-22 * t) + 9 * vibrato
    hz = 440 * 2**((pitch - 69) / 12 + cents / 1200)
    angle = 2 * np.pi * np.cumsum(hz) / SOUND.RATE
    tone = np.sin(angle) + .221 * np.sin(2 * angle + .42) + .061 * np.sin(3 * angle - .4)
    air = SOUND.band(rng, t, (940, 3750)) * (.026 + .073 * np.exp(-16 * t))
    return (tone + air) * amplitude * (.81 + .19 * np.sin(np.pi * t / seconds) + .045 * vibrato) * gain


def filtered(sample, band):
    low, high = band
    f = np.fft.rfftfreq(sample.size, 1 / SOUND.RATE)
    gain = (f**2 / (low**2 + f**2)) / (1 + (f / high)**4)
    return np.fft.irfft(np.fft.rfft(sample) * gain, n=sample.size)


def flute(mix, rng, shot):
    duration, marks, levels, pans = PERSPECTIVES[shot]
    t = SOUND.clock(duration)
    notes = json.loads((HERE.parent / 'concertOpeningScore.json').read_text())['phrase']
    direct = np.zeros_like(mix)
    hall = np.zeros_like(mix)
    loudspeaker = np.zeros_like(mix)
    for note in notes:
        if note[0] >= duration:
            break
        wavelet = grain(rng, note)
        at = note[0]
        SOUND.add(direct, wavelet, (at, .192, 0))
        speaker = np.tanh(1.78 * wavelet) * .48
        SOUND.add(loudspeaker, filtered(speaker, (298, 2340)), (at + .029, .124, -.48))
        delayed = filtered(wavelet, (170, 2800))
        for lag, gain, pan in [(.045, .056, .46), (.094, .041, -.55), (.153, .029, .71),
                               (.231, .018, -.74), (.35, .013, .56), (.5, .008, -.54)]:
            if at + lag < duration:
                SOUND.add(hall, delayed, (at + lag, gain, pan))
    close = np.interp(t, marks, levels)[:, None]
    pan = np.interp(t, marks, pans)
    tone = np.sqrt(np.stack([1 - pan, 1 + pan], axis=1))
    pa = np.interp(t, [0, 5.95, 6.72, 11.5], [0, 0, .72, .75]) if shot.startswith('un-regard') else np.zeros_like(t)
    mix += direct * close * tone * (1 - pa[:, None]) + loudspeaker * pa[:, None] + hall * (1.05 - .6 * close)


def foley(mix, rng, shot):
    t = SOUND.clock(len(mix) / SOUND.RATE)
    audience = .007 if shot.startswith('l-evasion') else .0035
    for pan in [-.62, .63]:
        murmur = SOUND.band(rng, t, (109, 592)) * (.66 + .34 * np.sin(t * 3.29 + 1.7 * pan)**2)
        SOUND.add(mix, murmur, (0, audience, pan))
    for at, span, gain, low, high, pan, style in TRACES[shot]:
        t = SOUND.clock(span)
        envelopes = {
            'tick': (1 - np.exp(-560 * t)) * np.exp(-25 * t),
            'cloth': np.sin(np.pi * t / span)**2,
            'slide': np.sin(np.pi * t / span)**1.7 * (.66 + .34 * np.sin(t * 98)**2),
        }
        noise = SOUND.band(rng, t, (low, high)) * envelopes[style]
        SOUND.add(mix, noise, (at, gain, pan))
        SOUND.add(mix, noise, (at + .075, gain * .14, -.46 * pan))


def render(shot, destination):
    rng = np.random.default_rng(53714 + list(PERSPECTIVES).index(shot))
    duration = PERSPECTIVES[shot][0]
    t = SOUND.clock(duration)
    mix = np.zeros((t.size, 2))
    flute(mix, rng, shot)
    foley(mix, rng, shot)
    mix *= np.interp(t, [0, .115, duration - .24, duration], [.22, 1, 1, 0])[:, None]
    pcm = np.round(mix * (.69 / max(.25, np.max(np.abs(mix)))) * 32767).astype('<i2')
    with wave.open(str(destination), 'wb') as file:
        file.setparams((2, 2, SOUND.RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(pcm.tobytes())


if __name__ == '__main__':
    render(sys.argv[1], Path(sys.argv[2]))
