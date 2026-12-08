"""Join the Justice Bureau, the twins' room, and Fugetsu's corridor encounter."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-justice-confession-audio.py')
spec = importlib.util.spec_from_file_location('confession_audio', script)
confession = importlib.util.module_from_spec(spec)
spec.loader.exec_module(confession)
opening = confession.opening
RATE = opening.RATE


def soundscape(mix):
    t = opening.clock(len(mix) / RATE)
    corridor = np.interp(t, [0, 19.7, 20.5, 37.7, 38.5, 127, 129, 137.6, 139, 146.4, 150], [0, 0, 1, 1, 0, 0, 1, 1, .22, .22, 1])
    room = np.interp(t, [0, 37.7, 38.5, 110.7, 111.35, 152], [0, 0, 1, 1, 0, 0])
    bureau = np.interp(t, [0, 19.7, 20.5, 110.7, 111.35, 127, 129, 152], [1, 1, 0, 0, 1, 1, 0, 0])
    for pan in [-.57, .58]:
        air = .0026 * opening.band(t, 106, 330) + .0009 * opening.band(t, 288, 860)
        ship = .0024 * opening.band(t, 72, 225) + .0018 * opening.band(t, 230, 990)
        quiet = .0016 * opening.band(t, 100, 400)
        opening.add(mix, bureau * air + corridor * ship + room * quiet, (0, 1, pan))

    step = opening.clock(.23)
    for at, gain, pan in [
        (19.87, .016, .15), (20.15, .012, .10), (22.73, .014, .21), (23.35, .019, .28),
        (40.16, .018, -.22), (40.86, .016, -.13), (41.58, .017, -.06), (44.21, .017, .04),
        (53.93, .018, .09), (54.31, .012, .12), (103.68, .011, .08), (104.76, .010, .12),
    ]:
        hit = opening.band(step, 80, 770) * np.sin(np.pi * step / .23) ** 2 * np.exp(-8 * step)
        opening.add(mix, hit, (at, gain, pan))
    for n, at in enumerate(np.arange(128.10, 151.25, .66)):
        hit = opening.band(step, 88, 1030) * np.sin(np.pi * step / .23) ** 2 * np.exp(-11 * step)
        level = .010 + .004 * np.cos(n * 1.8)
        level *= np.interp(at, [128.1, 134, 138, 140, 146.5, 150.5], [.4, 1, 1, .19, .2, .8])
        opening.add(mix, hit, (at, level, -.27 + .2 * np.sin(n * 1.75)))
    confession.heartbeat(mix, [137.83, 138.52, 139.41, 139.96, 141.04, 141.67, 142.31, 143.48,
                               144.04, 144.86, 145.52, 146.24, 147.1],
                         lambda at: np.interp(at, [137.83, 139.4, 145.52, 147.1], [.015, .035, .029, .009]))


def main():
    out, previous_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_path)
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('justiceEndingScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    soundscape(mix)
    spoken = np.zeros_like(mix)
    confession.resolve.hearing.concert.rehearsal.passage.voices(spoken, score, out)
    mix += .86 * spoken
    seam = round(.032 * RATE)
    mix[:seam] += np.linspace(1, 0, seam)[:, None] ** 2 * (previous[-1] - mix[0])
    tail = round(.22 * RATE)
    mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
