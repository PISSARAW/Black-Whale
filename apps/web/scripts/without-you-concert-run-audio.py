"""Continue the flute recording through the landing and the first stair treads."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

script = Path(__file__).with_name('without-you-concert-opening-audio.py')
spec = importlib.util.spec_from_file_location('concert_audio', script)
concert = importlib.util.module_from_spec(spec)
spec.loader.exec_module(concert)
opening = concert.opening
RATE = opening.RATE


def perspectives(stem):
    t = opening.clock(len(stem) / RATE)
    clear = np.interp(t, [0, 7.92, 8.08, 11.17, 11.4, 20], [0, 0, 1, 1, 0, 0])
    occluded = sosfilt(butter(2, [160, 1190], btype='bandpass', fs=RATE, output='sos'), stem, axis=0)
    indirect = .32 * stem + .2584 * occluded
    return indirect * (1 - clear[:, None]) + stem * clear[:, None]


def air(mix):
    t = opening.clock(len(mix) / RATE)
    drift = np.interp(t, [0, 3.25, 8, 11.25, 16.25, 20], [.42, .38, .20, .31, .46, .46])
    for pan in [-.64, .64]:
        motor = opening.band(t, 87, 315)
        air = opening.band(t, 289, 760)
        opening.add(mix, drift * (.007 * motor + .0032 * air), (0, 1, pan))


def footsteps(mix):
    t = opening.clock(.191)
    for runner, pan in enumerate([.27, -.24, .07]):
        starts = np.concatenate((
            np.arange(.15 + .134 * runner, 7.89, .47 + .016 * runner),
            np.arange(11.38 + .12 * runner, 19.98, .429 + .009 * runner),
        ))
        for index, at in enumerate(starts):
            floor = 1390 if at < .83 else 2240
            heel = .68 * opening.band(t, 95, 310) + .32 * opening.band(t, 356, floor)
            heel *= (1 - np.exp(-605 * t)) * np.exp(-30 * t)
            gain = (.018 + .0033 * np.sin(index * 2.512 + runner)) * (1.19 if at > 17.2 else 1)
            opening.add(mix, heel, (at, gain, pan))
            if at + .057 < 20:
                echo = .34 if 11.25 < at < 16.25 else .19
                opening.add(mix, heel, (at + .057, echo * gain, -.7 * pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous_dir = Path(sys.argv[2])
    previous, rate = sf.read(previous_dir / 'mix.wav')
    tail, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('concertRunScore.json').read_text())
    stem = perspectives(concert.performance(score['phrase'], with_vision=False))
    overlap = tail[len(previous):]
    stem[:len(overlap)] += overlap
    mix = stem[:score['duration'] * RATE].copy()
    air(mix)
    footsteps(mix)
    concert.rehearsal.passage.voices(mix, score, out)
    n = round(.024 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', stem, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
