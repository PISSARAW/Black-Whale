"""Carry the Justice Bureau room tone through the start of the recorded interview."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-justice-hearing-audio.py')
spec = importlib.util.spec_from_file_location('hearing_audio', script)
hearing = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hearing)
opening = hearing.opening
RATE = opening.RATE


def ventilation(mix):
    t = opening.clock(20)
    clock = t + 20
    air_system = .0032 * np.sin(2 * np.pi * 52.7 * clock) + .0018 * np.sin(2 * np.pi * 83.9 * clock)
    opening.add(mix, air_system, (0, 1, 0))
    for pan in [-.57, .58]:
        pressure = .0043 * opening.band(t, 116, 358) + .0021 * opening.band(t, 310, 870)
        opening.add(mix, pressure, (0, 1, pan))


def gestures(mix):
    for at, span, gain, low, high, pan in [
        (.91, .46, .010, 249, 986, .13), (5.57, .42, .024, 410, 2590, -.18),
        (9.46, .73, .014, 312, 1380, .18), (11.90, .36, .012, 280, 1710, -.26),
        (12.54, 1.13, .046, 215, 1650, -.24), (14.14, .24, .009, 291, 1200, -.15),
        (19.14, .72, .015, 360, 1540, .17),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .73) ** 1.58
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))
    t = opening.clock(.104)
    click = opening.band(t, 620, 4400) * (1 - np.exp(-1090 * t)) * np.exp(-64 * t)
    opening.add(mix, click, (14.53, .074, -.17))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceRecordScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    ventilation(mix)
    gestures(mix)
    hearing.concert.rehearsal.passage.voices(mix, score, out)
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
