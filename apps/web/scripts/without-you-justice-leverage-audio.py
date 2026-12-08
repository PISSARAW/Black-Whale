"""Keep the Day 10 office bed beneath the changing tone of the conversation."""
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
        (2.83, .39, .007, 180, 734, -.10), (7.52, .59, .011, 296, 1440, -.21),
        (11.41, .48, .009, 351, 1320, .20), (12.40, .47, .017, 219, 1550, -.11),
        (16.51, .32, .009, 320, 1540, -.20), (18.59, .68, .008, 328, 1440, -.15),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .71) ** 1.68
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceLeverageScore.json').read_text())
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
