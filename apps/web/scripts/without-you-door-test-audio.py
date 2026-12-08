"""Room-tone bridge and inner voice for Fugetsu's failed second attempt."""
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
    ship_time = t + 149
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 2.38, 2.67, 11.62, 15.90, 20], [.52, .51, 1.02, .84, .76, .76])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = motor * distance + cabin * distance
    n = round(.023 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, pan in [
        (.84,.45,.0041,190,-.09), (4.27,.52,.007,292,.14),
        (6.56,.32,.0078,330,-.16), (11.47,.35,.0047,246,.05),
        (13.85,.65,.0046,218,-.12), (17.10,.73,.0076,179,-.06),
        (17.81,.34,.0048,336,.08),
    ]:
        t = opening.clock(duration)
        breath = opening.band(t, low, low * 3.2) + .20 * opening.band(t, low * 3.2, low * 6)
        opening.add(mix, breath * np.sin(np.pi * (t / duration) ** .68) ** 2, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('doorTestScore.json').read_text())
    mix = np.zeros((20 * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
