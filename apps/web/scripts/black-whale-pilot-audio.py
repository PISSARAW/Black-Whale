"""Render the departure pilot's original stereo ambience as PCM."""
import json
import sys
import wave
from pathlib import Path

import numpy as np

RATE = 48_000
TAU = 2 * np.pi
CONFIG = Path(__file__).resolve().parents[1] / "demos" / "black-whale-voyage" / "pilot.json"
score = json.loads(CONFIG.read_text())
shots = {shot["look"]: shot["seconds"] for shot in score["shots"]}
cues = score["cues"]
departure = shots["port"] + shots["liner"]
open_water = departure + shots["departure"]
duration = sum(shots.values())
time = np.arange(round(duration * RATE)) / RATE
mix = np.zeros((len(time), 2))
random = np.random.default_rng(359378)


def ramp(t, start, end):
    u = np.clip((t - start) / (end - start), 0, 1)
    return u * u * (3 - 2 * u)


def band(t, low, high):
    bins = np.fft.rfftfreq(len(t), 1 / RATE)
    spectral = np.fft.rfft(random.standard_normal(len(t)))
    above = 1 / (1 + (low / np.maximum(bins, .001)) ** 4)
    below = 1 / (1 + (bins / high) ** 4)
    signal = np.fft.irfft(spectral * above * below, len(t))
    return signal / max(signal.std(), 1e-8)


def spread(signal, gain, pan=0):
    mix[:, 0] += signal * gain * np.sqrt((1 - pan) / 2)
    mix[:, 1] += signal * gain * np.sqrt((1 + pan) / 2)


def event(start, length, sound):
    lo = round(start * RATE)
    hi = min(len(time), lo + round(length * RATE))
    if hi <= lo:
        return
    t = np.arange(hi - lo) / RATE
    signal, pan = sound(t)
    mix[lo:hi, 0] += signal * np.sqrt((1 - pan) / 2)
    mix[lo:hi, 1] += signal * np.sqrt((1 + pan) / 2)


def harbor():
    distance = 1 - ramp(time, 3.35, departure + 4)
    articulated = .66 + .11 * np.sin(TAU * 3.1 * time) + .09 * np.sin(TAU * 5.3 * time)
    spread(band(time, 120, 375) * articulated, .057 * distance, -.28)
    spread(band(time, 225, 1250) * (.8 + .17 * np.sin(TAU * 2.7 * time)), .032 * distance, .32)
    spread(band(time, 34, 80) * (.6 + .4 * np.cos(TAU * 3.9 * time) ** 2),
           .025 * (ramp(time, .05, 2.3) - ramp(time, 2.9, 5.05)), .18)
    for start, direction in [(1.27, -.69), (2.03, .44), (3.61, -.49), (5.16, .34)]:
        def rigging(t, side=direction):
            hit = np.exp(-15 * t) * ramp(t, 0, .009)
            colored = band(t, 520, 3600) * .63 + np.sin(TAU * 457 * t) * .18
            return .047 * hit * colored, side
        event(start, .58, rigging)


def machinery():
    leaving = ramp(time, 4.1, departure + 2.9)
    tension = .85 + .15 * np.sin(TAU * 2.7 * time + .19 * np.sin(TAU * .52 * time))
    pulse = np.sin(TAU * (45.5 * time + .028 * time ** 2))
    vibration = pulse + .32 * np.sin(TAU * 91.4 * time) + .21 * np.sin(TAU * 137.9 * time)
    power = .028 + .08 * leaving * (1 - .70 * ramp(time, open_water - .4, open_water + 2.3))
    spread(vibration * tension + .46 * band(time, 28, 155), power)
    for at, side in [(5.9, .35), (7.02, .13), (11.4, -.27)]:
        def creak(t, pan=side):
            tone = np.sin(TAU * (218 * t - 54 * t ** 2 + 17 * np.sin(7 * t) / TAU))
            return .034 * (tone + .32 * band(t, 180, 875)) * ramp(t, 0, .11) * np.exp(-3.9*t), pan
        event(at, 1.05, creak)


