"""Room tone, foley and Fugetsu's English thought for the first Magical Worm passage."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-passage-audio.py')
spec = importlib.util.spec_from_file_location('passage_audio', script)
passage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(passage)
opening = passage.opening
RATE = opening.RATE


def ambience(mix, previous):
    t = opening.clock(20)
    time = t + 69
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * time) + .0043 * np.sin(2 * np.pi * 71.8 * time))
    blend = np.interp(t, [0, 15, 17, 20], [.83, .83, .69, .41])
    for channel in range(2):
        quiet = opening.band(t, 105, 260) * .0013 + opening.band(t, 335, 600) * .00065
        mix[:, channel] = motor * blend + quiet
    count = round(.017 * RATE)
    mix[:count] += np.linspace(1, 0, count)[:, None] ** 2 * (previous[-1] - mix[0])
    build = np.interp(t, [0, 5.2, 6.8, 10, 14.8, 16.5, 20], [0, 0, .72, .61, .52, .92, 1])
    pulse = (.51 + .34 * np.sin(2 * np.pi * (.82 * t + .025 * np.sin(t * 1.6)))) ** 2
    tunnel = opening.band(t, 71, 165) * .010 + opening.band(t, 180, 380) * .0035
    tunnel += .0024 * np.sin(2 * np.pi * 104.7 * t + .22 * np.sin(t * 8.8))
    opening.add(mix, tunnel * build * pulse, (0, .81, -.36))
    opening.add(mix, tunnel * build * pulse, (.041, .25, .22))


def foley(mix):
    for at, duration, gain, pan, low in [
        (1.06, .34, .006, -.12, 250), (2.88, .55, .010, .14, 345),
        (3.34, .63, .015, -.04, 230), (4.38, .38, .013, .06, 390),
        (5.12, .54, .013, -.20, 270), (6.01, .18, .017, -.17, 92),
        (6.53, .18, .015, .12, 95), (8.71, .19, .009, -.18, 110),
        (9.37, .21, .009, -.23, 88), (13.95, .42, .009, .13, 300),
        (17.78, .34, .008, -.20, 360), (18.22, .18, .024, -.20, 89),
        (18.81, .24, .017, .20, 112), (19.06, .47, .014, -.10, 220),
        (19.51, .20, .016, .21, 106),
    ]:
        t = opening.clock(duration)
        envelope = np.sin(np.pi * (t / duration) ** .50) ** 1.72
        f = opening.band(t, low, low * 3.2) + .27 * opening.band(t, low * 3.5, low * 6)
        opening.add(mix, f * envelope, (at, gain, pan))
        if at > 17:
            opening.add(mix, f * envelope, (at + .043, gain * .24, -pan))
    t = opening.clock(.15)
    latch = opening.band(t, 390, 3600) * (1 - np.exp(-1420 * t)) * np.exp(-68 * t)
    opening.add(mix, latch, (15.47, .039, -.31))
    t = opening.clock(1.21)
    phase = np.cumsum(162 + 117 * np.sin(t * 2.1) + 18 * np.sin(t * 43)) * (2 * np.pi / RATE)
    hinge = (.53 * np.sin(phase) + .23 * np.sin(phase * 3.12) + .13 * opening.band(t, 122, 800))
    hinge *= np.sin(np.pi * (t / 1.21) ** .61) ** 1.4
    opening.add(mix, hinge, (15.75, .027, -.28))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('wormScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    ambience(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
