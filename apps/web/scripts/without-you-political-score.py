"""Original recurring themes for the Without You cut, at absolute picture time."""

from pathlib import Path
import sys

import numpy as np
import soundfile as sf

RATE = 24000
LENGTH = 1340

# Start time, duration, theme, peak gain. The concert and the silence at the
# reveal remain on their existing tracks. The lower-register cues enter at Justice.
CUES = (
    (58.8, 11.4, 'sisters', .033),
    (99.1, 9.3, 'sisters', .020),
    (233.8, 5.8, 'sisters', .032),
    (374.8, 10.8, 'sisters', .022),
    (415.4, 6.7, 'melody', .023),
    (475.9, 11.3, 'sisters', .025),
    (630.0, 8.4, 'curse', .021),
    (714.1, 8.5, 'kaiser', .027),
    (731.9, 9.6, 'kaiser', .030),
    (763.4, 9.8, 'grief', .023),
    (797.1, 14.7, 'kaiser', .025),
    (833.8, 9.8, 'melody-low', .022),
    (851.75, 8.1, 'kaiser', .033),
    (871.4, 8.5, 'kaiser', .032),
    (889.8, 9.8, 'kaiser', .038),
    (938.8, 14.6, 'kaiser', .032),
    (971.8, 11.6, 'grief', .021),
    (1008.9, 16.7, 'curse', .023),
    (1034.0, 10.9, 'grief', .025),
    (1056.5, 13.8, 'curse', .039),
    (1076.1, 14.3, 'kaiser', .027),
    (1100.1, 9.2, 'melody-low', .020),
    (1120.8, 17.1, 'kaiser', .035),
    (1145.2, 13.4, 'kaiser', .037),
    (1168.4, 9.9, 'curse', .028),
    (1182.9, 5.7, 'curse', .025),
    (1197.5, 10.7, 'kaiser', .037),
    (1212.4, 13.0, 'kaiser', .043),
    (1231.4, 13.2, 'kaiser', .044),
    (1245.5, 13.4, 'kaiser', .047),
    (1266.3, 11.2, 'grief', .025),
    (1287.6, 14.0, 'kaiser', .036),
    (1316.8, 8.2, 'grief', .025),
    (1324.3, 9.0, 'kaiser', .027),
    (1332.6, 7.35, 'grief', .037),
)

# Onset, MIDI pitch, length. The sisters use the contour of their glass reprise.
SISTERS = ((0, 77, 1.8), (1.03, 79, 1.65), (2.12, 81, 2.12), (3.91, 84, 1.65),
           (5.45, 83, 1.82), (6.95, 79, 1.75), (8.45, 77, 2.74))
MELODY = ((0, 69, 1.8), (1.49, 74, 1.55), (2.85, 72, .94), (3.70, 76, 1.6),
          (5.35, 74, 2.53))
KAISER = ((0, 43, 3.4), (2.65, 46, 2.5), (4.61, 45, 3.3), (7.64, 38, 2.24))


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float32) / RATE


def phase(time, note, vibrato):
    freq = 440 * 2 ** ((note - 69) / 12)
    return 2 * np.pi * freq * time + vibrato * np.sin(2 * np.pi * 4.83 * time)


def tone(note, duration, voice):
    t = clock(duration)
    speed, attack, damping, tremor, partials = {
        'glass': (.025, .055, .80, .00, (1, .126, .028)),
        'lute': (.008, .042, 2.15, .00, (1, .42, .21, .085, .024)),
        'flute': (.150, .20, .10, .045, (1, .106, .049)),
        'cello': (.19, .39, .19, .07, (.81, .41, .26, .15, .053, .027)),
        'bass': (.33, .59, .11, .045, (1, .32, .16, .083)),
    }[voice]
    phi = phase(t, note, tremor)
    primary = sum(level * np.sin((i + 1) * phi + .39 * i) for i, level in enumerate(partials))
    fade_out = np.clip((duration - t) / max(.13, 1.6 * attack), 0, 1)
    envelope = (1 - np.exp(-t / speed)) * np.exp(-damping * t) * fade_out
    flutter = 1 + .045 * np.sin(2 * np.pi * 6.23 * t)
    return primary * envelope * flutter / sum(partials)


def add(mix, at, event):
    note, duration, voice, amplitude, pan = event
    start = round(at * RATE)
    samples = min(round(duration * RATE), len(mix) - start)
    if samples <= 0:
        return
    played = amplitude * tone(note, duration, voice)[:samples]
    stereo = np.array([np.sqrt(1 - pan), np.sqrt(1 + pan)], dtype=np.float32)
    mix[start:start + samples] += played[:, None] * stereo


def sisters(mix, length, grieving):
    factor = length / 10.9
    for time, note, duration in SISTERS:
        pitch = note - (5 if grieving else 0)
        add(mix, time * factor, (pitch, duration * factor, 'glass', 1, -.21))
        if grieving:
            add(mix, time * factor + .37, (pitch - 5, duration * factor * .81, 'lute', .082, .40))
        else:
            anchor = pitch - (12 if note in (77, 81, 84) else 16)
            add(mix, time * factor + .24, (anchor, duration * factor, 'lute', .77, .34))


def solo(mix, length, lowered):
    for time, note, duration in MELODY:
        pitch = note - (24 if lowered else 0)
        voice = 'cello' if lowered else 'flute'
        add(mix, time * length / 7.8, (pitch, duration * length / 7.8, voice, .96, -.14))


def politics(mix, length):
    time_scale = length / 10.1
    for time, note, duration in KAISER:
        add(mix, time * time_scale, (note, duration * time_scale, 'cello', .82, -.18))
        add(mix, time * time_scale + .47, (note - 12, duration * time_scale, 'bass', .36, .24))


def curse(mix, length):
    time_scale = length / 12
    for time, note, duration, pan in ((0, 33, 5.8, -.40), (1.34, 34, 7.2, .39),
                                       (5.4, 45, 5.7, -.27), (7, 40, 4.6, .24)):
        add(mix, time * time_scale, (note, duration * time_scale, 'bass', .63, pan))


def phrase(seconds, name, gain):
    time = clock(seconds)
    mix = np.zeros((len(time), 2), dtype=np.float32)
    voices = {
        'sisters': lambda: sisters(mix, seconds, False),
        'grief': lambda: sisters(mix, seconds, True),
        'melody': lambda: solo(mix, seconds, False),
        'melody-low': lambda: solo(mix, seconds, True),
        'kaiser': lambda: politics(mix, seconds),
        'curse': lambda: curse(mix, seconds),
    }
    voices[name]()
    delay = round(.091 * RATE)
    mix[delay:] += .095 * mix[:-delay, ::-1]
    gain_curve = gain * np.clip(time / .45, 0, 1) * np.clip((seconds - time) / .61, 0, 1)
    return mix * gain_curve[:, None]


def render(output):
    with sf.SoundFile(output, 'w+', RATE, 2, subtype='PCM_16') as score:
        score.seek(RATE * LENGTH - 1)
        score.write(np.zeros((1, 2)))
        for start, duration, name, gain in CUES:
            new = phrase(duration, name, gain)
            offset = round(start * RATE)
            score.seek(offset)
            existing = score.read(len(new), dtype='float32', always_2d=True)
            score.seek(offset)
            score.write(existing + new)


if __name__ == '__main__':
    render(Path(sys.argv[1]))
