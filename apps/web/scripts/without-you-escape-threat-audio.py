"""Cross from the sea into the lifeboat and carry the tunnel air past the cut."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-code-reveal-audio.py')
spec = importlib.util.spec_from_file_location('reveal_audio', script)
reveal = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reveal)
opening = reveal.opening
RATE = opening.RATE


def environment(mix):
    t = opening.clock(20)
    outside = np.interp(t, [0, 1.12, 2.48, 2.62, 20], [.67, .84, .75, .12, .075])
    motor_gain = np.interp(t, [0, 1.60, 2.50, 2.65, 8.65, 10.4, 20],
                           [.003, .012, .016, .026, .020, .024, .021])
    phase = 2 * np.pi * (58.4 * t + .090 * np.sin(1.7 * t))
    motor = .81 * np.sin(phase) + .27 * np.sin(phase * 2.01) + .18 * opening.band(t, 94, 203)
    opening.add(mix, motor_gain * motor, (0, 1, -.12))
    for pan in [-.59, .57]:
        wash = .035 * opening.band(t, 54, 335) + .023 * opening.band(t, 270, 2160)
        opening.add(mix, wash * outside, (0, 1, pan))
    tunnel = np.interp(t, [0, 17.43, 18.24, 18.79, 20], [0, 0, .16, .71, .95])
    opening.add(mix, opening.band(t, 153, 681) * tunnel, (0, .035, .23))


def foley(mix):
    for at, duration, gain, pan, low in [
        (2.76, .29, .022, -.38, 92), (5.91, .38, .008, -.04, 365),
        (8.82, .63, .012, .31, 111), (9.39, .75, .012, -.44, 191),
        (11.71, .77, .025, .38, 130), (13.27, .25, .012, .24, 349),
        (14.88, .48, .019, -.18, 267), (17.25, .22, .038, .27, 102),
        (18.39, .98, .022, .24, 160),
    ]:
        t = opening.clock(duration)
        contour = np.sin(np.pi * (t / duration) ** .62) ** 1.65
        opening.add(mix, opening.band(t, low, low * 5.1) * contour, (at, gain, pan))
    t = opening.clock(.15)
    latch = opening.band(t, 390, 3600) * (1 - np.exp(-1420 * t)) * np.exp(-68 * t)
    opening.add(mix, latch, (18.28, .048, .24))


def main():
    out, previous_dir = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_dir / 'mix.wav')
    past_flute, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('escapeThreatScore.json').read_text())
    flute = reveal.concert.performance(score['phrase'], with_vision=False)
    clock = opening.clock(len(flute) / RATE)
    strength = np.interp(clock, [0, 2.48, 2.70, 8.90, 11.8, 22], [.064, .083, .054, .045, 0, 0])
    flute *= strength[:, None]
    overlap = past_flute[len(previous):]
    flute[:len(overlap)] += overlap
    mix = flute[:score['duration'] * RATE].copy()
    environment(mix)
    foley(mix)
    reveal.concert.rehearsal.passage.voices(mix, score, out)
    n = round(.035 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', flute, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
