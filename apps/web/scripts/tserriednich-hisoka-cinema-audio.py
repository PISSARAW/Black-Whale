"""Compose the English voice, foley and score against the cinema edit."""

import json
import os
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as ort

RATE = 48_000
SOURCE = Path(__file__).resolve().parents[1]
CUES = json.loads((SOURCE / 'demos/fighting-tserriednich-hisoka/cinemaCues.json').read_text())
FACES = {
    'hisoka': ('am_puck', 'am_michael', .71, .91),
    'prince': ('am_eric', 'am_onyx', .72, 1.00),
    'pa': ('af_nova', 'af_alloy', .77, 1.00),
    'theta': ('af_nicole', 'af_sarah', .68, .94),
    'salkov': ('am_echo', 'am_adam', .74, .89),
}
DURATION = CUES['duration']
MIX = np.zeros((RATE * DURATION, 2), dtype=np.float32)
RNG = np.random.default_rng(420)
TRACKS = {role: np.zeros(RATE * DURATION, dtype=np.float32) for role in FACES}


def time(length):
    return np.arange(round(length * RATE), dtype=np.float32) / RATE


def pan(amount):
    return np.sqrt([(1 - amount) * .5, (1 + amount) * .5], dtype=np.float32)


def add(instant, sound, side=0):
    start = round(instant * RATE)
    clip = sound[:len(MIX) - start]
    MIX[start:start + len(clip)] += clip[:, None] * pan(side)


def noise(length, width):
    age = time(length)
    sample = RNG.standard_normal(len(age)).astype(np.float32)
    kernel = np.hanning(width + 2)[1:-1].astype(np.float32)
    filtered = np.convolve(sample, kernel / kernel.sum(), mode='same')
    return age, filtered / max(.001, filtered.std())


def envelope(t, start, end):
    return np.clip((t - start) * 5, 0, 1) * np.clip((end - t) * 7, 0, 1)


def soundspace():
    t, air = noise(DURATION, 321)
    room = .016 * air + .015 * np.sin(2 * np.pi * 54 * t)
    casino = envelope(t, -.2, 18.7) + envelope(t, 23.85, 44.50) + envelope(t, 51.90, 58.75)
    other = envelope(t, 18.7, 23.85) + envelope(t, 44.50, 51.90)
    edge = envelope(t, 72.0, 80.0)
    stereo_pan = .04 * np.sin(t * .91)
    add(0, casino * room + other * .008 * air + edge * .027 * air)
    add(0, stereo_pan * .30 * edge, .58)
    pulse = envelope(t, 13.5, 18.66) + envelope(t, 24.7, 26.7) + envelope(t, 34.4, 35.9)
    add(0, .031 * np.sin(2 * np.pi * 57 * t) * np.sin(4.33 * t) ** 4 * pulse)
    for instant in [18.61, 21.44, 23.77, 33.11]:
        age, white = noise(.135, 6)
        add(instant, white * .047 * np.sin(np.pi * age / .135) ** 2, -.1)


def shoe(when, gain, side=0):
    age, rub = noise(.27, 46)
    heel = .69 * np.sin(2 * np.pi * (128 - 81 * age) * age) + .31 * rub
    add(when, gain * heel * np.exp(-age * 23), side)
    add(when + .059, gain * .15 * heel * np.exp(-age * 18), -side)


def casino_sounds():
    for instant in [1.01, 1.58, 2.11, 3.45, 4.06, 6.6, 7.16, 7.66, 8.1, 8.61, 9.00, 9.52, 10.0,
                    11.72, 12.26, 12.71, 13.15, 13.43]:
        shoe(instant, .16, -.24)
    for index, instant in enumerate([5.8, 6.74, 7.45, 8.45, 9.33, 10.03, 10.89, 11.62, 12.15, 12.61, 13.16, 13.59, 13.91, 14.23, 14.53]):
        age = time(.19)
        tone = np.sin(2 * np.pi * (1390 + 48 * np.sin(index)) * age)
        add(instant, (.025 + .0054 * index) * tone * np.exp(-age * 27), .51)
    for instant in [26.93, 36.23]:
        age, edge = noise(.127, 7)
        add(instant - .034, .115 * edge * np.exp(-age * 23), -.33)
    for instant in [27.75, 32.96, 37.05, 42.25]:
        shoe(instant, .105, -.25)
    shoe(36.71, .21, .50)
    shoe(37.13, .115, .42)


def memory_sounds():
    age, impact = noise(.26, 8)
    body = np.sin(2 * np.pi * 98 * age)
    shot = (.265 * impact + .18 * body) * np.exp(-age * 48)
    for instant, side in [(20.93, .33), (22.85, .33), (46.09, -.42), (46.16, -.42)]:
        add(instant, shot, side)
        add(instant + .072, .27 * shot, -side)
        add(instant + .136, .09 * shot, side)
    shoe(21.27, .17, -.27)
    shoe(23.25, .095, -.02)
    shoe(47.08, .20, .12)
    cloth, fabric = noise(.8, 44)
    add(48.03, .062 * fabric * np.sin(np.pi * cloth / .8) ** 2, .20)


