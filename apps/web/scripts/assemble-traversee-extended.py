"""Insère les 180 plans animés par scène dans le montage de La Traversée."""

import argparse
import csv
import json
from pathlib import Path
import subprocess
import tempfile

ACTS = ("depart", "large", "arrivee")
FPS = 24
TAKE_SECONDS = 6
SCALE = "scale=1280:720:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p"
REC_709 = (
    "-color_range", "tv", "-colorspace", "bt709",
    "-color_trc", "bt709", "-color_primaries", "bt709",
)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *map(str, args)], check=True)


def video_frames(path):
    header = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=width,height,avg_frame_rate,nb_frames,duration", "-of", "json", str(path),
    ])
    stream = json.loads(header)["streams"][0]
    if (stream["width"], stream["height"], stream["avg_frame_rate"]) != (1280, 720, "24/1"):
        raise ValueError(f"{path.name} doit être en 1280 × 720 à 24 i/s")
    frames = int(stream["nb_frames"])
    if abs(float(stream["duration"]) - frames / FPS) > 0.00001:
        raise ValueError(f"Durée incohérente pour {path.name}")
    return frames


def read_plans(arguments):
    plans = []
    for act in ACTS:
        group = json.loads((arguments.demo / "extended" / f"{act}.json").read_text())
        if len(group) != 60:
            raise ValueError(f"{act} doit contenir 60 plans")
        plans.extend(group)
    if len({plan["id"] for plan in plans}) != 180:
        raise ValueError("Identifiants de plans dupliqués")
    anchors = [plan["anchor"] for plan in plans]
    if anchors != sorted(anchors) or not (0 <= anchors[0] <= anchors[-1] < 148):
        raise ValueError("Chronologie des plans invalide")
    for plan in plans:
        clip = arguments.clips.resolve() / f"{plan['id']}.mp4"
        if video_frames(clip) != TAKE_SECONDS * FPS:
            raise ValueError(f"{clip.name} doit durer {TAKE_SECONDS} secondes")
        plan["file"] = clip
        plan["seconds"] = TAKE_SECONDS
    return plans


def original_sections(arguments, staging):
    entries = json.loads((arguments.demo / "film.json").read_text())["shots"]
    lengths = [entry["seconds"] for entry in entries]
    if video_frames(arguments.source) != round(sum(lengths) * FPS):
        raise ValueError("Le montage source ne correspond pas au minutage des scènes")
    sections = []
    start = 0
    for index, length in enumerate(lengths, start=1):
        segment = staging / f"source-{index:02}.mp4"
        ffmpeg(
            "-ss", start, "-i", arguments.source, "-map", "0:v:0", "-an",
            "-frames:v", round(length * FPS), "-c:v", "libx264", "-threads", 3,
            "-preset", "ultrafast", "-profile:v", "baseline", "-crf", 17,
            "-vf", SCALE, *REC_709, segment,
        )
        if video_frames(segment) != round(length * FPS):
            raise ValueError(f"Tronçon original incomplet : {segment}")
        sections.append((start, start + length, {"file": segment, "seconds": length}))
        start += length
    return sections


def picture_sequence(sections, plans):
    sequence = []
    for start, end, source_clip in sections:
        inserted = [shot for shot in plans if start <= shot["anchor"] < end]
        # Le mouvement jusqu'au fondu d'origine conclut la traversée.
        if end == sections[-1][1]:
            sequence.extend([*inserted, source_clip])
        else:
            sequence.extend([source_clip, *inserted])
    return sequence


def write_cue_sheet(sequence, output):
    with output.open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file, delimiter="\t")
        writer.writerow(["plan", "debut_s", "fin_s", "ancre_source_s", "panneau", "titre"])
        seconds = 0
        for clip in sequence:
            if "id" in clip:
                writer.writerow([
                    clip["id"], f"{seconds:.3f}", f"{seconds + clip['seconds']:.3f}",
                    clip["anchor"], clip["panel"], clip["title"],
                ])
            seconds += clip["seconds"]


def concat_source(sequence):
    def entry(item):
        path = str(item["file"]).replace("'", "'\\''")
        return f"file '{path}'\nduration {item['seconds']}\n"

    return "".join(map(entry, sequence))


def write_chapters(path):
    path.write_text(
        ";FFMETADATA1\ntitle=Black Whale — La Traversée longue\n"
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND=401000\ntitle=Départ du port\n"
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=401000\nEND=802000\ntitle=Pleine mer et nuit\n"
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=802000\nEND=1228000\ntitle=Arrivée et horizon\n",
        encoding="utf-8",
    )


def encode(arguments, sequence, staging):
    playlist = staging / "plan.ffconcat"
    playlist.write_text(concat_source(sequence), encoding="utf-8")
    chapters = staging / "chapters.txt"
    write_chapters(chapters)
    target = arguments.output
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_suffix(".part.mp4")
    try:
        ffmpeg(
            "-f", "concat", "-safe", 0, "-i", playlist, "-i", chapters, "-map", "0:v:0",
            "-map_metadata", "1", "-map_chapters", "1", "-vf", SCALE,
            "-fps_mode", "passthrough", *REC_709, "-an", "-c:v", "libx264", "-preset", "veryfast", "-threads", 6,
            "-b:v", arguments.bitrate, "-maxrate", "2300k", "-bufsize", "4600k",
            "-movflags", "+faststart", partial,
        )
        if video_frames(partial) != round(sum(clip["seconds"] for clip in sequence) * FPS):
            raise ValueError("Durée du montage inattendue")
        partial.replace(target)
    finally:
        partial.unlink(missing_ok=True)
    write_cue_sheet(sequence, target.with_suffix(".tsv"))


def assemble(arguments):
    plans = read_plans(arguments)
    with tempfile.TemporaryDirectory(prefix="assemblage-traversee-") as directory:
        staging = Path(directory)
        sections = original_sections(arguments, staging)
        sequence = picture_sequence(sections, plans)
        print(f"{len(plans)} nouveaux plans, {sum(clip['seconds'] for clip in sequence):g} s", flush=True)
        encode(arguments, sequence, staging)
    print(arguments.output)


if __name__ == "__main__":
    web = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clips", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--demo", type=Path, default=web / "demos" / "black-whale-voyage")
    parser.add_argument("--source", type=Path, default=web / "static" / "voyage" / "la-traversee.mp4")
    parser.add_argument("--bitrate", default="700k")
    assemble(parser.parse_args())
