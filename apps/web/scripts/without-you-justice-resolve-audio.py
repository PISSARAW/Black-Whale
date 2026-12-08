"""Continue the room tone through Melody's guilt and Kacho's reply."""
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


def office(mix):
    t = opening.clock(20)
    for pan in [-.57, .58]:
        air = .0026 * opening.band(t, 106, 330) + .0009 * opening.band(t, 288, 860)
        opening.add(mix, air, (0, 1, pan))


def foley(mix):
    for at, span, gain, low, high, pan in [
        (.11, .78, .007, 328, 1430, -.17), (3.55, .38, .014, 147, 966, -.19),
        (5.91, .91, .020, 330, 1470, -.18), (7.38, .44, .012, 218, 1310, .19),
        (11.97, .44, .018, 127, 740, .23), (12.16, .27, .012, 280, 2290, .26),
        (16.32, .65, .007, 333, 1412, -.12), (18.43, .51, .024, 229, 1720, -.04),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * (t / span) ** .70) ** 1.69
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceResolveScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    office(mix)
    foley(mix)
    spoken = np.zeros_like(mix)
    hearing.concert.rehearsal.passage.voices(spoken, score, out)
    mix += .87 * spoken
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
