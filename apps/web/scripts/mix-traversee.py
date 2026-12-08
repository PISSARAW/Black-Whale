"""Crée deux pistes continues de La Traversée à partir d'une même ambiance marine."""

import argparse
import subprocess
from pathlib import Path
import numpy as np

RATE = 32_000
TAU = np.float32(2 * np.pi)
BEAT = 60 / 66
BAR = 4 * BEAT
CHORDS = (
    (38, (53, 57, 60, 64)),
    (34, (53, 57, 60, 62)),
    (43, (53, 57, 58, 62)),
    (45, (55, 60, 62, 64)),
)


def band(rng, seconds, low, high):
    size = int(RATE * seconds)
    f = np.fft.rfftfreq(size, 1 / RATE)
    roll = 1 / (1 + (low / np.maximum(f, .01)) ** 4) / (1 + (f / high) ** 4)
    signal = np.fft.irfft(np.fft.rfft(rng.standard_normal(size)) * roll).astype(np.float32)
    return signal / signal.std()


def sample(tile, frames, phase=0):
    return tile[(frames + phase) % tile.size]


def waves(time, frames, layers):
    deep, foam, breeze, stereo = layers
    hull = np.interp(time, [0, 23, 132, 401, 530, 687, 802, 903, 1026, 1127, 1158, 1228],
                     [.53, .59, .66, 1, 1.12, .91, .79, .76, .52, .48, .72, .62]).astype(np.float32)
    swell = (.62 + .18 * np.sin(TAU * time / 6.7) + .21 * np.sin(TAU * time / 11.1 + .6))
    swell *= .91 + .09 * np.cos(TAU * time / 27.1)
    sea = hull * (.052 * sample(deep, frames) + .076 * swell * sample(foam, frames))
    wind = hull * sample(breeze, frames) * (.009 + .006 * np.sin(TAU * time / 18.9))
    motor = (.022 * np.sin(TAU * 46 * time + .18 * np.sin(TAU * .42 * time)) +
             .006 * np.sin(TAU * 92 * time + .35))
    motor *= hull * (.79 + .11 * np.sin(TAU * time / 10.1))
    space = hull * .021 * swell
    return np.column_stack((
        sea + motor + .87 * wind + space * sample(stereo, frames, 379),
        sea + motor + 1.14 * wind + space * sample(stereo, frames, 15061),
    ))


def voice(time, midi):
    hz = np.float32(440 * 2 ** ((midi - 69) / 12))
    phase = TAU * hz * time
    body = np.sin(phase + .36 * np.exp(-2.2 * time) * np.sin(2.013 * phase))
    tone = body + .11 * np.sin(2.004 * phase + .11) * np.exp(-2.6 * time)
    return tone * np.minimum(time * 73, 1) * np.exp(-1.12 * time)


def add_note(track, time, note):
    onset, midi, level, pan = note
    age = time - onset
    active = (age >= 0) & (age < 4.7)
    sound = level * voice(age[active], midi)
    track[active, 0] += sound * np.sqrt((1 - pan) / 2)
    track[active, 1] += sound * np.sqrt((1 + pan) / 2)


def piano(time, bar):
    result = np.zeros((time.size, 2), dtype=np.float32)
    for origin in (bar - 2, bar - 1, bar):
        if origin < 0:
            continue
        root, notes = CHORDS[(origin // 2) % len(CHORDS)]
        delay = (origin - bar) * BAR
        if origin % 2 == 0:
            for index, midi in enumerate(notes):
                add_note(result, time, (delay + .045 + index * .035, midi, .031 - .002 * index, -.45 + index * .29))
            add_note(result, time, (delay + .018, root, .039, 0))
        else:
            add_note(result, time, (delay + .2 * BEAT, root, .018, 0))
            add_note(result, time, (delay + 1.58 * BEAT, notes[origin % 4] + 12, .021, .24))
            if origin % 4 == 3:
                add_note(result, time, (delay + 2.67 * BEAT, notes[0] + 12, .015, -.25))
    return result


def percussion(time, bar, brush):
    beat = time % BEAT
    kick = np.minimum(beat * 230, 1) * np.exp(-22 * beat) * np.sin(
        TAU * (45 * beat + 19 * (1 - np.exp(-31 * beat)) / 31)
    )
    kick *= np.where(time < BEAT, .077, np.where((bar % 4 != 1) & (time >= 2 * BEAT) & (time < 3 * BEAT), .057, 0))
    tap = np.maximum(0, (time - .017) % BEAT)
    brush_envelope = np.minimum(tap * 100, 1) * np.exp(-12 * tap)
    brush_envelope *= np.where((time > BEAT) & (time < 2 * BEAT) | (time > 3 * BEAT), .023, .0045)
    snare = brush_envelope * sample(brush, np.floor(time * RATE).astype(np.int64), bar * 4057)
    return np.column_stack((kick + .92 * snare, kick + 1.08 * snare))


def encoder(path):
    return subprocess.Popen([
        'ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
        '-i', 'pipe:0', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(path),
    ], stdin=subprocess.PIPE)


def mix(folder, duration):
    folder.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(358383)
    layers = [band(rng, size, low, high) for size, low, high in [
        (21.9, 52, 460), (33.4, 223, 2600), (27.7, 840, 4100), (37.1, 166, 2300),
    ]]
    brush = band(rng, 3.97, 510, 3250)
    ambient, lofi = [encoder(folder / f'{name}.m4a') for name in ('ambiance', 'lofi')]
    try:
        for i in range(int(np.ceil(duration / BAR))):
            start = round(i * BAR * RATE)
            stop = min(round((i + 1) * BAR * RATE), round(duration * RATE))
            frames = np.arange(start, stop, dtype=np.int64)
            time = frames / RATE
            local = (time - i * BAR).clip(0, BAR).astype(np.float32)
            fade = (np.minimum(time / 2.5, 1) * np.minimum((duration - time) / 5.5, 1))[:, None]
            sea = waves(time, frames, layers)
            music = piano(local, i) + percussion(local, i, brush)
            ambient.stdin.write((sea * fade).astype('<f4').tobytes())
            lofi.stdin.write(((.65 * sea + 1.17 * music) * fade).astype('<f4').tobytes())
    finally:
        for process in (ambient, lofi):
            process.stdin.close()
        statuses = [process.wait() for process in (ambient, lofi)]
    if any(statuses):
        raise SystemExit(f'Erreur FFmpeg : {statuses}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--duration', type=float, default=1228)
    args = parser.parse_args()
    mix(args.folder, args.duration)
