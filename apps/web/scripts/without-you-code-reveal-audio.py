"""Carry the live flute from the flashback into the escape at sea."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

script = Path(__file__).with_name('without-you-pod-launch-audio.py')
spec = importlib.util.spec_from_file_location('pod_audio', script)
pod_audio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pod_audio)
opening = pod_audio.opening
concert = pod_audio.concert
RATE = opening.RATE


def perspective(direct):
    t = opening.clock(len(direct) / RATE)
    strength = np.interp(t, [0, 7.92, 8.5, 8.58, 12.2, 12.36, 16.42, 17.18, 22],
                         [.14, .14, .14, .92, .89, .27, .26, .079, .061])
    shadow_gain = np.interp(t, [0, 8.46, 8.58, 12.24, 12.4, 16.46, 17.48, 22],
                            [.187, .187, .13, .13, .20, .20, .13, .11])
    band = butter(2, [160, 1190], btype='bandpass', fs=RATE, output='sos')
    shadow = sosfilt(band, direct, axis=0)
    return strength[:, None] * direct + shadow_gain[:, None] * shadow


def cues(mix):
    clock = opening.clock(20)
    hum = .0014 * np.sin(2 * np.pi * 42.8 * (clock + 60)) + .0011 * opening.band(clock, 96, 490)
    opening.add(mix, hum * np.interp(clock, [0, 8.49, 8.63, 12.18, 12.32, 16.39, 16.85, 20],
                                   [1, .86, .46, .46, .9, .61, 0, 0]), (0, 1, 0))
    pulse = opening.clock(.19)
    for at, hz, gain in [(.17, 64, .018), (.31, 86, .009)]:
        shape = (1 - np.exp(-135 * pulse)) * np.exp(-29 * pulse)
        opening.add(mix, np.sin(2 * np.pi * hz * pulse) * shape, (at, gain, 0))
    click = opening.clock(.12)
    opening.add(mix, opening.band(click, 1700, 4900) * np.exp(-61 * click), (7.38, .069, -.21))
    distant = opening.clock(.68)
    decay = (1 - np.exp(-810 * distant)) * np.exp(-12 * distant)
    report = .84 * opening.band(distant, 88, 610) + .42 * opening.band(distant, 50, 141)
    opening.add(mix, report * decay, (10.41, .16, -.34))


def water(mix):
    clock = opening.clock(3.75)
    crest = np.interp(clock, [0, .32, .90, 1.29, 2.32, 2.80, 3.75], [0, .46, .65, .41, .48, .86, .68])
    for pan in [-.59, .57]:
        body = opening.band(clock, 54, 335)
        wash = opening.band(clock, 270, 2160)
        opening.add(mix, (.035 * body + .023 * wash) * crest, (16.33, 1, pan))


def phone(mix, source_path):
    call, rate = sf.read(source_path)
    assert rate == RATE
    start = round(5.35 * RATE)
    end = round(7.96 * RATE)
    at = round(12.55 * RATE)
    clip = call[start:end]
    ramp = round(.025 * RATE)
    clip[:ramp] *= np.linspace(0, 1, ramp)[:, None]
    clip[-ramp:] *= np.linspace(1, 0, ramp)[:, None]
    mix[at:at + len(clip)] += .82 * clip


def main():
    out, previous_dir, phone_path = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_dir / 'mix.wav')
    past_flute, stem_rate = sf.read(previous_dir / 'flute-stem.wav')
    assert rate == stem_rate == RATE
    score = json.loads(opening.SCORE.with_name('codeRevealScore.json').read_text())
    stem = perspective(concert.performance(score['phrase'], with_vision=False))
    overlap = past_flute[len(previous):]
    stem[:len(overlap)] += overlap
    mix = stem[:score['duration'] * RATE].copy()
    cues(mix)
    water(mix)
    phone(mix, phone_path)
    concert.rehearsal.passage.voices(mix, score, out)
    with (out / 'en.srt').open('a') as captions:
        captions.write('\n3\n00:00:12,550 --> 00:00:15,160\nIt’s eleven fifty-five. Mizaistom’s instructions follow.\n')
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')
    sf.write(out / 'flute-stem.wav', stem, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
