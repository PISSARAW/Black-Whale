"""Bring Fugetsu's second door experiment in over the Black Whale's engines."""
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


def room(mix, previous):
    t = opening.clock(20)
    ship_time = t + 209
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, .50, 20], [.70, .71, .70])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        ventilation = .0021 * opening.band(t, 245, 860) * np.clip(1 - t / .44, 0, 1)
        mix[:, channel] = (motor + cabin) * distance + ventilation
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (0, .26, .006, 565, 2450, .09),
        (1.01, .61, .0051, 180, 660, -.09),
        (9.97, .74, .007, 365, 1640, .19),
        (11.66, .13, .011, 235, 1600, .24),
        (11.71, .38, .0092, 512, 2300, .23),
        (13.76, .91, .007, 167, 745, -.02),
        (15.83, .46, .006, 315, 1300, .22),
        (19.31, .49, .0047, 153, 690, -.08),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('exitTestScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
