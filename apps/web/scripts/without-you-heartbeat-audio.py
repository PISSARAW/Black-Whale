"""Subjective heartbeat bridge and English dialogue for 02:00–02:20."""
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


def room(mix, previous, nen_exchange=False):
    t = opening.clock(20)
    clock = t + (129 if nen_exchange else 109)
    ship = .47 * (.012 * np.sin(2 * np.pi * 45.3 * clock) + .0043 * np.sin(2 * np.pi * 71.8 * clock))
    focus = np.interp(t, [0, .24, 3.55, 5.4, 7.50, 11.7, 20], [.74, .21, .23, .69, .75, .60, .51])
    if nen_exchange:
        focus = np.interp(t, [0, 2.7, 8.4, 14.0, 16.5, 20], [.51, .51, .43, .48, .56, .52])
    for channel in range(2):
        mix[:, channel] = ship * focus + .00115 * opening.band(t, 83, 395) * focus
    n = round(.023 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])


def heartbeat(mix):
    times = [.27, .78, 1.26, 1.74, 2.20, 2.69, 3.17, 3.67, 4.19, 4.72, 5.27, 5.82, 6.40,
             6.99, 7.58, 8.16, 8.76, 9.36, 9.97, 10.59, 11.22, 11.84, 12.49, 13.16, 13.86,
             14.59, 15.34, 16.12, 16.91, 17.72, 18.55, 19.40]
    for at in times:
        level = np.interp(at, [0, 1.8, 3.52, 7.5, 12, 16, 20], [.036, .047, .039, .021, .018, .010, .012])
        for gap, pitch, weight in [(0, 66, 1), (.127, 89, .56)]:
            t = opening.clock(.23)
            tap = np.sin(t * np.pi * 2 * pitch) * (1 - np.exp(-159 * t)) * np.exp(-t * 35)
            opening.add(mix, tap, (at + gap, level * weight, -.03))


def foley(mix):
    sources = [(4.93,.14,.014,-.27,110),(5.50,.19,.016,.20,95),(6.05,.18,.017,-.19,93),
               (6.60,.21,.015,.18,114),(7.18,.19,.019,-.22,102),(7.73,.20,.012,.12,96),
               (8.03,.52,.010,-.06,301),(10.35,.32,.008,.11,267),
               (11.61,.49,.008,-.15,281),(12.61,.38,.007,.08,294),(16.02,.32,.005,.14,213)]
    for at, span, gain, pan, lo in sources:
        t = opening.clock(span)
        env = np.sin(np.pi * (t / span) ** .59) ** 2
        noise = opening.band(t, lo, lo * 4) + .21 * opening.band(t, lo * 4, lo * 7)
        opening.add(mix, noise * env, (at, gain, pan))


def nen_foley(mix):
    for at in [.25, 1.11, 1.95, 2.80, 3.66, 4.50, 5.32, 6.17, 7.01, 7.83, 8.54, 9.24, 10.0, 10.72, 11.47, 12.24, 13.00]:
        level = np.interp(at, [0, 2.6, 7.86, 8.6, 12.3, 13.0], [.012, .010, .007, .016, .008, .004])
        for gap, pitch, weight in [(0, 66, 1), (.127, 89, .56)]:
            t = opening.clock(.23)
            hit = np.sin(t * np.pi * 2 * pitch) * (1 - np.exp(-159 * t)) * np.exp(-t * 35)
            opening.add(mix, hit, (at + gap, level * weight, -.03))
    for at, duration, gain, lo in [
        (.67,.47,.0044,202), (2.18,.42,.0051,230), (7.92,.47,.011,285),
        (10.30,.61,.008,405), (12.18,.36,.0067,266), (16.65,.28,.0049,235),
    ]:
        t = opening.clock(duration)
        breath = opening.band(t, lo, lo * 4) + .21 * opening.band(t, lo * 4, lo * 7)
        opening.add(mix, breath * np.sin(np.pi * (t / duration) ** .58) ** 2, (at, gain, .10))

def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    nen_exchange = '--nen-exchange' in sys.argv[3:]
    score_name = 'nenExchangeScore.json' if nen_exchange else 'heartbeatScore.json'
    score = json.loads(opening.SCORE.with_name(score_name).read_text())
    mix = np.zeros((20 * RATE, 2))
    room(mix, previous, nen_exchange)
    if nen_exchange:
        nen_foley(mix)
    else:
        heartbeat(mix)
        foley(mix)
    passage.voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
