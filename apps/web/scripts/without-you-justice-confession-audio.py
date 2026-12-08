"""Mix the confession and Kaiser's heartbeat as Melody hears it."""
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


def heartbeat(mix, times, level):
    t = opening.clock(.25)
    for at in times:
        for gap, pitch, weight in [(0, 63, 1), (.142, 87, .53)]:
            beat = np.sin(t * np.pi * 2 * pitch) * (1 - np.exp(-140 * t)) * np.exp(-32 * t)
            opening.add(mix, beat, (at + gap, level(at) * weight, -.02))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceConfessionScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    resolve.office(mix)
    heartbeat(mix, 15.62 + .98 * np.arange(5), lambda _: .026)
    spoken = np.zeros_like(mix)
    resolve.hearing.concert.rehearsal.passage.voices(spoken, score, out)
    mix += .86 * spoken
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
