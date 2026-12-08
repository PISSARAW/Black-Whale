"""Match Melody's breath across the cut to the next day's conversation."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-justice-record-audio.py')
spec = importlib.util.spec_from_file_location('record_audio', script)
record = importlib.util.module_from_spec(spec)
spec.loader.exec_module(record)
opening = record.opening
RATE = opening.RATE


def rooms(mix):
    t = opening.clock(20)
    still_in_interview = np.interp(t, [0, 2.0, 2.31, 20], [1, 1, 0, 0])
    office = np.interp(t, [0, 1.96, 2.35, 20], [0, 0, 1, 1])
    clock = t + 40
    fan = .0032 * np.sin(2 * np.pi * 52.7 * clock) + .0018 * np.sin(2 * np.pi * 83.9 * clock)
    opening.add(mix, fan * still_in_interview, (0, 1, 0))
    for pan in [-.57, .58]:
        pressure = .0043 * opening.band(t, 116, 358) + .0021 * opening.band(t, 310, 870)
        corner = .0026 * opening.band(t, 106, 330) + .0009 * opening.band(t, 288, 860)
        opening.add(mix, pressure * still_in_interview + corner * office, (0, 1, pan))


def foley(mix):
    for at, span, gain, low, high, pan in [
        (0, .96, .010, 345, 1380, .13), (1.51, .77, .013, 325, 1480, .12),
        (2.58, .42, .020, 137, 460, .28), (2.72, .54, .016, 318, 2240, .29),
        (4.24, .36, .010, 230, 548, -.04), (10.46, .27, .009, 308, 1300, .23),
        (14.14, .53, .009, 385, 1560, -.16), (18.95, .66, .011, 363, 1780, -.13),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .69) ** 1.72
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceSecrecyScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    rooms(mix)
    foley(mix)
    spoken = np.zeros_like(mix)
    record.hearing.concert.rehearsal.passage.voices(spoken, score, out)
    mix += .87 * spoken
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
