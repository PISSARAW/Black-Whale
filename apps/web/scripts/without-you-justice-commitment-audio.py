"""Keep the office acoustics and briefly return to Melody's listening perspective."""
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


def listening(mix):
    t = opening.clock(.25)
    for at, gain in [(8.02, .008), (9.00, .013), (9.98, .014), (10.96, .009), (11.94, .003)]:
        for gap, pitch, weight in [(0, 63, 1), (.142, 87, .53)]:
            beat = np.sin(t * 2 * np.pi * pitch) * (1 - np.exp(-140 * t)) * np.exp(-32 * t)
            opening.add(mix, beat, (at + gap, gain * weight, -.02))


def foley(mix):
    for at, span, gain, low, high, pan in [
        (0, .28, .016, 223, 1720, -.08), (2.86, .29, .009, 123, 743, .20),
        (7.38, .41, .010, 168, 1170, .29), (10.19, .48, .013, 226, 1450, -.20),
        (11.24, .45, .011, 156, 874, -.11), (16.62, .68, .013, 331, 1809, -.17),
        (18.78, .56, .006, 291, 1070, -.13),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .68) ** 1.70
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceCommitmentScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    resolve.office(mix)
    listening(mix)
    foley(mix)
    speech = np.zeros_like(mix)
    resolve.hearing.concert.rehearsal.passage.voices(speech, score, out)
    mix += .88 * speech
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
