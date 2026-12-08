"""Mix the end of the corridor conversation from Melody's point of hearing."""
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


def ambience(mix):
    t = opening.clock(len(mix) / RATE)
    ship_time = t + 429
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    tone = np.interp(t, [0, 13.84, 15.65, 20], [.73, .73, .28, .24])
    for channel in range(2):
        air = .0009 * opening.band(t, 102, 327) + .00061 * opening.band(t, 325, 745)
        mix[:, channel] = (motor + air) * tone


def departing(mix):
    t = opening.clock(.17)
    envelope = (1 - np.exp(-580 * t)) * (np.exp(-34 * t) + .17 * np.exp(-12 * t))
    for index, at in enumerate([13.52, 14.15, 14.78, 15.39, 15.99, 16.58, 17.16, 17.74, 18.34, 18.97, 19.67]):
        high = np.interp(at, [13.52, 20], [1710, 650])
        heel = .69 * opening.band(t, 82, 290) + .31 * opening.band(t, 341, high)
        level = .017 * np.exp(-.42 * (at - 13.52)) * (1 + .1 * np.cos(index * 2.14))
        opening.add(mix, heel * envelope, (at, level, .16))
        opening.add(mix, heel * envelope, (at + .043, .23 * level, -.13))


def heartbeat(mix):
    t = opening.clock(.25)
    for index, at in enumerate(13.94 + .98 * np.arange(7)):
        gain = .007 + .003 * min(index, 3)
        for gap, pitch, weight in [(0, 63, 1), (.142, 87, .53)]:
            beat = np.sin(t * np.pi * 2 * pitch) * (1 - np.exp(-140 * t)) * np.exp(-t * 32)
            opening.add(mix, beat, (at + gap, gain * weight, -.02))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('kaiserHeartbeatScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    ambience(mix)
    departing(mix)
    heartbeat(mix)
    passage.voices(mix, score, out)
    n = round(.024 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
