"""Carry the Black Whale room tone through the Tier 3 interview."""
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
    ship_time = t + 309
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = .71
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        ventilator = .002 * opening.band(t, 188, 712)
        mix[:, channel] = (motor + cabin) * distance + ventilator
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (.51,.19,.009,74,308,-.32), (.88,.71,.019,67,450,-.33),
        (1.31,.44,.011,180,1070,-.29), (2.34,.25,.015,91,730,-.26),
        (2.60,.46,.005,370,1390,-.18), (7.94,.46,.006,153,720,.12),
        (10.54,.36,.005,165,730,-.15), (17.22,.92,.006,140,735,.11),
        (19.14,.45,.004,224,920,-.19),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('interviewScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
