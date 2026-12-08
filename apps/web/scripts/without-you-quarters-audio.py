"""Sound bridge from the banquet into Fugetsu's quarters."""
import importlib.util
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-opening-audio.py')
spec = importlib.util.spec_from_file_location('opening_audio', script)
opening = importlib.util.module_from_spec(spec)
spec.loader.exec_module(opening)

RATE = opening.RATE


def ambience(mix, previous):
    t = opening.clock(20)
    phase = t + 49
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * phase) + .0043 * np.sin(2 * np.pi * 71.8 * phase))
    presence = np.interp(t, [0, 2.96, 3.035, 20], [.91, .85, 0, 0])
    for chan in range(2):
        murmur = opening.band(t, 192, 790) * .0041 + opening.band(t, 530, 1290) * .0023
        for i in range(4):
            voice = opening.band(t, 220 + 58 * i, 640 + 110 * i)
            murmur += voice * .003 * (.5 + .5 * np.sin(phase * (4 + i) + i * 1.6)) ** 3
        quiet = opening.band(t, 105, 260) * .0013 + opening.band(t, 335, 600) * .00065
        mix[:, chan] = motor * np.interp(t, [0, 3, 12, 16, 20], [1.37, 1.37, .99, .87, .83])
        mix[:, chan] += murmur * presence + quiet * (1 - presence)
    steps = round(.019 * RATE)
    mix[:steps] += np.linspace(1, 0, steps)[:, None] ** 2 * (previous[-1] - mix[0])


def details(mix):
    metal = opening.clock(.26)
    strike = (1 - np.exp(-metal * 1330)) * np.exp(-metal * 36)
    glass = (np.sin(metal * np.pi * 2 * 1743) + .23 * np.sin(metal * np.pi * 2 * 3121)) * strike
    opening.add(mix, glass, (.87, .018, .56))

    for at, duration, gain, pan, low in [
        (.40, .49, .0054, -.11, 215),
        (6.74, .38, .006, -.20, 300),
        (8.40, .46, .0062, -.13, 349),
        (10.10, .74, .0057, .08, 270),
        (12.28, .78, .0098, -.09, 175),
        (13.31, .30, .0048, -.11, 285),
        (14.08, .62, .007, -.12, 230),
        (14.42, .33, .0064, .13, 382),
    ]:
        t = opening.clock(duration)
        time = t / duration
        breath = (opening.band(t, low, low * 4) * .8 + opening.band(t, low * 4, low * 7) * .2)
        envelope = np.sin(np.pi * time) ** 1.55
        opening.add(mix, breath * envelope, (at, gain, pan))

    t = opening.clock(.11)
    click = (opening.band(t, 480, 3100) * .68 + opening.band(t, 2400, 6200) * .24)
    click *= (1 - np.exp(-1500 * t)) * (np.exp(-t * 113) + .09 * np.exp(-t * 40))
    opening.add(mix, click, (19.82, .048, -.14))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    mix = np.zeros((20 * RATE, 2))
    ambience(mix, previous)
    details(mix)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
