"""Leave the exchange of looks audible only through Room 1010's ambience."""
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
        (3.14, .61, .024, 390, 2730, -.09),
        (11.83, .36, .010, 170, 760, .14),
        (15.25, .47, .009, 224, 1360, .21),
        (16.63, .58, .013, 229, 1450, -.18),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .69) ** 1.65
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceInvitationsScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    resolve.office(mix)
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
