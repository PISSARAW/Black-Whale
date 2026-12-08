"""Continue the rehearsal room tone and score Melody's original solo flute cue."""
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


def room(mix):
    t = opening.clock(len(mix) / RATE)
    ship_time = t + 389
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * ship_time) + .0043 * np.sin(2 * np.pi * 71.8 * ship_time))
    for channel in range(2):
        cabin = .0010 * opening.band(t, 115, 363) + .00042 * opening.band(t, 332, 661)
        mix[:, channel] = (motor + cabin) * .61


def flute_note(note):
    duration = note['stop'] - note['at']
    t = opening.clock(duration)
    attack = np.sin(np.clip(t / .125, 0, 1) * np.pi / 2) ** 2
    release = np.sin(np.clip((duration - t) / .136, 0, 1) * np.pi / 2) ** 2
    vibrato = np.sin(2 * np.pi * 5.1 * t + note['at']) * (1 - np.exp(-4.8 * t))
    cents = -13 * np.exp(-22 * t) + 9 * vibrato + 2.2 * np.sin(2 * np.pi * 2.1 * t)
    hz = 440 * 2 ** ((note['pitch'] - 69) / 12 + cents / 1200)
    angle = 2 * np.pi * np.cumsum(hz) / RATE
    tone = np.sin(angle) + .221 * np.sin(2 * angle + .42) + .061 * np.sin(3 * angle - .4)
    tone += .019 * np.sin(4 * angle + 1.02)
    air = opening.band(t, 940, 3750) * (.026 + .073 * np.exp(-16 * t))
    dynamics = (.81 + .19 * np.sin(np.pi * t / duration) + .045 * vibrato) * note['strength']
    return (tone + air) * attack * release * dynamics


def foley(mix):
    for at, duration, gain, low, high, pan in [
        (2.25, .29, .007, 490, 2030, -.10),
        (6.39, .55, .006, 193, 1050, -.11),
        (19.12, .34, .009, 440, 2890, .06),
        (19.50, .27, .010, 670, 3650, .08),
    ]:
        t = opening.clock(duration)
        sound = opening.band(t, low, high) * np.sin(np.pi * (t / duration) ** .66) ** 2
        opening.add(mix, sound, (at, gain, pan))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('rehearsalPerformanceScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    room(mix)
    for note in score['flutePhrase']:
        sound = flute_note(note)
        opening.add(mix, sound, (note['at'], .12, -.10))
        opening.add(mix, sound, (note['at'] + .039, .013, .15))
        opening.add(mix, sound, (note['at'] + .071, .006, -.28))
    foley(mix)
    passage.voices(mix, score, out)
    n = round(.026 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