def horn(t):
    fire = ramp(t, .03, .33) * (1 - ramp(t, 1.64, 2.39))
    trail = .37 * ramp(t, .52, .9) * np.exp(-1.6 * np.maximum(t - 1.78, 0))
    phi = TAU * (54.2 * t + .75 * t ** 2 / (1 + t))
    harmonics = ((1, .62), (2, .30), (3, .25), (4, .11), (5, .15), (7, .049), (9, .029))
    attack = sum(weight * np.sin(number * phi + .038 * number * np.sin(20.3*t))
                 for number, weight in harmonics)
    echo = .12 * np.sin(2 * phi + 1.7) + .08 * np.sin(3 * phi + .9)
    air = .057 * band(t, 150, 880)
    return .49 * ((attack + air) * fire + echo * trail), .11 - .13 * ramp(t, .8, 3)


def sea():
    close = ramp(time, departure - .35, departure + 5)
    spray = ramp(time, open_water - .27, open_water + 1.12)
    strength = .78 + .20 * np.sin(TAU * .41 * time + .55) + .10 * np.sin(TAU * .24 * time)
    for pan, delay in [(-.72, 0), (.72, .19)]:
        low = band(time, 43, 320)
        high = band(time, 385, 3100)
        undulation = (.65 + .35 * np.cos(TAU * .58 * (time + delay))) ** 1.7
        spread(strength * (low + .22 * high), (.029 + .067 * close + .079 * spray), pan)
        spread(high * undulation, (.013 + .041 * close + .038 * spray), pan)
    spread(band(time, 500, 3000), .024 + .023 * close, -.21)
    for at, energy, direction in [(10.5, .06, -.22), (14.3, .088, .27),
                                  (open_water + 1.96, .105, -.53),
                                  (open_water + cues["bowBreak"], .23, .28),
                                  (open_water + cues["fishSplash"], .099, .62)]:
        def breaking(t, gain=energy, side=direction):
            hit = ramp(t, 0, .13) * np.exp(-1.8 * t)
            wash = band(t, 95, 2700) * .48 + band(t, 730, 5700) * .22
            return gain * wash * hit, side - .32 * ramp(t, .15, 1.3)
        event(at, 1.52, breaking)


def gulls():
    for at, pan_from, gain in [(open_water + 1.6, -.63, .028),
                               (open_water + cues["gullPass"] - .14, .74, .11),
                               (open_water + 6.22, -.59, .039)]:
        def cry(t, side=pan_from, level=gain):
            note = ramp(t, 0, .045) * np.exp(-6.3 * t) * (1 - ramp(t, .31, .49))
            reply = .43 * ramp(t, .45, .49) * np.exp(-9 * np.maximum(t - .49, 0))
            pitch = 800 + 560 * np.exp(-6.2 * t) + 99 * np.sin(TAU * 15 * t)
            phase = TAU * np.cumsum(pitch) / RATE
            signal = .64 * np.sin(phase) + .37 * np.sin(2 * phase) + .15 * band(t, 660, 2400)
            return level * (note + reply) * signal, side * (1 - 1.35 * ramp(t, .09, .68))
        event(at, .89, cry)


def save(destination):
    harbor()
    machinery()
    sea()
    event(departure - cues["hornLead"], 4.4, horn)
    gulls()
    fade = ramp(time, 0, .42) * (1 - ramp(time, duration - 1.35, duration))
    pcm = (np.tanh(mix * 1.14) * fade[:, np.newaxis] * 32767).astype("<i2")
    with wave.open(str(destination), "wb") as stream:
        stream.setnchannels(2)
        stream.setsampwidth(2)
        stream.setframerate(RATE)
        stream.writeframes(pcm.tobytes())


if __name__ == "__main__":
    save(sys.argv[1])
