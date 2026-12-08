"""Mix the banquet's optical takes from the concert score and close Foley."""

from pathlib import Path
import runpy
import sys

import numpy as np


base = runpy.run_path(str(Path(__file__).with_name('without-you-shot-audio.py')))
band, clock, fade, foley, lowpass, melody, reverb, write = (
    base[name] for name in ('band', 'clock', 'fade', 'foley', 'lowpass', 'melody', 'reverb', 'write')
)

SHOTS = {
    'deux-choses-a-voir-a-la-fois': {
        'duration': 9.5, 'perspective': (1050, -.16, .086),
        'steps': [(5.38, .016, .43), (5.86, .012, .30), (6.27, .014, .35), (6.75, .011, .39), (7.18, .008, .34)],
        'latch': (2.42, .021, .54), 'cloth': (3.42, .66, .017, -.53),
    },
    'un-regard-change-de-cible': {
        'duration': 10.5, 'perspective': (2840, -.36, .114),
        'steps': [(4.93, .01, .42), (5.39, .007, .44), (6.61, .010, .40), (7.02, .008, .42), (7.56, .007, .46)],
        'cloth': (5.42, .45, .009, .29),
    },
    'la-vitre-trahit-le-couloir': {
        'duration': 10.5, 'perspective': (1075, .27, .081),
        'steps': [(3.74, .015, -.42), (4.22, .013, -.36), (5.01, .020, -.32), (5.58, .015, -.19), (6.94, .013, -.18), (7.47, .011, -.13)],
        'latch': (2.76, .053, -.56), 'cloth': (5.43, .7, .014, -.38),
    },
    'trois-encadrements-une-sortie': {
        'duration': 11.5, 'perspective': (1370, .36, .097),
        'steps': [(4.09, .019, -.31), (4.61, .014, -.37), (5.47, .013, -.42), (6.06, .018, -.52), (6.58, .012, -.43), (7.08, .014, -.42), (8.39, .012, -.49), (9.17, .009, -.49)],
        'latch': (2.62, .029, -.44), 'cloth': (5.26, .72, .009, -.37),
    },
}


def crowd(mix, rng, time):
    engine = .0015 * np.sin(2 * np.pi * 45.3 * time) + .00062 * np.sin(2 * np.pi * 71.8 * time)
    for channel in range(2):
        murmur = band(rng, time, (145, 870)) * (.7 + .3 * np.sin(time * 2.43 + channel * 2.1)**2)
        plates = band(rng, time, (715, 1870)) * (.45 + .55 * np.sin(time * 4 - channel)**4)
        mix[:, channel] += engine + .0039 * murmur + .0012 * plates


def floor(mix, rng, cues):
    for index, cue in enumerate(cues['steps']):
        sole = foley(rng, .28, (80 + 8 * (index % 3), 450, 24))
        heel = foley(rng, .28, (570, 2450, 54))
        reverb(mix, sole + .27 * heel, cue)


def wood(mix, rng, cue):
    time = clock(.53)
    rasp = band(rng, time, (225, 2010)) * np.sin(np.pi * time / .53)**3.2
    note = np.sin(2 * np.pi * (863 * time - 13 * time**2)) * np.exp(-22 * time)
    strike = foley(rng, .53, (471, 2950, 48))
    reverb(mix, .53 * strike + .29 * note + .36 * rasp, cue)


def cloth(mix, rng, cue):
    at, length, gain, pan = cue
    time = clock(length)
    swish = band(rng, time, (340, 2100)) * np.sin(np.pi * time / length)**2.8
    reverb(mix, swish, (at, gain, pan))


def main(slug, destination):
    cues = SHOTS[slug]
    duration = cues['duration']
    cutoff, pan, gain = cues['perspective']
    rng = np.random.default_rng(sum(ord(letter) for letter in slug) * 19)
    time = clock(duration)
    music = melody(rng, duration, {'offset': 8.7, 'speed': .88, 'gain': gain, 'pan': pan})
    mix = .28 * music + .72 * lowpass(music, cutoff)
    crowd(mix, rng, time)
    floor(mix, rng, cues)
    if 'latch' in cues:
        wood(mix, rng, cues['latch'])
    cloth(mix, rng, cues['cloth'])
    mix *= (fade(time, 0, .26) * (1 - fade(time, duration - .59, duration)))[:, None]
    write(destination, mix)


if __name__ == '__main__':
    main(*sys.argv[1:])
