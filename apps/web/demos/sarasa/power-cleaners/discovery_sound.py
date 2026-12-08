"""Mix the television extract and a guide dub for the discovery of the cassette."""

from pathlib import Path
import subprocess
import sys
import wave

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from formation_395_flashback_sound import kokoro_renderer

RATE = 48000
LENGTH = 9.5


def read_music(source):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', '27.15', '-t', '6.65', '-i', source,
        '-af', 'highpass=f=180,lowpass=f=3750', '-f', 'f32le', '-ar', str(RATE),
        '-ac', '1', 'pipe:1',
    ])
    return np.frombuffer(raw, '<f4')


def place(mix, at, samples, gain):
    offset = round(at * RATE)
    samples = samples[:len(mix) - offset]
    mix[offset:offset + len(samples)] += gain * samples


def main(music, destination):
    time = np.arange(round(LENGTH * RATE)) / RATE
    rng = np.random.default_rng(395)
    mix = rng.normal(0, 0.002, len(time))
    mix += 0.003 * np.sin(time * 2 * np.pi * 50)
    track = read_music(music)
    gain = np.interp(time[:len(track)], [0, .35, 1.79, 3.05, 3.2, 5.5, 6.4, 6.6],
                     [0.16, 0.27, 0.43, 0.43, 0.15, 0.14, 0.20, 0])
    mix[:len(track)] += track * gain
    make_voice = kokoro_renderer()
    for at, voice, volume, television in [
        (3.36, 'am_liam', 0.87, False),
        (4.39, 'af_heart', 0.50, True),
    ]:
        samples = make_voice({
            'text': 'Give me your hand.', 'voice': voice, 'speed': 1.14,
            'start': at, 'end': at + 1.11,
        })
        if television:
            samples = np.convolve(samples, np.ones(17) / 17, mode='same')
        place(mix, at, samples, volume)

    click_t = np.arange(round(0.64 * RATE)) / RATE
    rewind = rng.normal(0, 0.05, len(click_t)) + 0.032 * np.sin(2 * np.pi * (390 * click_t + 450 * click_t ** 2))
    rewind *= np.sin(np.pi * (click_t / 0.64)) ** 0.4
    place(mix, 6.44, rewind, 1)
    stereo = np.column_stack((mix, mix * 0.96))
    with wave.open(str(destination), 'wb') as audio:
        audio.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        audio.writeframes((np.tanh(stereo) * 32760).astype('<i2').tobytes())


if __name__ == '__main__':
    main(*sys.argv[1:])
