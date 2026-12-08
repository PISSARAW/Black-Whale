"""Assemble La Traversée V2 on macOS after rendering --film and --gangway."""
import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

WEB = Path(__file__).resolve().parents[1]
ROOT = WEB.parents[1]
OUTPUT = ROOT / "output" / "black-whale-manga"
LANDING = OUTPUT / "traversee-passerelle.mp4"
WITHOUT_YOU = ROOT / "output" / "without-you-opening"
CINEMA = WEB / "static" / "cinema-media"
RATE = 48_000
FPS = 24


def ffmpeg(*args):
    return subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", *map(str, args)])


def samples(source, start, duration, filters="anull", channels=2):
    raw = ffmpeg(
        "-ss", start, "-i", source, "-t", duration, "-af", filters,
        "-ar", RATE, "-ac", channels, "-f", "f32le", "pipe:1",
    )
    audio = np.frombuffer(raw, dtype="<f4").reshape(-1, channels)
    size = round(duration * RATE)
    return np.pad(audio[:size], ((0, max(0, size - len(audio))), (0, 0)))


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float32) / RATE


def ramp(time, start, end):
    progress = np.clip((time - start) / (end - start), 0, 1)
    return progress * progress * (3 - 2 * progress)


def event(mix, at, sound, pan=0):
    start = round(at * RATE)
    mix[start : start + len(sound)] += sound[:, None] * np.sqrt(
        np.array([(1 - pan) / 2, (1 + pan) / 2]),
    )


def impact(mix, rng, at, decay, volume, pitch, pan):
    time = clock(0.55)
    sound = ramp(time, 0, 0.008) * np.exp(-decay * time)
    texture = rng.normal(0, 1, len(time)) * 0.23 + np.sin(2 * np.pi * pitch * time)
    event(mix, at, volume * texture * sound, pan)


def score_escape(base, boat, rng):
    time = clock(9)
    steel = ramp(time, 2.38, 2.72)
    hall = (1 - 0.78 * ramp(time, 2.35, 2.85)) * (1 - ramp(time, 7.15, 8.95))
    music = WEB / "static" / "audio" / "melody-concert.mp3"
    clear = samples(music, 22, 9, "highpass=f=170,lowpass=f=5500", 1)[:, 0]
    distant = samples(music, 22, 9, "highpass=f=160,lowpass=f=770", 1)[:, 0]
    flute = (clear * (1 - steel) + distant * steel) / max(clear.std(), 0.03)
    mix = np.zeros((len(time), 2), dtype=np.float32)
    event(mix, 0, flute * 0.071 * hall * ramp(time, 0, 0.35), -0.24)
    air = samples(base, boat - 9, 9, "highpass=f=42,lowpass=f=390")
    mix += air * (0.25 + 0.58 * ramp(time, 7.45, 9))[:, None]
    for at, pitch, pan in [(2.72, 98, -0.3), (3.17, 107, 0.2), (3.61, 93, -0.25),
                           (4.10, 106, 0.32), (4.57, 91, -0.22)]:
        impact(mix, rng, at, 21, 0.081, pitch, pan)
    impact(mix, rng, 5.29, 34, 0.13, 420, 0.36)
    impact(mix, rng, 6.78, 8, 0.054, 78, -0.22)
    return mix


def score_lockdown(base, announcement, speech, rng):
    time = clock(4.75)
    mix = samples(base, announcement + 1.25, 4.75, "highpass=f=45,lowpass=f=460") * 0.34
    voice = samples(
        speech, 0, 3.48,
        "highpass=f=320,lowpass=f=2550,acompressor=threshold=0.11:ratio=3",
        1,
    )[:, 0]
    voice *= 0.09 / max(voice.std(), 0.02)
    event(mix, 0.18, voice, 0.13)
    event(mix, 0.24, voice * 0.19, -0.34)
    for at, pitch, pan in [(1.98, 137, 0.31), (2.31, 112, -0.13), (2.66, 94, 0.11)]:
        impact(mix, rng, at, 23, 0.056, pitch, pan)
    impact(mix, rng, 3.68, 11, 0.16, 95, 0.08)
    mix *= (1 - 0.22 * ramp(time, 3.75, 4.75))[:, None]
    return mix


def append_audio(blocks, audio):
    # De-click by ramping both sides of the splice while keeping picture sync.
    padding = round(0.022 * RATE)
    fade = ramp(clock(0.022), 0, (padding - 1) / RATE)[:, None]
    if blocks:
        blocks[-1][-padding:] *= 1 - fade
        audio[:padding] *= fade
    blocks.append(audio)


