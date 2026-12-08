"""Bridge the piano ending into the introduction and Melody's first breath."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-sunday-banquet-audio.py')
spec = importlib.util.spec_from_file_location('banquet_audio', script)
banquet = importlib.util.module_from_spec(spec)
spec.loader.exec_module(banquet)
opening = banquet.opening
RATE = opening.RATE


def piano_tail(mix):
    score = json.loads(opening.SCORE.with_name('sundayBanquetScore.json').read_text())
    tail = np.zeros((23 * RATE, 2))
    banquet.piano(tail, score['piano'])
    mix[:3 * RATE] += tail[20 * RATE:]


def hall(mix):
    t = opening.clock(len(mix) / RATE)
    envelope = np.interp(t, [0, 1.2, 2.4, 6, 9.8, 11.5, 16.3, 20], [.31, .9, .64, .75, .57, .48, .23, .105])
    for side, pan in [(-.6, -.66), (.7, .66)]:
        murmur = .010 * opening.band(t, 115, 670) + .004 * opening.band(t, 480, 1440)
        murmur *= .78 + .22 * np.sin(t * 4.4 + side) ** 2
        opening.add(mix, envelope * murmur, (0, .86, pan))


def applause(mix):
    rng = np.random.default_rng(20772)
    snap = opening.clock(.13)
    for start, stop, quantity, level in [(0.13, 2.7, 252, .027), (4.28, 11.35, 442, .023)]:
        for at in rng.uniform(start, stop, quantity):
            pulse = .64 * opening.band(snap, 645, 2440) + .36 * opening.band(snap, 1860, 6700)
            pulse *= (1 - np.exp(-710 * snap)) * np.exp(-61 * snap)
            gain = rng.uniform(.16, 1) * level * np.interp(at, [start, start + .59, stop - .7, stop], [.08, 1, .48, .04])
            pan = rng.uniform(-.82, .82)
            opening.add(mix, pulse, (at, gain, pan))
            opening.add(mix, pulse, (at + .048, .21 * gain, -.42 * pan))


def movements(mix):
    for at, gain, pan in [(3.91, .008, -.16), (4.68, .007, -.12), (5.39, .006, -.07), (9.2, .005, .03), (12.41, .004, -.15), (13.36, .0048, .12), (17.52, .004, -.05)]:
        t = opening.clock(.23)
        texture = opening.band(t, 137, 965) * np.sin(np.pi * t / .23) ** 2
        opening.add(mix, texture, (at, gain, pan))
    t = opening.clock(.72)
    inhale = opening.band(t, 159, 1250) * np.sin(np.pi * t / .72) ** 1.8
    opening.add(mix, inhale, (19.23, .014, -.03))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('concertIntroScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    piano_tail(mix)
    hall(mix)
    applause(mix)
    movements(mix)
    banquet.passage.voices(mix, score, out)
    n = round(.024 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
