"""Save picture-synced Foley as a standalone stem and on top of the original voice track."""

from pathlib import Path
import runpy
import sys
import wave

import numpy as np

SOUND = runpy.run_path(Path(__file__).resolve().parents[3] / 'scripts/without-you-shot-audio.py')
RATE = SOUND['RATE']

CUES = {
    'le-salut-continue-dans-la-paume': [(1.70, .28, .031, 310, 1710, -.17, 12), (3.27, .34, .026, 274, 1690, .15, 10)],
    'laura-ne-prend-plus-la-poussiere': [(0.50, .25, .030, 83, 870, -.48, 16), (1.92, .30, .023, 374, 1730, .34, 11)],
    'la-piece-a-une-face-publique': [(2.41, .42, .027, 965, 4080, .19, 27), (4.29, .24, .026, 154, 1460, .09, 22),
                                     (7.43, .30, .029, 870, 3750, -.04, 23)],
    'les-deux-portes-ont-le-meme-cliquetis': [(4.67, .26, .020, 320, 1350, .18, 11)],
    'le-papier-change-de-chambre': [(6.42, .39, .023, 450, 3600, -.17, 12), (14.2, .34, .017, 430, 3070, .08, 10),
                                  (25.91, .43, .019, 315, 2970, -.29, 12), (28.80, .46, .020, 356, 2700, .19, 12),
                                  (31.82, .51, .020, 413, 3210, -.17, 14), (49.41, .43, .026, 197, 2370, .10, 9)],
    'la-distance-dun-doigt': [(24.51, .49, .014, 290, 1370, .18, 6), (27.29, .85, .013, 194, 690, -.17, 7)],
}


def identical_clicks(mix, rng):
    time = SOUND['clock'](.18)
    noise = SOUND['foley'](rng, .18, (520, 3670, 34))
    hit = noise * .74 + .44 * np.sin(time * 8696) * np.exp(-29 * time)
    for at in [7.15, 8.84]:
        SOUND['add'](mix, hit, (at, .070, .0))
    for lag, value, pan in [(.049, .016, .53), (.113, .010, -.43)]:
        SOUND['add'](mix, hit, (7.15 + lag, value, pan))
    for lag, value, pan in [(.103, .016, -.62), (.157, .014, .38), (.277, .007, -.44)]:
        SOUND['add'](mix, hit, (8.84 + lag, value, pan))


def main(name, folder):
    with wave.open(str(folder / 'master.wav'), 'rb') as stream:
        assert stream.getframerate() == RATE
        assert stream.getnchannels() == 2
        original = np.frombuffer(stream.readframes(stream.getnframes()), dtype='<i2').reshape(-1, 2) / 32768
    foley = np.zeros_like(original)
    rng = np.random.default_rng(238419 + list(CUES).index(name))
    for at, span, amount, low, high, pan, decay in CUES[name]:
        texture = SOUND['foley'](rng, span, (low, high, decay))
        SOUND['add'](foley, texture, (at, amount, pan))
    if name == 'les-deux-portes-ont-le-meme-cliquetis':
        identical_clicks(foley, rng)
    SOUND['write'](folder / 'foley.wav', foley)
    SOUND['write'](folder / 'mix.wav', original + foley)


if __name__ == '__main__':
    main(sys.argv[1], Path(sys.argv[2]))
