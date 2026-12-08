"""Master three aligned Meteor City mixes without re-encoding picture or captions."""

from __future__ import annotations

import argparse
from dataclasses import dataclass
import json
import re
from pathlib import Path
import subprocess
import tempfile

MEDIA = Path(__file__).resolve().parents[3] / "output" / "sarasa"
SOURCE = MEDIA / "Meteor-City-Version-25-Minutes-Kokoro-EN.mp4"
VIDEO = MEDIA / "Meteor-City-Version-25-Minutes-Nouveau-Mixage-Kokoro-EN.mp4"
AUDIO = MEDIA / "Meteor-City-Version-25-Minutes-Nouveau-Mixage-EN.m4a"
RATE = 48000
SAMPLES_PER_FRAME = 2000
LOUDNESS = -18.0
LIMIT = .755
BOUNDARIES = (0, 9917, 21479, 35206)
PARTS = ("intro.wav", "projection.wav", "deuil.wav")


@dataclass(frozen=True)
class Track:
    path: Path
    samples: int
    level: float


def ffmpeg(*args, capture=False, loglevel="error"):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", loglevel, "-y", *map(str, args)],
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
        check=True,
    )


def inspect(path):
    return json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-show_chapters", "-show_format", "-of", "json", str(path),
    ]))


def read_tracks(folder, levels):
    for i, (name, level) in enumerate(zip(PARTS, levels)):
        path = folder / name
        streams = inspect(path)["streams"]
        if len(streams) != 1 or streams[0]["codec_type"] != "audio":
            raise ValueError(f"{path.name} must contain a single audio track")
        source = streams[0]
        if source["channels"] != 2 or int(source["sample_rate"]) != RATE or source["time_base"] != f"1/{RATE}":
            raise ValueError(f"{path.name} must be 48 kHz stereo")
        expected = (BOUNDARIES[i + 1] - BOUNDARIES[i]) * SAMPLES_PER_FRAME
        actual = int(source["duration_ts"])
        if expected != actual:
            raise ValueError(f"{path.name} has {actual} samples, expected {expected}")
        yield Track(path, expected, level)


def joined_audio(tracks, output):
    filters = []
    inputs = []
    edge = 240
    for i, track in enumerate(tracks):
        inputs += ["-i", track.path]
        filters += [
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates={RATE}:channel_layouts=stereo,"
            f"volume={track.level}dB,afade=in:start_sample=0:nb_samples={edge},"
            f"afade=out:start_sample={track.samples-edge}:nb_samples={edge},asetpts=PTS-STARTPTS[a{i}]"
        ]
    intervals = "".join(f"[a{i}]" for i in range(len(tracks)))
    filters += [f"{intervals}concat=n={len(tracks)}:v=0:a=1,highpass=f=25:precision=f32[program]"]
    ffmpeg(*inputs, "-filter_complex", ";".join(filters), "-map", "[program]",
           "-c:a", "pcm_s24le", output)


def loudness(path):
    result = ffmpeg("-i", path, "-map", "0:a:0", "-af",
                    "ebur128=peak=true:framelog=verbose",
                    "-f", "null", "-", capture=True, loglevel="info")
    summary = result.stderr.decode(errors="replace").rsplit("Summary:", 1)[-1]
    result = {}
    for key, label in (("lufs", "I"), ("range_lu", "LRA"), ("true_peak_dbtp", "Peak")):
        measure = re.search(rf"^\s*{label}:\s*(-?\d+(?:\.\d+)?)", summary, re.MULTILINE)
        if not measure:
            raise ValueError(f"Unable to read loudness measurement for {path.name}")
        result[key] = float(measure[1])
    return result


def track_hash(path, specifier):
    return ffmpeg("-i", path, "-map", specifier, "-c", "copy", "-f", "hash", "-hash", "sha256", "-", capture=True).stdout


def verify(original, result):
    expected, actual = inspect(original), inspect(result)
    picture = next(stream for stream in actual["streams"] if stream["codec_type"] == "video")
    if int(picture["nb_frames"]) != BOUNDARIES[-1]:
        raise ValueError("Picture length changed during remux")
    if expected["chapters"] != actual["chapters"]:
        raise ValueError("Chapter markers changed")
    for specifier in ("0:v:0", "0:s:0"):
        if track_hash(original, specifier) != track_hash(result, specifier):
            raise ValueError(f"Packets changed in {specifier}")


def deliver(options):
    tracks = list(read_tracks(options.stems, options.levels))
    options.video.parent.mkdir(parents=True, exist_ok=True)
    options.audio.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="meteor-audio-", dir=options.video.parent) as temp:
        folder = Path(temp)
        joined = folder / "program.wav"
        audio = folder / "master.m4a"
        video = folder / "master.mp4"
        joined_audio(tracks, joined)
        before = loudness(joined)
        requested = LOUDNESS - before["lufs"]
        gain = max(-6, min(6, requested))
        ffmpeg("-i", joined, "-map", "0:a:0", "-af",
               f"volume={gain:.2f}dB,alimiter=limit={LIMIT}:level=0:attack=4:release=78:latency=1",
               "-ar", RATE, "-ac", "2", "-c:a", "aac", "-b:a", "320k",
               "-metadata:s:a:0", "language=eng", "-movie_timescale", RATE, "-movflags", "+faststart", audio)
        after = loudness(audio)
        track = inspect(audio)["streams"][0]
        total = BOUNDARIES[-1] * SAMPLES_PER_FRAME
        if abs(int(track["duration_ts"]) - total) > 1:
            raise ValueError("Master audio duration changed")
        ffmpeg("-i", options.source, "-i", audio, "-map", "0:v:0", "-map", "1:a:0", "-map", "0:s:0",
               "-map_metadata", "0", "-map_chapters", "0", "-c", "copy",
               "-metadata:s:a:0", "language=eng", "-metadata:s:a:0", "title=English · New mix",
               "-movflags", "+faststart", video)
        verify(options.source, video)
        video.replace(options.video)
        audio.replace(options.audio)
        report = {"input": before, "output": after, "gain_db": round(gain, 2),
                  "samples": total, "duration": total / RATE,
                  "video": str(options.video), "audio": str(options.audio)}
        if options.report:
            options.report.parent.mkdir(parents=True, exist_ok=True)
            options.report.write_text(json.dumps(report, indent=2) + "\n")
        print(json.dumps(report, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=SOURCE)
    parser.add_argument("--stems", type=Path, required=True)
    parser.add_argument("--video", type=Path, default=VIDEO)
    parser.add_argument("--audio", type=Path, default=AUDIO)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--levels", type=float, nargs=3, default=(0, 0, 0),
                        help="Constant trim in dB for each of the three delivered acts")
    args = parser.parse_args()
    destinations = {target.resolve() for target in (args.source, args.video, args.audio)}
    if len(destinations) != 3:
        parser.error("Use separate paths for the source, video output and audio output")
    deliver(args)


if __name__ == "__main__":
    main()
