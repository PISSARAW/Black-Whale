"""Carry the concert through the farewell and into the sealed lifeboat cabin."""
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


def listening(direct):
    t = opening.clock(len(direct) / RATE)
    through_hull = np.interp(t, [0, 11.42, 11.76, 17.01, 18.59, 22], [.38, .38, .24, .24, .065, .065])
    band = butter(2, [160, 1190], btype='bandpass', fs=RATE, output='sos')
    shadow = sosfilt(band, direct, axis=0)
    return through_hull[:, None] * direct + (.145 + .3 * through_hull[:, None]) * shadow


def ambience(mix):
    t = opening.clock(len(mix) / RATE)
    clock = t + 20
    inside = np.interp(t, [0, 11.4, 12.05, 17.17, 18.53, 20], [0, 0, .63, .72, 1, 1])
    shaft = .015 * np.sin(2 * np.pi * 42.8 * clock) + .006 * np.sin(2 * np.pi * 67.4 * clock)
    for pan in [-.6, .62]:
        bay = shaft + .0049 * opening.band(t, 130, 460)
        pod = .30 * shaft + .0041 * opening.band(t, 87, 260)
        opening.add(mix, (1 - inside) * bay + inside * pod, (0, 1, pan))


def movements(mix):
    for at, duration, gain, lo, hi, pan in [
        (9.11,.18,.014,102,872,-.14), (9.59,.21,.014,109,1350,-.07),
        (10.72,.41,.029,125,1180,.19), (11.86,.25,.025,91,1760,-.13),
        (12.32,.18,.009,420,1870,-.14), (13.17,.23,.021,91,1530,-.20),
        (13.76,.18,.018,109,2180,-.16), (14.52,.19,.015,108,1890,.07),
        (15.11,.25,.024,91,1720,.20), (15.89,.23,.018,119,1750,.16),
        (16.46,.25,.010,210,1220,.15), (17.04,1.37,.018,109,820,.09),
        (18.61,.35,.054,85,604,.09), (18.68,.24,.018,320,1870,.04),
    ]:
        t = opening.clock(duration)
        envelope = np.sin(np.pi * (t / duration) ** .51) ** 2
        sound = opening.band(t, lo, hi) * envelope
        opening.add(mix, sound, (at, gain, pan))
        opening.add(mix, sound, (at + .047, gain * .16, -.7 * pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous_dir = Path(sys.argv[2])
    previous, rate = sf.read(previous_dir / 'mix.wav')
    tail, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('podFarewellScore.json').read_text())
    stem = listening(concert.performance(score['phrase'], with_vision=False))
    overlap = tail[len(previous):]
    stem[:len(overlap)] += overlap
    mix = stem[:score['duration'] * RATE].copy()
    ambience(mix)
    movements(mix)
    concert.rehearsal.passage.voices(mix, score, out)
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', stem, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