def render(base, target):
    timing = json.loads((WEB / "demos" / "black-whale-voyage" / "film.json").read_text())
    starts = {}
    duration = 0
    for shot in timing["shots"]:
        starts[shot["panel"]] = duration
        duration += shot["seconds"]
    boat = starts["383-sortie"]
    night_liner = starts["369-paquebot"]
    announcement = starts["416-annonce"]
    basin = starts["419-quai"]
    bridge = starts["419-passerelles"]
    bridge_end = starts["420-bassin"]
    night_grade = "eq=brightness=-0.022:saturation=0.85:gamma=0.98"
    cold_grade = "eq=brightness=0.022:saturation=0.85:gamma=1.07"
    without_you_picture = "crop=1920:860:0:110"
    silent_picture = "crop=960:426:0:58"
    cuts = [
        (base, 0, night_liner - 2, "null"),
        (base, night_liner, 2, "null"),
        (WITHOUT_YOU / "le-son-a-travers-l-acier.mp4", 0.20, 2.5, f"{without_you_picture},eq=saturation=0.9"),
        (WITHOUT_YOU / "l-escalier-se-deroule.mp4", 4.10, 2.5, f"{without_you_picture},{night_grade}"),
        (WITHOUT_YOU / "un-doigt-ouvre-tout-un-hangar.mp4", 0.15, 4, f"{without_you_picture},{night_grade}"),
        (base, boat, announcement + 2.25 - boat, "null"),
        (CINEMA / "morenas-game.mp4", 3.57, 2, cold_grade),
        (CINEMA / "silent-majority.mp4", 57.48, 2.75, f"{silent_picture},{cold_grade}"),
        (base, basin, bridge - basin, "null"),
        (LANDING, 0, bridge_end - bridge, "null"),
        (base, bridge_end, duration - bridge_end, "null"),
    ]
    frames = sum(round(seconds * FPS) for _, _, seconds, _ in cuts)
    rng = np.random.default_rng(383419)

    with tempfile.TemporaryDirectory(prefix="traversee-v2-", dir=OUTPUT) as folder:
        work = Path(folder)
        speech = work / "announcement.aiff"
        subprocess.run(
            ["say", "-v", "Jacques", "-o", str(speech), "Attention. Accès au pont royal suspendu."],
            check=True,
        )
        audio_blocks = []
        for audio in (
            samples(base, 0, boat - 4),
            score_escape(base, boat, rng),
            samples(base, boat, announcement + 2.25 - boat),
            score_lockdown(base, announcement, speech, rng),
            samples(base, basin, duration - basin),
        ):
            append_audio(audio_blocks, audio)
        mix = np.concatenate(audio_blocks)
        if len(mix) != round(frames * RATE / FPS):
            raise ValueError("Le montage image et le mix ont des durées différentes.")
        with wave.open(str(work / "mix.wav"), "wb") as track:
            track.setnchannels(2)
            track.setsampwidth(2)
            track.setframerate(RATE)
            track.writeframes((np.clip(mix, -0.96, 0.96) * 32767).astype("<i2").tobytes())

        playlist = []
        for index, (source, start, seconds, grade) in enumerate(cuts, start=1):
            name = f"cut-{index:02}.mp4"
            print(f"Plan de montage {index}/{len(cuts)} · {source.stem}", flush=True)
            framing = "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1"
            ffmpeg(
                "-ss", start, "-i", source, "-an", "-vf", f"fps={FPS},{grade},{framing}",
                "-frames:v", round(seconds * FPS), "-c:v", "libx264", "-preset", "fast",
                "-threads", 6, "-crf", 18, "-pix_fmt", "yuv420p", work / name,
            )
            playlist.append(f"file '{name}'")
        edits = work / "edits.txt"
        edits.write_text("\n".join(playlist) + "\n")
        export = work / "export.mp4"
        ffmpeg(
            "-f", "concat", "-safe", 1, "-i", edits, "-i", work / "mix.wav",
            "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "volume=-0.7dB",
            "-c:a", "aac", "-b:a", "224k",
            "-metadata", "title=Black Whale — La Traversée", "-movflags", "+faststart", export,
        )
        export.replace(target)
    print(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=OUTPUT / "black-whale-la-traversee.mp4")
    parser.add_argument("--output", type=Path, default=OUTPUT / "black-whale-la-traversee-v2.mp4")
    cli = parser.parse_args()
    render(cli.base, cli.output)
