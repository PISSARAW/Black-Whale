"""Render dialogue, room tone and selected original score for a feature insert."""

import json
from pathlib import Path
import subprocess
import sys

import numpy as np

from formation_395_flashback_sound import kokoro_renderer, timestamp
from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE, put

FPS = 24
ROOMS = {"room": (95, 1600, .029), "hall": (135, 2050, .047),
         "village": (104, 2640, .048), "forest": (190, 3100, .038),
         "rain": (420, 4700, .062)}


def ambience(entry, t, rng):
    low, high, gain = ROOMS[entry["bed"]]
    distant = bandpass(rng.normal(0, 1, len(t)), low, high)
    air = bandpass(rng.normal(0, 1, len(t)), 450, 4900)
    bed = distant * gain + air * (.012 + .008 * np.sin(.63 * t) ** 2)
    if "theme" in entry:
        name, source, start, duration, level = entry["theme"]
        music = cue_music(name, source, duration)
        local = t[:len(music)]
        contour = np.interp(local, [0, 1.65, duration - 2.4, duration], [0, level, level * .78, 0])
        if name == "Power Cleaners":
            music = bandpass(music, 176, 3800)
        put(bed, start, contour * music)
    if entry["bed"] in ("village", "forest", "rain"):
        for i, at in enumerate(np.arange(2.4, t[-1] - .8, .57)):
            phase = t[:round(RATE * .16)]
            grain = bandpass(rng.normal(0, 1, len(phase)), 142, 1800)
            step = .030 + .014 * np.sin(i * 2.17)
            put(bed, at, grain * step * np.sin(np.pi * phase / .16) ** 2)
    return bed


def dialogue(cues, duration):
    render = kokoro_renderer() if cues else None
    samples = duration * RATE
    cast = list(dict.fromkeys(row[0] for row in cues))
    mouths = np.zeros((duration * FPS, len(cast)), dtype=float)
    stereo = np.zeros((samples, 2))
    subtitles = []
    for i, (role, begin, end, words) in enumerate(cues, start=1):
        voice = render(dict(role=role, start=begin, end=end, text=words, speed=1.02))
        frame0 = round(begin * FPS)
        frames = voice[:len(voice) // (RATE // FPS) * (RATE // FPS)].reshape(-1, RATE // FPS)
        gain = np.clip(np.sqrt(np.mean(frames ** 2, axis=1)) * 8.5, 0, 1)
        ix = cast.index(role)
        mouths[frame0:frame0 + len(gain), ix] = np.round(gain, 3)
        pan = .11 * np.sin(ix * 1.6)
        for side in range(2):
            put(stereo[:, side], begin, voice * (.86 + (2 * side - 1) * pan))
        stop = min(end, begin + len(voice) / RATE + .12)
        subtitles.append(f"{i}\n{timestamp(begin)} --> {timestamp(stop)}\n{words}\n")
        print(f"{role} {len(voice) / RATE:.2f} s", flush=True)
    return stereo, mouths, subtitles


def main():
    key, output = sys.argv[1:]
    notes = Path(__file__).parent / "version-longue/plans-25.json"
    entry = json.loads(notes.read_text())[key]
    output = Path(output)
    length = entry["duration"]
    time = np.arange(length * RATE) / RATE
    rng = np.random.default_rng(14007 + sum(map(ord, key)))
    words, mouth, subtitles = dialogue(entry["lines"], length)
    air = ambience(entry, time, rng)
    words += air[:, None] * np.array([.92, 1.0])
    fade_in = np.minimum(time * 3, 1)
    fade_out = np.minimum((length - time) * 2, 1)
    signal = np.clip(words * (fade_in * fade_out)[:, None], -.94, .94)
    (output / "mouth.json").write_text(json.dumps(mouth.tolist()))
    (output / "feature.srt").write_text("\n".join(subtitles), encoding="utf-8")
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
        "-i", "pipe:0", "-c:a", "pcm_s16le", str(output / "feature.wav"),
    ], input=signal.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    main()
