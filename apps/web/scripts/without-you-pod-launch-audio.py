"""Bridge the pod's departure into Keeney's memory without breaking the flute phrase."""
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


def perspective(direct):
    t = opening.clock(len(direct) / RATE)
    strength = np.interp(t, [0, 3.35, 3.62, 11.02, 11.48, 20], [.065, .065, .38, .36, .13, .14])
    band = butter(2, [160, 1190], btype='bandpass', fs=RATE, output='sos')
    shadow = sosfilt(band, direct, axis=0)
    return strength[:, None] * direct + (.145 + .3 * strength[:, None]) * shadow


def ambiance(mix):
    t = opening.clock(len(mix) / RATE)
    clock = t + 40
    inside = np.interp(t, [0, 3.49, 3.71, 7.75, 11.15, 11.47, 20], [.31, .31, 1, .82, .55, .23, .23])
    shaft = .015 * np.sin(2 * np.pi * 42.8 * clock) + .006 * np.sin(2 * np.pi * 67.4 * clock)
    for pan in [-.6, .62]:
        air = .0041 * opening.band(t, 87, 260) + .0028 * opening.band(t, 251, 540)
        opening.add(mix, inside * shaft + air * (.34 + .32 * inside), (0, 1, pan))


def launch(mix):
    for at, span, gain, lo, hi, pan in [
        (.39, 3.55, .027, 34, 160, -.08), (2.91, 1.64, .029, 97, 510, -.21),
        (3.62, 3.56, .039, 67, 580, .16), (4.23, 2.78, .021, 280, 1470, .24),
        (6.74, 2.2, .033, 136, 3090, .30), (7.29, 2.14, .018, 74, 810, .39),
        (11.97, .09, .026, 1120, 4520, -.11), (12.08, .31, .005, 391, 1440, -.08),
    ]:
        t = opening.clock(span)
        contour = np.sin(np.pi * t / span) ** 1.27
        opening.add(mix, opening.band(t, lo, hi) * contour, (at, gain, pan))
    pulse = opening.clock(.24)
    for at, pitch, gain in [(19.42, 64, .023), (19.57, 87, .012)]:
        thud = np.sin(2 * np.pi * pitch * pulse) * (1 - np.exp(-140 * pulse)) * np.exp(-31 * pulse)
        opening.add(mix, thud, (at, gain, 0))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous_dir = Path(sys.argv[2])
    previous, rate = sf.read(previous_dir / 'mix.wav')
    tail, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('podLaunchScore.json').read_text())
    stem = perspective(concert.performance(score['phrase'], with_vision=False))
    overlap = tail[len(previous):]
    stem[:len(overlap)] += overlap
    mix = stem[:score['duration'] * RATE].copy()
    ambiance(mix)
    launch(mix)
    concert.rehearsal.passage.voices(mix, score, out)
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', stem, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
