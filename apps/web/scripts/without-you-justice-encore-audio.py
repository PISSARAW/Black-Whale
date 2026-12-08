"""Carry the room tone through the shift from the performance to Fugetsu."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-justice-resolve-audio.py')
spec = importlib.util.spec_from_file_location('resolve_audio', script)
resolve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(resolve)
opening = resolve.opening
RATE = opening.RATE


def foley(mix):
    for at, span, gain, low, high, pan in [
        (.40, .39, .007, 235, 984, -.18), (4.37, .46, .010, 242, 1440, -.09),
        (8.45, .38, .010, 321, 1440, -.18), (12.54, .48, .013, 172, 890, -.04),
        (16.19, .35, .008, 266, 1080, -.14), (18.71, .59, .010, 386, 1470, -.18),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .71) ** 1.68
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceEncoreScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    resolve.office(mix)
    foley(mix)
    spoken = np.zeros_like(mix)
    resolve.hearing.concert.rehearsal.passage.voices(spoken, score, out)
    mix += .86 * spoken
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
