"""Conform the chapter 395–397 cut with a hard running-time cap of 25 minutes."""

from __future__ import annotations

import argparse
from dataclasses import replace
from decimal import Decimal
import importlib.util
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
SIBLING = Path(__file__).with_name("assemble-meteor-city-direction.py")
spec = importlib.util.spec_from_file_location("meteor_city_direction", SIBLING)
direction = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = direction
spec.loader.exec_module(direction)

DEFAULT_SOURCE = direction.DESTINATION
DEFAULT_OUTPUT = direction.MEDIA / "Meteor-City-Version-25-Minutes-Kokoro-EN.mp4"
SCENE_NOTES = Path(__file__).resolve().parents[1] / "demos/sarasa/version-longue/plans-25.json"
MAX_SECONDS = 25 * 60
FPS = direction.FPS

# These frame boundaries fall between spoken lines in the 17:41.50 master.
# The additional scene replaces the shortcut in the corresponding chapter.
# Each value gives the first excluded frame, first resumed frame and insert key.
SPLICE = {
    "La seconde cassette": (183, 416, "parvis", "L’entrée dans la nef"),
    "La première lecture": (157, 339, "langues", "L’avis du père Rizole"),
    "La panne de la projection": (112, 214, "gradins", "La panne de la projection"),
    "La veillée de Salassa": (212, 284, "retour", "La veillée de Salassa"),
}
OMIT = {"Sur le toit", "Le spectacle qui n’aura jamais lieu"}
INDIVIDUAL_INSERTS = {
    "Avant le premier enregistrement": "doublage",
    "Après la projection": "repetitions",
    "L’appel aux recherches": "recherche",
    "La veillée de Salassa": "tombe",
}


def source_chapters(path):
    act = -1
    for item in direction.probe(path)["chapters"]:
        title = item["tags"]["title"]
        if " / " in title:
            act += 1
            title = title.split(" / ", 1)[1]
        if not 0 <= act < len(direction.ACTS):
            raise ValueError(f"Unknown act for {title}")
        start = Decimal(item["start_time"])
        length = Decimal(item["end_time"]) - start
        yield direction.Chapter(title, act, start, length, path, path, start, path, start, graded=True)


def trim(chapter, frame_range, title):
    first, last = frame_range
    start = chapter.start + Decimal(first) / FPS
    length = Decimal(last - first) / FPS
    return replace(chapter, title=title, start=start, length=length, audio_start=start, subtitles_start=start)


def insert(folder, key, act):
    plan = json.loads(SCENE_NOTES.read_text(encoding="utf-8"))[key]
    path = folder / f"{key}.mp4"
    chapter = direction.excerpt(plan["title"], path, act)
    if chapter.length != plan["duration"]:
        raise ValueError(f"Unexpected duration for {path.name}")
    return chapter


def conform(source, folder):
    for chapter in source_chapters(source):
        title = chapter.title
        if title in OMIT:
            continue
        total = round(chapter.length * FPS)
        if title in SPLICE:
            first, last, key, resumed = SPLICE[title]
            lead = {"La panne de la projection": "Tokyoland",
                    "La veillée de Salassa": "Quitter la clairière"}.get(title, title)
            yield trim(chapter, (0, first), lead)
            yield insert(folder, key, chapter.act)
            yield trim(chapter, (last, total), resumed)
        elif title == "Le poids du choix":
            yield trim(chapter, (0, 322), "Le vote")
            yield trim(chapter, (1043, total), "La naissance de la Brigade")
        else:
            yield chapter
        if title in INDIVIDUAL_INSERTS:
            yield insert(folder, INDIVIDUAL_INSERTS[title], chapter.act)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--inserts", type=Path, default=direction.MEDIA / "version-25")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--cache", type=Path)
    parser.add_argument("--videotoolbox", action="store_true")
    parser.add_argument("--jobs", type=int, default=2)
    parser.add_argument("--check", action="store_true", help="Validate the edit and print its duration")
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error("Choose a separate output")
    chapters = list(conform(args.source.resolve(), args.inserts.resolve()))
    frames = sum(round(chapter.length * FPS) for chapter in chapters)
    duration = Decimal(frames) / FPS
    if not 0 < duration <= MAX_SECONDS:
        parser.error(f"Runtime {duration} s exceeds the film limit")
    print(f"{len(chapters)} chapters · {frames} frames · {duration:.3f} s", flush=True)
    if args.check:
        return
    if args.cache:
        args.cache.mkdir(parents=True, exist_ok=True)
    encoder = (["-c:v", "h264_videotoolbox", "-b:v", "3400k", "-allow_sw", "0"] if args.videotoolbox
               else ["-c:v", "libx264", "-threads:v", "3", "-preset", "veryfast", "-crf", "17"])
    direction.assemble(chapters, args.output, args.jobs, encoder, args.cache)
    print(args.output)


if __name__ == "__main__":
    main()
