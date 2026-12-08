"""Carry the concert through the stair landing and into the launch bay."""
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


def speakers(direct):
    t = opening.clock(len(direct) / RATE)
    air_path = np.interp(t, [0, 6.4, 7.25, 10.6, 20], [.32, .32, .36, .38, .38])
    band = butter(2, [160, 1190], btype='bandpass', fs=RATE, output='sos')
    shadow = sosfilt(band, direct, axis=0)
    return air_path[:, None] * direct + .2584 * shadow


def machinery(mix):
    t = opening.clock(len(mix) / RATE)
    crosses = np.interp(t, [0, 4.69, 5.7, 7.4, 20], [0, 0, .36, 1, 1])
    shaft = .015 * np.sin(2 * np.pi * 42.8 * t) + .006 * np.sin(2 * np.pi * 67.4 * t)
    for pan in [-.6, .62]:
        corridor = .0032 * opening.band(t, 93, 311) + .0015 * opening.band(t, 289, 760)
        bay = shaft + .0049 * opening.band(t, 130, 460)
        opening.add(mix, (1 - crosses) * corridor + crosses * bay, (0, 1, pan))
    for at, duration, gain, lo, hi, pan in [
        (4.77,.085,.033,960,2900,-.15), (5.05,.87,.050,95,760,.06),
        (5.54,.54,.013,235,1620,.20), (6.61,.25,.023,110,550,-.08),
    ]:
        t = opening.clock(duration)
        swell = np.sin(np.pi * t / duration) ** 1.6
        sound = opening.band(t, lo, hi) * swell
        opening.add(mix, sound, (at, gain, pan))


def pace(mix):
    t = opening.clock(.20)
    for index, at in enumerate([.14, .31, .49, .67, .86, 1.07, 1.26, 1.46, 1.68, 1.89, 2.14, 2.37, 2.63, 2.86, 3.11, 3.45, 3.81, 5.68, 5.92, 6.13, 6.39, 6.72, 6.97, 7.25, 7.52, 7.72, 7.94, 8.17, 8.40, 8.65, 8.93, 9.25, 9.57, 9.9, 10.26, 10.59, 10.85]):
        pan = [-.24, .12, .27][index % 3]
        heel = .74 * opening.band(t, 91, 332) + .26 * opening.band(t, 350, 2080)
        heel *= (1 - np.exp(-570 * t)) * np.exp(-29 * t)
        gain = .018 + .0032 * np.sin(index * 1.72)
        opening.add(mix, heel, (at, gain, pan))
        opening.add(mix, heel, (at + .064, gain * (.29 if at >= 5.6 else .15), -.64 * pan))
    for at, duration, gain, pan in [(1.28,.55,.009,-.17), (2.57,.42,.011,.09), (8.66,.48,.006,-.14), (10.63,.56,.007,.11)]:
        breath = opening.clock(duration)
        sound = opening.band(breath, 195, 1130) * np.sin(np.pi * breath / duration) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous_dir = Path(sys.argv[2])
    previous, rate = sf.read(previous_dir / 'mix.wav')
    tail, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('launchBayScore.json').read_text())
    stem = speakers(concert.performance(score['phrase'], with_vision=False))
    overlap = tail[len(previous):]
    stem[:len(overlap)] += overlap
    mix = stem[:score['duration'] * RATE].copy()
    machinery(mix)
    pace(mix)
    concert.rehearsal.passage.voices(mix, score, out)
    n = round(.025 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', stem, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
