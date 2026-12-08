"""Remix the apparition, return and final reveal against the master dialogue."""

from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

RATE = 48000
START = 630
END = 701
ROOM = 672 - START
SEA = 690 - START
REVEAL = 692.25 - START


def clock(duration):
    return np.arange(round(duration * RATE)) / RATE


def take_master(source):
    raw = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-ss', str(START), '-i', str(source),
        '-map', '0:a:0', '-t', str(END - START), '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-',
    ])
    block = np.frombuffer(raw, dtype='<f4').reshape(-1, 2)
    assert len(block) == (END - START) * RATE
    return block


def filter_sound(data, frequency, kind):
    return sosfilt(butter(2, frequency, btype=kind, fs=RATE, output='sos'), data, axis=0)


def add(mix, source, at):
    start = round(at * RATE)
    mix[start:start + len(source)] += source


def broken_horizon(mix):
    time = clock(17)
    generator = np.random.default_rng(383)
    noise = filter_sound(generator.uniform(-1, 1, len(time)), (58, 720), 'bandpass')
    dissonance = np.sin(2 * np.pi * (45.3 + 0.13 * np.sin(time * 2.34)) * time)
    dissonance += 0.56 * np.sin(2 * np.pi * (49.72 - .03 * time) * time)
    pressure = np.interp(time, [0, .10, .48, 2.5, 4.65, 11.8, 14.8, 17],
                        [0, .032, .043, .019, .032, .022, .019, 0])
    hum = pressure * (0.67 * noise + 0.37 * dissonance)
    add(mix, np.column_stack([hum, 0.8 * hum]), 0)


def tunnel_call(mix, source):
    start, end = 19.86, 21.13
    bit = source[round(start * RATE):round(end * RATE)]
    wet = filter_sound(bit, (310, 2900), 'bandpass')
    wet = np.pad(wet, ((0, round(.14 * RATE)), (0, 0)))
    for delay, gain in [(0.19, 0.26), (.41, .161), (.67, .105), (.99, .048)]:
        add(mix, gain * wet[:, ::-1], start + delay)


def theatre(mix, block, room_mix):
    time = clock(ROOM)
    original = block[:len(time)].copy()
    atmosphere = np.interp(time, [0, .12, 17.65, 17.93, 19.60, 19.86, 21.16, 21.42, 24.5, 41.83, 42],
                          [1, .84, 1, .48, .48, .94, .94, .51, .82, .91, 0])
    add(mix, original * atmosphere[:, None], 0)
    broken_horizon(mix)
    tunnel_call(mix, block)
    room = room_mix[round(7 * RATE):]
    room_clock = clock(len(room) / RATE)
    gain = np.interp(room_clock, [0, 0.25, 12.65, 13], [0, 1, 1, 0])
    add(mix, room * gain[:, None], ROOM)
    when = clock(SEA - ROOM)
    rumble = np.random.default_rng(1011).normal(0, 1, (len(when), 2))
    rumble = .004 * filter_sound(rumble, (125, 425), 'bandpass')
    add(mix, rumble * np.minimum(when / .47, 1)[:, None], ROOM)


def glass_note(note, duration):
    time = clock(duration)
    pitch = 440.0 * 2 ** ((note - 69.0) / 12.0)
    attack = 1 - np.exp(-27 * time)
    tail = np.interp(time, [0, duration - .18, duration], [1, 1, 0])
    core = np.sin(2 * np.pi * pitch * time + .016 * np.sin(14.9 * time))
    partial = np.sin(2 * np.pi * pitch * 2.003 * time)
    return (core + .128 * partial) * attack * np.exp(-1.25 * time) * tail


def sisters(mix):
    # A two-voice glass-harp reprise of the first flute phrase.
    notes = [
        (36.42, 77, 2.02, -.20), (37.42, 79, 2.04, .16), (38.52, 81, 2.72, -.18),
        (40.68, 84, 2.18, .17), (42.83, 83, 2.60, -.15), (45.90, 79, 2.56, .12),
        (48.70, 77, 3.18, -.19), (52.83, 81, 3.75, .18), (55.94, 74, 4.35, -.17),
        (58.23, 77, 2.13, .13),
    ]
    harmony = np.zeros_like(mix)
    for at, note, duration, pan in notes:
        tone = .028 * glass_note(note, duration)
        add(harmony, np.column_stack([tone * (1 - pan), tone * (1 + pan)]), at)
    shift = round(.223 * RATE)
    harmony[shift:] += .23 * harmony[:-shift, ::-1]
    fade = clock(1.0)
    end = round(SEA * RATE)
    harmony[end - len(fade):end] *= (1 - .28 * fade)[:, None]
    mix[:end] += harmony[:end]


def surf_and_silence(mix, original):
    time = clock(REVEAL - SEA)
    waves = np.random.default_rng(1010).normal(0, 1, (len(time), 2))
    bed = filter_sound(waves, (65, 980), 'bandpass')
    shape = np.interp(time, [0, .22, .57, 1.08, 1.45, 2.13, 2.25], [.08, .12, .20, .12, .165, .10, 0])
    add(mix, bed * shape[:, None], SEA)
    bridge = clock(.12)
    mix[-len(bridge):] = original[-len(bridge):] * (bridge / .12)[:, None]


def build(source, epilogue):
    original = take_master(source)
    room, rate = sf.read(epilogue, dtype='float32')
    assert rate == RATE and room.shape == (20 * RATE, 2)
    mix = np.zeros_like(original, dtype='float64')
    theatre(mix, original, room)
    sisters(mix)
    surf_and_silence(mix, original)
    assert np.isfinite(mix).all() and np.max(np.abs(mix)) < 1
    return mix


if __name__ == '__main__':
    out, video, epilogue = map(Path, sys.argv[1:])
    sf.write(out, build(video, epilogue), RATE, subtype='PCM_24')