def escape_sounds():
    for i, instant in enumerate([54.88, 55.31, 55.67, 56.0, 56.25, 56.67, 56.94, 57.19, 57.43, 57.69,
                                 57.95, 58.24, 58.59, 58.93, 59.31, 60.53, 61.02, *np.arange(61.70, 66.3, .31),
                                 67.04, 67.58, 68.00, 68.35, 68.78, 69.27, 69.81, 70.26, 70.77]):
        shoe(instant, .135 + .012 * np.sin(i), .23 * np.sin(i * .80))
    age, hinge = noise(.43, 48)
    add(58.94, (.083 * hinge + .056 * np.sin(2 * np.pi * (260 - 162 * age) * age))
        * np.sin(np.pi * age / .43) ** 2, .19)
    age, high = noise(.95, 27)
    for when in [56.72, 57.09, 57.46]:
        end = .24
        span = time(end)
        riff = (.052 * high[:len(span)] + .041 * np.sin(2 * np.pi * (172 - 31 * span) * span))
        add(when, riff * np.sin(np.pi * span / end) ** 2, -.11)


def load_kokoro():
    shared = Path(tempfile.gettempdir()) / 'black-whale-level-zero-tts'
    if not shared.is_dir():
        shared = Path('/tmp/black-whale-level-zero-tts')
    assets = Path(os.environ.get('CASINO_KOKORO_ASSETS', shared))
    model = assets / 'kokoro-v1.0.fp16.onnx'
    voices = assets / 'voices-v1.0.bin'
    if not model.is_file() or not voices.is_file():
        raise FileNotFoundError(f'Kokoro model and voices are required under {assets}. Set CASINO_KOKORO_ASSETS.')
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.log_severity_level = 3
    session = ort.InferenceSession(str(model), sess_options=options, providers=['CPUExecutionProvider'])
    return Kokoro.from_session(session, str(voices))


def fit_voice(samples, rate, available):
    peak = np.max(np.abs(samples))
    active = np.flatnonzero(np.abs(samples) > .018 * peak)
    samples = samples[max(0, active[0] - 120):active[-1] + 500]
    tempo = max(1, len(samples) / rate / max(.1, available - .014))
    filters = 'highpass=f=105,lowpass=f=7600'
    if tempo > 1:
        filters += f',atempo={tempo:.5f}'
    raw = subprocess.check_output(
        ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-',
         '-af', filters, '-ar', str(RATE), '-f', 'f32le', '-'],
        input=samples.astype('<f4').tobytes(),
    )
    clip = np.frombuffer(raw, dtype='<f4')[:round(RATE * available)].copy()
    edge = min(len(clip) // 2, round(.012 * RATE))
    clip[:edge] *= np.linspace(0, 1, edge)
    clip[-edge:] *= np.linspace(1, 0, edge)
    return clip * (.38 / np.max(np.abs(clip)))


def dialogue():
    lines = CUES['dialogue']
    tts = load_kokoro()
    styles = {
        role: (blend * tts.get_voice_style(first) + (1 - blend) * tts.get_voice_style(second)).astype(np.float32)
        for role, (first, second, blend, _) in FACES.items()
    }
    takes = {}
    for start, end, role, words in lines:
        if role not in FACES:
            continue
        key = (role, words)
        if key not in takes:
            span = min(b - a for a, b, speaker, line in lines if (speaker, line) == key)
            raw, rate = tts.create(words, styles[role], speed=FACES[role][3], sentence_pause=.04, clause_pause=.07)
            takes[key] = fit_voice(raw, rate, span)
        mix_speaker(takes[key], (start, role, end))


def mix_speaker(clip, cue):
    start, role, end = cue
    start_sample = round(start * RATE)
    TRACKS[role][start_sample:start_sample + len(clip)] = clip
    side = {'pa': .37, 'hisoka': -.18, 'theta': .36, 'salkov': .12, 'prince': 0}[role]
    if role == 'pa':
        clip = .52 * clip + .65 * np.diff(clip, prepend=0)
    add(start, clip, side)
    if role == 'prince' and (start < 44.5 or start > 47):
        return
    echo = .21 if role == 'pa' else .08
    add(start + .064, clip * echo, -side)
    if role == 'pa':
        add(start + .133, clip * .077, -.15)


def music():
    root = SOURCE.parents[1]
    track = root / 'Musique/Le dernier jeton.mp3'
    data = subprocess.check_output(['ffmpeg','-v','error','-i',str(track),'-t',str(DURATION),'-ac','2',
                                    '-ar',str(RATE),'-f','f32le','-'])
    score = np.frombuffer(data, dtype='<f4').reshape(-1, 2)
    t = time(DURATION)
    gain = .13 * envelope(t, 3.15, 13.83) + .08 * envelope(t, 28.3, 32.79)
    gain += .065 * envelope(t, 37.65, 44.33) + .12 * envelope(t, 54.65, 69.33)
    gain += .077 * envelope(t, 70.4, 79.63)
    MIX[:] += score[:len(MIX)] * gain[:, None]


def face_profiles():
    profiles = {}
    for role, stem in TRACKS.items():
        chunks = stem.reshape(-1, RATE // 24)
        level = np.sqrt(np.mean(chunks ** 2, axis=1))
        smoothed = np.convolve(level, [.18, .64, .18], mode='same')
        profiles[role] = np.round(np.clip((smoothed - .005) * 5.2, 0, .41), 3).tolist()
    return profiles


def main():
    soundspace()
    casino_sounds()
    memory_sounds()
    escape_sounds()
    dialogue()
    music()
    t = time(DURATION)
    MIX[:] *= np.minimum(1, t * 12)[:, None]
    MIX[:] *= np.minimum(1, (DURATION - t) * 3)[:, None]
    with wave.open(sys.argv[1], 'wb') as output:
        output.setparams((2, 2, RATE, 0, 'NONE', ''))
        output.writeframes(np.rint(np.clip(MIX, -.86, .86) * 32767).astype('<i2').tobytes())
    Path(sys.argv[2]).write_text(json.dumps(face_profiles(), separators=(',', ':')))


if __name__ == '__main__':
    main()
