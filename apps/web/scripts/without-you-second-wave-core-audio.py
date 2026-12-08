"""Render the six Tour inserts and keep independent Foley for the master."""

import json
from pathlib import Path
import runpy
import subprocess
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
SCORES = HERE.parent / 'demos/without-you-opening'
SOUND = runpy.run_path(str(HERE / 'without-you-shot-audio.py'))
RATE, clock, band, add, fade, foley, lowpass, reverb, write = (SOUND[key] for key in (
    'RATE', 'clock', 'band', 'add', 'fade', 'foley', 'lowpass', 'reverb', 'write',
))


def cloth(rng, duration, passband):
    t = clock(duration)
    return band(rng, t, passband) * np.sin(np.pi * (t / duration)**.68)**2.15


def smile(mix, rng, time):
    public = fade(time, 3.31, 5.82)
    air = band(rng, time, (110, 470)) * (.0017 + .0055 * public)
    add(mix, air, (0, 1, .24))
    for event in [(1.95, .018, -.18), (3.52, .023, -.11), (4.05, .022, .12), (6.86, .012, .21)]:
        add(mix, cloth(rng, .56, (325, 1740)), event)
    for at, pan in [(6.98, .14), (7.49, -.13), (7.99, .25)]:
        reverb(mix, foley(rng, .31, (75, 740, 19)), (at, .012, pan))


def study(mix, rng, time):
    for at, level in [(.29, .031), (.58, .027), (1.02, .011)]:
        add(mix, cloth(rng, .43, (540, 4850)), (at, level, -.19))
    for at in [1.48, 1.63, 1.82, 2.10, 2.23, 2.46, 10.14, 10.42, 10.57, 10.97, 11.10,
               11.25, 11.63, 12.16, 12.29, 12.63, 12.77, 13.11, 13.26, 13.42, 14.05, 14.53]:
        add(mix, foley(rng, .12, (920, 3710, 58)), (at, .0155, .18))
    add(mix, .0026 * band(rng, time, (113, 515)), (0, 1, -.14))


def kitchen(mix, rng, time):
    opens = fade(time, .52, 1.87)
    shuts = .6 * fade(time, 5.43, 8.53)
    bed = band(rng, time, (134, 432)) * (.0015 + .0064 * opens * (1 - shuts))
    add(mix, bed, (0, 1, -.12))
    for at, freq, pan in [(.64, 340, -.21), (2.24, 684, .17), (5.78, 293, -.23), (8.19, 181, -.27)]:
        reverb(mix, foley(rng, .38, (freq*.46, freq*3.2, 14.2)), (at, .021, pan))
    for at, span, pan in [(3.37, .58, .16), (4.82, .72, .08), (9.38, .81, -.15), (10.52, .56, .19)]:
        add(mix, cloth(rng, span, (495, 3850)), (at, .032, pan))


def bed(mix, rng, time):
    pressure = fade(time, 1.6, 2.64) * (1 - fade(time, 5.6, 6.4))
    add(mix, band(rng, time, (46, 169)) * pressure, (0, .0093, -.05))
    for at, pitch, pan in [(2.8, 176, -.35), (3.61, 139, -.13), (4.51, 174, .19), (5.17, 164, .28)]:
        t = clock(.57)
        phase = 2 * np.pi * (pitch * t - 48 * t * t)
        tremor = (np.sin(phase) + .28 * np.sin(2.12 * phase)) * (1 - np.exp(-89*t)) * np.exp(-9.1*t)
        add(mix, tremor, (at, .038, pan))
        add(mix, cloth(rng, .47, (235, 1110)), (at + .12, .0218, pan * .83))


def pont(mix, rng, time):
    inside = fade(time, 1.67, 2.64) * (1 - fade(time, 5.93, 6.74))
    for at, cutoff, pan in [(1.88, 102, -.36), (2.8, 151, .3), (4.11, 188, -.19)]:
        burst = cloth(rng, 1.03, (47, cutoff))
        add(mix, burst, (at, .025, pan))
    shaft = .007 * band(rng, time, (37, 112)) + .0039 * band(rng, time, (139, 527))
    add(mix, shaft * inside, (0, 1, -.1))
    reverb(mix, foley(rng, .31, (86, 1840, 25)), (8.31, .035, -.11))


def heart(mix, rng, time):
    for index, at in enumerate(9.44 + .98 * np.arange(6)):
        t = clock(.25)
        for gap, pitch, amount in [(0, 63, 1), (.142, 87, .53)]:
            pulse = np.sin(2*np.pi*pitch*t) * (1 - np.exp(-140*t)) * np.exp(-32*t)
            add(mix, pulse, (at + gap, amount * (.030 + min(index, 3)*.008), -.028))
    for at, gain in [(8.96, .014), (10.3, .011), (12.12, .007)]:
        reverb(mix, foley(rng, .25, (99, 1060, 26)), (at, gain, .24))
    add(mix, .0017 * band(rng, time, (79, 410)), (0, 1, .06))


def original_excerpt(master, cue):
    raw = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-ss', f"{cue['v7']:.9f}", '-i', str(master),
        '-map', '0:a:0', '-t', str(cue['duration']), '-ac', '2', '-ar', str(RATE),
        '-c:a', 'pcm_s16le', '-f', 's16le', '-',
    ])
    samples = np.frombuffer(raw, dtype='<i2').reshape(-1,2).astype(float) / 32768
    length = round(cue['duration'] * RATE)
    return np.pad(samples, ((0, max(0, length-len(samples))), (0, 0)))[:length]


def main(take, master, work):
    score = json.loads((SCORES / 'shots/secondWaveCoreScore.json').read_text())[take]
    time = clock(score['duration'])
    fx = np.zeros((len(time), 2))
    foley_by_take = {
        'le-sourire-a-deux-destinataires': smile, 'elle-lit-dune-main-parle-de-lautre': study,
        'la-cuisine-entend-la-decision': kitchen, 'le-lit-ne-rend-pas-de-visage': bed,
        'le-pont-manquant': pont, 'le-coeur-tient-la-mesure': heart,
    }
    foley_by_take[take](fx, np.random.default_rng(57202), time)
    edge = fade(time, 0, .13) * (1-fade(time, score['duration']-.24, score['duration']))
    fx *= edge[:,None]
    write(work / 'foley.wav', fx)
    base = original_excerpt(master, score)
    write(work / 'mix.wav', (base*.94+fx)*edge[:,None])


if __name__ == '__main__':
    main(sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]))
