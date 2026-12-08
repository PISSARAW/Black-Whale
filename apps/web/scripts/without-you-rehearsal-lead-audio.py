"""Carry the Black Whale room tone from Room 1011 into Melody’s rehearsal."""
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
    ship_time = t + 369
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 10.3, 10.64, 12.14, 12.53, 16.70, 17.1, 20], [.69, .69, .55, .55, .69, .69, .61, .61])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * distance
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (.19,.45,.0045,198,718,.04),
        (3.76,.31,.005,341,1245,-.09),
        (4.12,.36,.0055,150,621,-.06),
        (7.56,.39,.0048,174,650,-.02),
        (12.31,.42,.0049,186,802,-.05),
        (17.25,.32,.013,430,2830,.12),
        (17.59,.34,.016,679,3420,.13),
        (18.79,.42,.006,373,1474,-.08),
        (19.31,.64,.015,137,1190,-.04),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('rehearsalLeadScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
