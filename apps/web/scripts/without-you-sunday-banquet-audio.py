"""Mix a live banquet entrance and an original piano phrase matched to the keys."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-passage-audio.py')
spec = importlib.util.spec_from_file_location('passage_audio', script)
passage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(passage)
opening = passage.opening
RATE = opening.RATE


def hall(mix):
    t = opening.clock(len(mix) / RATE)
    envelope = np.interp(t, [0, .55, 3.4, 6.8, 8.2, 10.45, 10.76, 20], [.54, 1, 1, .85, .7, .78, .3, .31])
    for side, pan in [(-.6, -.66), (.7, .66)]:
        murmur = .010 * opening.band(t, 115, 670) + .004 * opening.band(t, 480, 1440)
        murmur *= .78 + .22 * np.sin(t * 4.4 + side) ** 2
        opening.add(mix, envelope * murmur, (0, .9, pan))
    rng = np.random.default_rng(10410)
    snap = opening.clock(.071)
    for at in rng.uniform(2.79, 7.16, 315):
        pulse = .62 * opening.band(snap, 670, 2310) + .38 * opening.band(snap, 2030, 6700)
        pulse *= (1 - np.exp(-780 * snap)) * np.exp(-66 * snap)
        gain = rng.uniform(.003, .025) * np.interp(at, [2.79, 3.44, 4.2, 7.16], [.2, 1, .86, .08])
        opening.add(mix, pulse, (at, gain, rng.uniform(-.8, .8)))


def table_foley(mix):
    t = opening.clock(.33)
    for at, pitch, pan in [(4.19, 1670, .54), (5.88, 1325, -.36), (6.19, 1836, .3)]:
        ring = np.sin(2 * np.pi * pitch * t) + .29 * np.sin(2 * np.pi * 2.74 * pitch * t)
        ring *= (1 - np.exp(-1080 * t)) * np.exp(-23 * t)
        opening.add(mix, ring, (at, .006, pan))
    scrape = opening.band(t, 95, 410) * np.sin(np.pi * t / len(t) * RATE) ** 2
    opening.add(mix, scrape, (6.34, .0035, -.19))


def piano_note(pitch, duration):
    t = opening.clock(duration + .92)
    hz = 440 * 2 ** ((pitch - 69) / 12)
    tone = np.zeros_like(t)
    for harmonic in range(1, 11):
        partial = hz * harmonic * np.sqrt(1 + .00019 * harmonic**2)
        angle = 2 * np.pi * t * partial
        strings = np.sin(angle) + .43 * np.sin(angle * 1.0017 + .19) + .25 * np.sin(angle * .9985 + .47)
        tone += strings * np.exp(-t * (.58 + harmonic * .76)) / harmonic**1.31
    hammer = opening.band(t, 750, 3900) * .051 * np.exp(-86 * t)
    envelope = (1 - np.exp(-540 * t)) * np.exp(-7.3 * np.maximum(0, t - duration))
    return (tone + hammer) * envelope


def piano(mix, phrase):
    for index, chord in enumerate(phrase):
        pitches = chord['left'] + chord['right']
        for finger, pitch in enumerate(pitches):
            at = chord['at'] + .014 * finger
            note = piano_note(pitch, chord['hold'])
            gain = (.085 if pitch >= 60 else .061) * (.87 + .13 * np.sin(index * 2.67))
            gain *= .51 if 14.3 <= at < 18.7 else .74
            pan = np.clip((pitch - 61) * .014, -.31, .31)
            opening.add(mix, note, (at, gain, pan))
            opening.add(mix, note, (at + .071, .14 * gain, -pan))
            opening.add(mix, note, (at + .13, .085 * gain, .33))


def acoustic_piano(mix, score):
    script = Path(__file__).with_name('without-you-piano-samples.py')
    spec = importlib.util.spec_from_file_location('piano_samples', script)
    samples = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = samples
    try:
        spec.loader.exec_module(samples)
    except FileNotFoundError:
        # The synthesis path keeps the cue renderable on hosts without a system sample bank.
        piano(mix, score['piano'])
        return
    dry = samples.sampled_piano(score)
    room = dry.copy()
    for delay, amount in ((.071, .14), (.13, .085)):
        n = round(delay * RATE)
        room[n:] += amount * dry[:-n, ::-1]
    t = np.arange(len(room)) / RATE
    gain = np.interp(t, [0, 14.2, 14.55, 18.62, 18.75, 20], [1, 1, .67, .67, 1, 1])
    gain *= np.minimum(1, (score['duration'] - t) / .075)
    mix += .22 * room * gain[:, None]


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('sundayBanquetScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    hall(mix)
    table_foley(mix)
    acoustic_piano(mix, score)
    passage.voices(mix, score, out)
    n = round(.035 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
