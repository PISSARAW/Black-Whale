"""Grade and assemble the Meteor City direction cut from its checked chapter renders."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, replace
from decimal import Decimal
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

MEDIA = Path(__file__).resolve().parents[3] / "output" / "sarasa"
MASTER = MEDIA / "Meteor-City-Flashback-Montage-Kokoro-EN-Corrige.mp4"
DESTINATION = MEDIA / "Meteor-City-Montage-Realisation-Kokoro-EN.mp4"
FPS = 24


@dataclass(frozen=True)
class Act:
    title: str
    grade: str


ACTS = (
    Act("I · Le paradis des enfants abandonnés", "eq=saturation=1.075:gamma=1.025,lutyuv=u='clipval-3':v='clipval+3'"),
    Act("II · Le plus beau spectacle du monde", "eq=saturation=1.085:contrast=1.024:gamma=1.014,lutyuv=u='clipval-2':v='clipval+2'"),
    Act("III · Les derniers jours d’innocence", "eq=saturation=1.025:gamma=1.008,lutyuv=u='clipval-1':v='clipval+1'"),
    Act("IV · Le jour où le monde s’est arrêté", "eq=saturation=.84:gamma=.984,lutyuv=u='clipval+3':v='clipval-2'"),
    Act("V · Le deuil de l’innocence", "eq=saturation=.80:contrast=.99,lutyuv=u='clipval+2':v='clipval-1'"),
    Act("VI · La naissance des Araignées", "eq=saturation=.79:contrast=1.035:gamma=.99,lutyuv=u='clipval+3':v='clipval+1'"),
)


@dataclass(frozen=True)
class Cue:
    title: str
    source_start: float
    start: float
    length: float
    volume: float
    low_pass: int


# The original mix retains the diegetic Power Cleaners, On joue dimanche and
# Les petites tombes. These quotes occupy unscored moments.
REPRISES = {
    "Sur le toit": Cue("Salassa", 2.8, 4.9, 15.0, .34, 6100),
    "Le rêve de la troupe": Cue("Salassa", 2.8, 43.25, 6.65, .32, 4900),
    "Le poids du choix": Cue("Le serment de l’Araignée", 4.5, 43.5, 6.42, .20, 2940),
}


@dataclass(frozen=True)
class Chapter:
    title: str
    act: int
    start: Decimal
    length: Decimal
    video: Path
    audio: Path
    audio_start: Decimal
    subtitles: Path
    subtitles_start: Decimal
    cue: Cue | None = None
    graded: bool = False
    grade_override: str | None = None


def ffmpeg(*args, capture=False):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)],
        stdout=subprocess.PIPE if capture else None,
        check=True,
    ).stdout


def probe(path):
    return json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-show_chapters", "-of", "json", str(path),
    ]))


def existing_chapters(master):
    for index, item in enumerate(probe(master)["chapters"]):
        start = Decimal(item["start_time"])
        length = Decimal(item["end_time"]) - start
        # The source contains the preceding eight chapters before the discovery
        # segment, then the live show and post-screening reconciliation.
        act = sum(index >= cut for cut in (8, 22, 24, 28, 29))
        title = item["tags"]["title"]
        yield Chapter(title, act, start, length, master, master, start, master, start, REPRISES.get(title))


def duration_of(path):
    data = probe(path)
    stream = next(stream for stream in data["streams"] if stream["codec_type"] == "video")
    return Decimal(stream.get("duration", data["format"]["duration"]))


def replacement(chapter, path, *, replace_sound):
    frame_difference = abs(duration_of(path) - chapter.length) * FPS
    if frame_difference > Decimal(".51"):
        raise ValueError(f"{path.name} does not match the length of {chapter.title}")
    chapter = replace(chapter, start=Decimal(0), video=path)
    if replace_sound:
        cue = chapter.cue
        if chapter.title == "La trouvaille":
            # The replacement has the location bed. La comète waits until child height.
            cue = Cue("La comète", 2.0, 12.42, 7.5, .28, 5200)
        chapter = replace(chapter, audio=path, audio_start=Decimal(0),
                          subtitles=path, subtitles_start=Decimal(0), cue=cue)
    return chapter


def excerpt(title, path, act):
    measured = duration_of(path)
    length = Decimal(round(measured * FPS)) / FPS
    if length <= 0:
        raise ValueError(f"No video frames in {path}")
    return Chapter(title, act, Decimal(0), length, path, path, Decimal(0), path, Decimal(0), REPRISES.get(title))


def audio_filters(chapter, input_number):
    main = f"aresample=48000,apad,atrim=duration={chapter.length},asetpts=PTS-STARTPTS"
    cue = chapter.cue
    if not cue:
        return ["-map", f"{input_number}:a:0", "-af", main]
    delay = round(cue.start * 1000)
    fade_out = cue.length - 1.65
    return ["-filter_complex", (
        f"[{input_number}:a]{main}[scene];"
        f"[{input_number + 1}:a]aresample=48000,highpass=f=70,lowpass=f={cue.low_pass},"
        f"volume={cue.volume},afade=t=in:d=1.45,afade=t=out:st={fade_out}:d=1.65,adelay={delay}:all=1[theme];"
        "[scene][theme]amix=inputs=2:duration=first:normalize=0,"
        "alimiter=limit=.94:level=0:latency=1[audio]"
    ), "-map", "[audio]"]


def prepare_clip(chapter, output, encoder):
    inputs = ["-ss", chapter.start, "-i", chapter.video]
    input_number = int(chapter.audio != chapter.video or chapter.audio_start != chapter.start)
    if input_number:
        inputs += ["-ss", chapter.audio_start, "-i", chapter.audio]
    if chapter.cue:
        cue = chapter.cue
        inputs += ["-ss", cue.source_start, "-t", cue.length, "-i", MEDIA / "music" / f"{cue.title}.wav"]
    grade = ACTS[chapter.act].grade
    if chapter.title == "Les Clean Rangers" or chapter.title == "La victoire des Power Cleaners":
        # The projected colours are already deliberately saturated in the render.
        grade = "eq=saturation=1.028:contrast=1.012"
    if chapter.title == "Retour à la Comète":
        # The van appears after the cut outside, in a cooler space than the rehearsal.
        grade = ("eq=saturation=1.065:enable='lt(t,6.62)',lutyuv=u='clipval-2':v='clipval+2':enable='lt(t,6.62)',"
                 "eq=saturation=.89:enable='gte(t,6.62)',lutyuv=u='clipval+2':v='clipval-1':enable='gte(t,6.62)'")
    if chapter.title == "Le spectacle qui n’aura jamais lieu":
        grade = "eq=saturation=.90"
    if chapter.graded:
        grade = "null"
    if chapter.grade_override is not None:
        grade = chapter.grade_override
    picture = f"fps={FPS},scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,{grade},format=yuv420p"
    frames = round(chapter.length * FPS)
    ffmpeg("-filter_threads", "1", "-filter_complex_threads", "1", *inputs,
           "-map", "0:v:0", *audio_filters(chapter, input_number),
           "-map_chapters", "-1", "-map_metadata", "-1", "-vf", picture,
           "-t", chapter.length, "-frames:v", frames,
           *encoder,
           "-pix_fmt", "yuv420p", "-video_track_timescale", 24000,
           "-c:a", "pcm_s16le", "-ac", "2", "-ar", "48000", output)


def cached_clip(chapter, encoder, directory):
    sources = {chapter.video, chapter.audio}
    if chapter.cue:
        sources.add(MEDIA / "music" / f"{chapter.cue.title}.wav")
    inputs = [(str(path), path.stat().st_mtime_ns, path.stat().st_size) for path in sorted(sources)]
    key = hashlib.sha256(Path(__file__).read_bytes())
    key.update(repr((chapter, encoder, inputs)).encode())
    target = directory / (key.hexdigest() + ".mov")
    if not target.is_file():
        with tempfile.TemporaryDirectory(prefix="clip-", dir=directory) as temp:
            rendered = Path(temp) / "graded.mov"
            prepare_clip(chapter, rendered, encoder)
            rendered.replace(target)
    return target


def stage_clip(chapter, output, encoder, cache):
    if cache is None:
        prepare_clip(chapter, output, encoder)
    else:
        os.link(cached_clip(chapter, encoder, cache), output)


def milliseconds(stamp):
    hours, minutes, seconds, fraction = re.split("[,:]", stamp)
    return ((int(hours) * 60 + int(minutes)) * 60 + int(seconds)) * 1000 + int(fraction)


def timecode(ms):
    minutes, remainder = divmod(ms, 60_000)
    seconds, fraction = divmod(remainder, 1000)
    return f"{minutes // 60:02}:{minutes % 60:02}:{seconds:02},{fraction:03}"


def read_captions(path):
    if not any(track["codec_type"] == "subtitle" for track in probe(path)["streams"]):
        return []
    content = ffmpeg("-i", path, "-map", "0:s:0", "-f", "srt", "pipe:1", capture=True).decode()
    cues = []
    for block in re.split(r"\n\s*\n", content.strip()):
        if not block:
            continue
        _, times, *body = block.splitlines()
        start, stop = map(milliseconds, times.split(" --> "))
        cues.append((start, stop, "\n".join(body)))
    return cues


def write_metadata(folder, chapters):
    timestamp = Decimal(0)
    previous_act = None
    subtitles = []
    metadata = [";FFMETADATA1", "title=Meteor City — Montage de réalisation"]
    cue_lists = {}
    for chapter in chapters:
        start = round(timestamp * 1000)
        timestamp += chapter.length
        end = round(timestamp * 1000)
        title = chapter.title
        if previous_act != chapter.act:
            title = f"{ACTS[chapter.act].title} / {title}"
        previous_act = chapter.act
        metadata += ["[CHAPTER]", "TIMEBASE=1/1000", f"START={start}", f"END={end}", f"title={title}"]
        if chapter.subtitles not in cue_lists:
            cue_lists[chapter.subtitles] = read_captions(chapter.subtitles)
        base = round(chapter.subtitles_start * 1000)
        for appear, disappear, words in cue_lists[chapter.subtitles]:
            first = start + max(0, appear - base)
            last = start + min(end - start, disappear - base)
            if first < last:
                subtitles.append((first, last, words))
    (folder / "chapters.txt").write_text("\n".join(metadata) + "\n", encoding="utf-8")
    (folder / "subtitles.srt").write_text(
        "\n".join(f"{i}\n{timecode(start)} --> {timecode(end)}\n{words}\n"
                  for i, (start, end, words) in enumerate(subtitles, 1)), encoding="utf-8",
    )


def parse_target(value):
    name, separator, path = value.partition("=")
    if not separator or not name or not path:
        raise argparse.ArgumentTypeError("Use CHAPTER=PATH or TITLE=PATH")
    result = Path(path).expanduser().resolve()
    if not result.is_file():
        raise argparse.ArgumentTypeError(f"Media file does not exist: {result}")
    return name, result


def parse_insert(value):
    chapter, separator, target = value.partition("=")
    if not separator or not chapter.isdecimal():
        raise argparse.ArgumentTypeError("Use CHAPTER_INDEX=TITLE=PATH")
    title, path = parse_target(target)
    return int(chapter), title, path


def chapter_plan(args):
    clips = list(existing_chapters(args.master.resolve()))
    assignments = {}
    for replace_sound, options in ((False, args.picture), (True, args.replace)):
        for name, path in options:
            index = int(name) if name.isdecimal() else next(
                (i for i, chapter in enumerate(clips) if chapter.title == name), -1,
            )
            if not 0 <= index < len(clips) or index in assignments:
                raise ValueError(f"Unknown or repeated chapter: {name}")
            assignments[index] = (path, replace_sound)
    for index, (path, replace_sound) in assignments.items():
        clips[index] = replacement(clips[index], path, replace_sound=replace_sound)
    inserted = {}
    for index, title, path in args.insert:
        if not 0 <= index < len(clips):
            raise ValueError(f"Unknown insertion point: {index}")
        inserted.setdefault(index, []).append(excerpt(title, path, clips[index].act))
    opening = [excerpt(title, path, 0) for title, path in args.prepend]
    ending = [excerpt(title, path, len(ACTS) - 1) for title, path in args.append]
    for index, chapter in enumerate(clips):
        opening.extend(inserted.get(index, ()))
        opening.append(chapter)
    return opening + ending


def assemble(chapters, destination, jobs, encoder, cache=None):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="meteor-direction-", dir=destination.parent) as temp:
        folder = Path(temp)
        numbered = [(chapter, folder / f"clip-{i:02}.mov") for i, chapter in enumerate(chapters)]
        with ThreadPoolExecutor(max_workers=jobs) as pool:
            pending = [pool.submit(stage_clip, chapter, path, encoder, cache) for chapter, path in numbered]
            for (chapter, _), future in zip(numbered, pending):
                future.result()
                print(chapter.title, flush=True)
        write_metadata(folder, chapters)
        entries = [f"file '{path.name}'\nduration {chapter.length}" for chapter, path in numbered]
        (folder / "picture.ffconcat").write_text("ffconcat version 1.0\n" + "\n".join(entries) + "\n")
        ready = folder / "direction.mp4"
        ffmpeg("-f", "concat", "-safe", "1", "-i", folder / "picture.ffconcat",
               "-i", folder / "subtitles.srt", "-f", "ffmetadata", "-i", folder / "chapters.txt",
               "-map", "0:v:0", "-map", "0:a:0", "-map", "1:s:0", "-map_chapters", "2", "-map_metadata", "2",
               "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text",
               "-metadata:s:a:0", "language=eng", "-metadata:s:s:0", "language=eng",
               "-movflags", "+faststart", ready)
        ready.replace(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, default=MASTER)
    parser.add_argument("--output", type=Path, default=DESTINATION)
    parser.add_argument("--picture", action="append", type=parse_target, default=[], help="Replace picture only")
    parser.add_argument("--replace", action="append", type=parse_target, default=[], help="Replace a chapter including sound")
    parser.add_argument("--insert", action="append", type=parse_insert, default=[], help="Insert before a zero-based chapter index")
    parser.add_argument("--prepend", action="append", type=parse_target, default=[], help="Add an opening chapter")
    parser.add_argument("--append", action="append", type=parse_target, default=[], help="Add an ending chapter")
    parser.add_argument("--jobs", type=int, default=3)
    parser.add_argument("--cache", type=Path, help="Reuse graded clips for the same source and settings")
    parser.add_argument("--videotoolbox", action="store_true", help="Use the macOS hardware H.264 encoder")
    args = parser.parse_args()
    if args.output.resolve() == args.master.resolve():
        parser.error("Choose a separate output for the direction cut")
    chapters = chapter_plan(args)
    encoder = (["-c:v", "h264_videotoolbox", "-b:v", "3400k", "-allow_sw", "0"] if args.videotoolbox
               else ["-c:v", "libx264", "-threads:v", "3", "-preset", "veryfast", "-crf", "17"])
    if args.cache:
        args.cache.mkdir(parents=True, exist_ok=True)
    assemble(chapters, args.output, args.jobs, encoder, args.cache)
    print(args.output)


if __name__ == "__main__":
    main()
