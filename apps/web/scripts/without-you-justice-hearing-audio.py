"""Carry the bedroom air into the dry Justice Bureau interview."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-concert-opening-audio.py')
spec = importlib.util.spec_from_file_location('concert_audio', script)
concert = importlib.util.module_from_spec(spec)
spec.loader.exec_module(concert)
opening = concert.opening
RATE = opening.RATE


def tone(mix):
    t = opening.clock(20)
    carry = np.interp(t, [0, .89, 1.12, 20], [1, 1, 0, 0])
    justice = 1 - carry
    bedroom = .0018 * opening.band(t, 123, 480) + .00085 * np.sin(2 * np.pi * 42.8 * (t + 20))
    air_system = .0032 * np.sin(2 * np.pi * 52.7 * t) + .0018 * np.sin(2 * np.pi * 83.9 * t)
    opening.add(mix, bedroom * carry + air_system * justice, (0, 1, 0))
    for pan in [-.57, .58]:
        pressure = .0043 * opening.band(t, 116, 358) + .0021 * opening.band(t, 310, 870)
        opening.add(mix, pressure * justice, (0, 1, pan))


def paper_and_breath(mix):
    marks = [
        (1.53, .24, .013, 122, 486, -.17), (2.7, .23, .010, 370, 1410, .14),
        (4.90, .65, .008, 336, 1440, .11), (7.90, .65, .033, 380, 3000, -.24),
        (8.19, .27, .017, 440, 3400, -.24), (9.37, .31, .009, 160, 590, -.16),
        (14.05, .57, .010, 310, 1130, .16), (16.86, .24, .009, 108, 573, -.15),
    ]
    for at, span, gain, low, high, pan in marks:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .62) ** 1.8
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceHearingScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    tone(mix)
    paper_and_breath(mix)
    concert.rehearsal.passage.voices(mix, score, out)
    n = round(.032 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
