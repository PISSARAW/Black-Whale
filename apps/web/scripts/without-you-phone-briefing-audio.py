"""Carry the Black Whale room tone across Melody’s incoming call."""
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
    ship_time = t + 329
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    distance = np.interp(t, [0, 1.68, 1.98, 20], [.71, .71, .625, .625])
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        ventilator = .002 * opening.band(t, 188, 712) * np.clip((2.04 - t) / .34, 0, 1)
        mix[:, channel] = (motor + cabin) * distance + ventilator
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def foley(mix):
    for at, span, gain in [(1.53, .29, .027), (1.94, .38, .035)]:
        t = opening.clock(span)
        envelope = (1 - np.exp(-160 * t)) * np.clip((span - t) / .05, 0, 1)
        carrier = .70 * np.sin(2 * np.pi * 1017 * t) + .30 * np.sin(2 * np.pi * 1330 * t)
        opening.add(mix, carrier * envelope * (.75 + .25 * np.cos(2 * np.pi * 24 * t)), (at, gain, -.16))
    for at, duration, gain, low, high, pan in [
        (2.35,.125,.019,275,2050,-.17), (2.61,.32,.006,290,1380,-.12),
        (17.46,.09,.011,489,2360,.14), (18.28,.36,.0058,396,1260,.10),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('phoneBriefingScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix, previous)
    foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
