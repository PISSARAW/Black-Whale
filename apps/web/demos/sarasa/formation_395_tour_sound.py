"""Produce the English guide track, subtitle timings and mouth envelope."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np

RATE = 48_000
FPS = 24
DURATION = 20
LINES = [
    (1.13, "It has to be teleportation."),
    (6.59, "Look at the corridor."),
    (9.16, "Here he goes in."),
    (15.08, "A few hours later, he comes back from the other end."),
]


def voice(words, index, temporary):
    source = temporary / f"voice-{index}.aiff"
    subprocess.run(["say", "-v", "Daniel", "-r", "166", "-o", str(source), words], check=True)
    converted = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(source), "-ac", "1",
        "-ar", str(RATE), "-f", "f32le", "pipe:1",
    ])
    samples = np.frombuffer(converted, dtype="<f4")
    active = np.flatnonzero(np.abs(samples) > 0.005)
    return samples[max(0, active[0] - 720):active[-1] + 2400] * 0.80


def put(track, start, samples):
    at = round(start * RATE)
    length = min(len(track) - at, len(samples))
    track[at:at + length] += samples[:length]


def thump(t, noise, heavy=False):
    fall = np.exp(-t * (24 if heavy else 39))
    pitch = 65 if heavy else 110
    return (0.67 * np.sin(2 * np.pi * (pitch * t - 60 * t * t)) + noise[:len(t)] * 0.32) * fall


def effects(rng, time):
    raw = rng.standard_normal(len(time))
    air = np.convolve(raw, np.ones(29) / 29, mode="same")
    drone = np.sin((2 * np.pi) * 56 * time) * .014 + np.sin((2 * np.pi) * 114 * time) * .006
    track = air * .05 + drone * (1 + .21 * np.sin((2 * np.pi) * .40 * time))
    track += np.sin((2 * np.pi) * 165 * time) * .004
    tail = time[:RATE // 4]
    for step in (8.19, 8.67, 9.16, 9.65, 10.14, 10.65, 11.14, 11.68, 12.26,
                 14.83, 15.28, 15.73, 16.18, 16.62, 17.06, 17.49, 17.94, 18.39, 18.82, 19.27, 19.70):
        gain = .029 if step < 14 else np.interp(step, [14.8, 20], [.012, .057])
        impact = thump(tail, rng.standard_normal(len(tail))) * gain
        put(track, step, impact)
        put(track, step + .057, impact * .21)
    for at in (11.25, 13.67):
        put(track, at, thump(tail, rng.standard_normal(len(tail)), heavy=True) * .092)
    for at in (7.94, 14.0):
        put(track, at, raw[:len(tail)] * np.exp(-tail * 74) * .062)
    track += (time >= 7.94) * raw * .012
    return track


def timestamp(seconds):
    millis = round(seconds * 1000)
    return f"00:{millis // 60_000:02d}:{millis // 1000 % 60:02d},{millis % 1000:03d}"


def main(output):
    rng = np.random.default_rng(395)
    time = np.arange(DURATION * RATE) / RATE
    soundtrack = effects(rng, time)
    dialogue = np.zeros_like(time)
    subtitles = []
    with tempfile.TemporaryDirectory() as work:
        for index, (start, words) in enumerate(LINES):
            spoken = voice(words, index, Path(work))
            put(dialogue, start, spoken)
            stop = min(start + max(1.45, len(spoken) / RATE + .24), DURATION)
            subtitles.append(f"{index + 1}\n{timestamp(start)} --> {timestamp(stop)}\n{words}\n")
    per_frame = dialogue.reshape(DURATION * FPS, -1)
    rms = np.sqrt(np.mean(per_frame ** 2, axis=1))
    mouth = np.clip((rms - .012) * 6.3, 0, .9)
    envelope = np.convolve(mouth, [.17, .66, .17], mode="same")
    (output / "mouth.json").write_text(json.dumps(envelope.round(4).tolist()))
    (output / "Chapitre-395-Ouverture-Tour.en.srt").write_text("\n".join(subtitles))
    mix = np.clip((soundtrack + dialogue) * np.minimum(1, (DURATION - time) * 14), -.97, .97)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
        "-i", "pipe:0", "-c:a", "pcm_s16le", str(output / "sound.wav"),
    ], input=mix.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
