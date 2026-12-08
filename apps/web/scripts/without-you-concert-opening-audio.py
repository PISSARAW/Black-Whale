"""Open the concert and carry its flute phrase into the escape."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

script = Path(__file__).with_name('without-you-rehearsal-performance-audio.py')
spec = importlib.util.spec_from_file_location('rehearsal_audio', script)
rehearsal = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rehearsal)
opening = rehearsal.opening
RATE = opening.RATE


def room(mix):
    t = opening.clock(len(mix) / RATE)
    envelope = np.interp(t, [0, 3.1, 5.65, 10.3, 10.75, 16.86, 17.4, 20], [.105, .10, .035, .035, .30, .30, .39, .42])
    for pan in [-.64, .64]:
        cabin = .011 * opening.band(t, 106, 656) + .004 * opening.band(t, 298, 1410)
        opening.add(mix, envelope * cabin, (0, 1, pan))


def performance(phrase, with_vision=True):
    t = opening.clock(22)
    direct = np.zeros((len(t), 2))
    reflections = np.zeros_like(direct)
    vision = np.interp(t, [6.48, 6.97, 10.27, 10.55], [0, 1, 1, 0]) if with_vision else np.zeros_like(t)
    for at, stop, pitch, strength in phrase:
        note = rehearsal.flute_note(dict(at=at, stop=stop, pitch=pitch, strength=strength))
        opening.add(direct, note, (at, .113, -.06))
        for delay, gain, pan in [(.044, .23, .22), (.091, .16, -.27), (.137, .093, .39),
                                 (.203, .06, -.43), (.34, .045, .33), (.48, .031, -.31)]:
            opening.add(reflections, note, (at + delay, .113 * gain, pan))
    direct *= (1 - .16 * vision[:, None])
    return direct + reflections * (1 + .81 * vision[:, None])


def perspective(stem):
    t = opening.clock(len(stem) / RATE)
    ears = np.interp(t, [0, 10.49, 10.68, 13.65, 14.14, 16.9, 17.5, 22], [0, 0, .88, .88, .5, .5, .68, .68])
    band = butter(2, [130, 1150], btype='bandpass', fs=RATE, output='sos')
    occluded = sosfilt(band, stem, axis=0)
    return stem * (1 - ears[:, None]) + occluded * (.38 * ears[:, None])


def foley(mix):
    t = opening.clock(.21)
    for at, gain, low, high, pan in [
        (3.45,.005,960,4200,.17), (4.7,.005,290,1250,-.19), (10.8,.007,245,1650,.11),
        (12.25,.007,175,910,-.16), (14.1,.014,91,1770,.13), (14.72,.014,88,1840,.15),
        (16.8,.016,78,1560,.2), (17.16,.016,102,2200,-.11), (17.44,.015,105,2190,.12),
        (17.77,.017,87,2600,.21), (18.04,.016,115,2250,-.13), (18.39,.016,99,2350,.14),
        (18.67,.02,95,2410,.29), (18.98,.018,117,2400,-.12), (19.25,.016,107,2100,.14),
        (19.55,.02,83,2100,.23), (19.85,.015,102,2110,-.1),
    ]:
        hit = opening.band(t, low, high) * (1 - np.exp(-540 * t)) * np.exp(-26 * t)
        opening.add(mix, hit, (at, gain, pan))
        opening.add(mix, hit, (at + .042, gain * .18, -.23 * pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('concertOpeningScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    stem = performance(score['phrase'])
    filtered = perspective(stem)
    mix += filtered[:len(mix)]
    room(mix)
    foley(mix)
    rehearsal.passage.voices(mix, score, out)
    n = round(.032 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', filtered, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
