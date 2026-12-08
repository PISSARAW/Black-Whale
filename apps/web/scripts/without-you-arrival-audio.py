"""Contact foley, perspective changes and Kacho's heartbeat."""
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


def air(mix, previous):
    t = opening.clock(20)
    ship = .47 * (.012 * np.sin(2 * np.pi * 45.3 * (t + 89)) + .0043 * np.sin(2 * np.pi * 71.8 * (t + 89)))
    inside = np.interp(t, [0, 1, 8.5, 11.7, 12.5, 20], [1, .92, .84, .46, 0, 0])
    quiet = .0042 * opening.band(t, 64, 195) + .0014 * opening.band(t, 200, 470)
    breath = .36 + .3 * (1 + np.sin(t * 5.4 + .2 * np.sin(t * 2.5)))
    for channel in range(2):
        mix[:, channel] = ship * (.74 - .32 * inside)
        mix[:, channel] += quiet * inside * breath * (.97 if channel else 1.07)
        mix[:, channel] += .00115 * opening.band(t, 90, 260)
    count = round(.020 * RATE)
    mix[:count] += np.linspace(1, 0, count)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    taps = [.24,.77,1.13,1.67,2.15,2.65,3.27,3.71,4.21,4.68,5.17,5.60,6.10,6.56,7.05,7.53,8.10,8.56,9.09,9.71,10.27]
    for index, at in enumerate(taps):
        t = opening.clock(.21)
        hit = opening.band(t, 82, 270) * .7 + opening.band(t, 410, 1140) * .3
        hit *= (1 - np.exp(-970 * t)) * np.exp(-t * (29 + index % 4 * 5))
        pan = [-.42, .27, .21, -.2][index % 4]
        gain = [.020, .016, .023, .015][index % 4] * (1 + .19 * np.sin(at * 2.7))
        opening.add(mix, hit, (at, gain, pan))
        opening.add(mix, hit, (at + .046, gain * .29, -pan))
        opening.add(mix, hit, (at + .094, gain * .09, pan))
    for at, span, gain in [(11.02,.22,.028),(11.21,.65,.017),(13.0,.48,.010),(14.15,.74,.016),(15.03,.51,.014),(16.44,.24,.005),(18.0,.48,.007)]:
        t = opening.clock(span)
        noise = opening.band(t, 255, 1400) + .3 * opening.band(t, 1800, 3620)
        opening.add(mix, noise * np.sin(np.pi * (t / span) ** .73) ** 2, (at,gain,-.10))


def pulse(mix):
    for at, level in [(17.64,.018),(18.42,.023),(19.09,.031),(19.72,.037)]:
        for shift, freq, factor in [(0, 66, 1), (.127, 89, .56)]:
            t = opening.clock(.22)
            hit = np.sin(t * np.pi * 2 * freq) * (1 - np.exp(-159 * t)) * np.exp(-t * 35)
            opening.add(mix, hit, (at + shift, level * factor, 0))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('arrivalScore.json').read_text())
    mix = np.zeros((20 * RATE, 2))
    air(mix, previous)
    foley(mix)
    pulse(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
