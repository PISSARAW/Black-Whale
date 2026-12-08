"""Carry the Black Whale room tone into Kacho and Seiko’s conversation."""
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
    ship_time = t + 229
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, .45, 20], [.70, .625, .625])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * distance
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (.21, .31, .0047, 172, 630, -.10),
        (3.77, .34, .0064, 360, 1710, -.18),
        (5.29, .30, .0048, 420, 1340, -.16),
        (11.96, .72, .0103, 323, 1850, .15),
        (12.33, .17, .0079, 82, 380, .13),
        (17.43, .62, .009, 137, 750, .14),
        (19.11, .49, .0058, 165, 598, .04),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('proposalScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
