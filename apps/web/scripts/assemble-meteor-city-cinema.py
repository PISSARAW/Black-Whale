"""Conform the cinematic Meteor City cut against the remix's exact frame grid."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
SIBLING = Path(__file__).with_name("assemble-meteor-city-direction.py")
spec = importlib.util.spec_from_file_location("meteor_city_direction", SIBLING)
direction = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = direction
spec.loader.exec_module(direction)
MEDIA = direction.MEDIA
NOTES = Path(__file__).resolve().parents[1] / "demos/sarasa/version-longue"
SOURCE = MEDIA / "Meteor-City-Version-25-Minutes-Nouveau-Mixage-Kokoro-EN.mp4"
DESTINATION = MEDIA / "Meteor-City-Version-Cinematographique-Kokoro-EN.mp4"
FPS = 24
RATE = 48000
OLD_GRADE = (
    "eq=contrast=1.023:saturation=1.048:gamma=1.011",
    "eq=contrast=1.036:saturation=1.041:gamma=1.009",
    "eq=contrast=1.032:saturation=1.020",
    "eq=contrast=1.038:saturation=.948:gamma=.997",
    "eq=contrast=1.031:saturation=.961:gamma=1.010",
    "eq=contrast=1.037:saturation=.975",
)
RETAKE_GRADE = {
    "nef": OLD_GRADE[0], "langues": OLD_GRADE[0], "prise-orange": OLD_GRADE[1],
    "gradins": OLD_GRADE[1], "portage": OLD_GRADE[4],
}
EVENTS = {
    "ruelle": ("street", [(2.4, "step", -.3), (3.15, "step", -.26), (3.6, "step", -.23),
                          (8.3, "step", .49), (8.9, "step", .38), (9.5, "step", .35),
                          (11.4, "cloth", -.1), (12.27, "step", -.09), (15.9, "step", .4),
                          (17.35, "step", -.38), (20.1, "cloth", .23)]),
    "crt": ("room", [(1.8,"step",-.4), (2.31,"step",-.35), (3.7,"cloth",.17), (4.38,"step",.34),
                     (6.4,"click",0), (12.57,"cloth",-.28), (18.35,"click",0)]),
    "seuil-toit": ("street", [(1.1,"step",.3),(1.63,"step",.23),(2.09,"step",-.29),(2.9,"cloth",-.3)]),
    "nuit": ("night", [(4.1,"click",.17),(7.7,"cloth",-.15),(8.2,"pencil",-.24),(9.08,"pencil",-.23),
                       (10.01,"pencil",-.19),(11.1,"pencil",-.22),(11.88,"pencil",-.18),(13.1,"pencil",-.15),
                       (13.58,"pencil",-.20),(14.26,"pencil",-.17),(15.65,"cloth",-.12),(22.55,"cloth",-.07)]),
    "chaise-occupee": ("room", [(3.2,"chair",-.32),(5.24,"step",-.24),(9.58,"cloth",.24),(17.65,"cloth",-.33),
                                (24.47,"step",-.2),(25.07,"step",-.26),(25.71,"step",-.35),(29.20,"cloth",-.43)]),
    "chaise-vide": ("room", [(3.17,"step",.3),(4,"step",.35),(4.65,"step",.2),
                             (5.45,"step",.12),(6.13,"step",-.04),(16.4,"cloth",.48)]),
    "seuil-nef": ("rain", [(3.78,"chair",.44),(5.9,"step",-.35),(6.18,"step",.28),(7.6,"step",-.3),
                           (8.4,"cloth",.38),(10.1,"step",.14),(12.3,"step",-.16),(14.4,"step",.13),
                           (16.15,"step",-.29),(16.7,"step",.22),(17.6,"cloth",-.2),(19.2,"step",.06)]),
}


def seconds(frames):
    return Decimal(frames) / FPS


def media_frames(path):
    tracks = direction.probe(path)["streams"]
    return int(next(track["nb_frames"] for track in tracks if track["codec_type"] == "video"))


def transition_audio(key, entry, path):
    import numpy as np

    length = entry["seconds"]
    rng = np.random.default_rng(4137 + entry["frame"])
    bed, hits = EVENTS[key]
    time = np.arange(length * RATE) / RATE
    noise = rng.normal(0, 1, (len(time), 2))
    texture = np.cumsum(noise, axis=0)
    # A short running integral keeps the air mobile and prevents DC drift.
    texture[91:] -= texture[:-91]
    exterior = bed in ("street", "rain")
    air = texture * (0.00155 if exterior else .00065)
    fizz = (noise - np.roll(noise, 1, axis=0)) * (.0040 if bed == "rain" else .00086)
    air += fizz
    air *= (.78 + .22 * np.sin(.47 * time + .19) ** 2)[:, None]
    if bed == "rain":
        air *= (1 - .68 * np.clip((time - 16) / 6, 0, 1))[:, None]
    if key == "crt":
        track = MEDIA / "music/Power Cleaners.wav"
        voice = direction.ffmpeg("-ss", 4, "-t", 12, "-i", track, "-af",
                                 "highpass=f=240,lowpass=f=2900", "-ac", 1, "-ar", RATE,
                                 "-f", "f32le", "-", capture=True)
        wave = np.frombuffer(voice, dtype="<f4")
        length_clip = len(wave)
        local = np.arange(length_clip) / RATE
        fade = np.interp(local,[0,.24,10.6,11.8,12],[0,1,.87,.45,0])
        base = round(6.4 * RATE)
        air[base:base+length_clip] += (wave * fade * .24)[:, None] * np.array([.78,1.08])
    for at, kind, pan in hits:
        span, decay, gain = {
            "step": (.27, 21, .044), "click": (.11, 72, .037), "pencil": (.16, 23, .017),
            "cloth": (.40, 10, .020), "chair": (.72, 7, .035),
        }[kind]
        local = np.arange(round(span*RATE)) / RATE
        grain = rng.normal(0,.52,len(local))
        if kind in {"step","chair"}:
            seed = 59 if kind == "step" else 140
            grain *= .55
            grain += .59*np.sin(2*np.pi*(seed - 14*local)*local)
        pulse = gain * grain * (1 - np.exp(-local * 410)) * np.exp(-local*decay)
        index = round(at * RATE)
        air[index:index+len(local)] += pulse[:, None] * np.array([1 - pan,1 + pan])
    air *= np.minimum(np.clip(time * 4,0,1), np.clip((length-time)*4,0,1))[:, None]
    raw = path.with_suffix(".f32")
    raw.write_bytes(air.astype("<f4").tobytes())
    direction.ffmpeg("-f","f32le","-ar",RATE,"-ac",2,"-i",raw,"-c:a","pcm_s16le",path)
    raw.unlink()


def old_chapters(source):
    act = -1
    for item in direction.probe(source)["chapters"]:
        title = item["tags"]["title"]
        if " / " in title:
            act += 1
            title = title.split(" / ", 1)[1]
        yield (round(Decimal(item["start_time"])*FPS), round(Decimal(item["end_time"])*FPS), title, act)


def conform(source, clips, scratch, *, check=False):
    base = list(old_chapters(source))
    total = base[-1][1]
    additions = json.loads((NOTES / "plans-40.json").read_text())
    retakes = json.loads((NOTES / "retakes-40.json").read_text())
    rendered_frames = total + sum(entry["seconds"] * FPS for entry in additions.values())
    if rendered_frames > 40 * 60 * FPS:
        raise ValueError(f"{seconds(rendered_frames)} seconds exceeds the 40-minute edit")
    edges = {time for start, end, _, _ in base for time in (start, end)}
    retake_boundaries = {}
    inserted = {}
    for key, entry in sorted(retakes.items(), key=lambda item: item[1]["frame"]):
        start = entry["frame"]
        end = start + entry["count"]
        if not (0 <= start < end <= total) or any(start < boundary < end for boundary in edges):
            raise ValueError(f"Retake overlaps a chapter boundary or another retake: {key}")
        retake_boundaries[start] = key
        edges.update((start, end))
    captions = direction.read_captions(source)
    for key, entry in additions.items():
        frame = entry["frame"]
        if not 0 <= frame < total:
            raise ValueError(f"Invalid frame for {key}")
        if any(start < seconds(frame)*1000 < end for start,end,_ in captions):
            raise ValueError(f"{key} interrupts spoken dialogue at {seconds(frame)}")
        edges.add(frame)
        inserted.setdefault(frame, []).append((key, entry))
    points = sorted(edges)
    chapters = []
    markers = []
    cursor = 0
    for start, end in zip(points, points[1:]):
        _, _, title, act = next(chapter for chapter in base if chapter[0] <= start < chapter[1])
        for key, entry in inserted.get(start, []):
            path = MEDIA / entry["existing"] if "existing" in entry else clips / f"{key}.mp4"
            count = entry["seconds"] * FPS
            sound = path
            if not check:
                if media_frames(path) != count:
                    raise ValueError(f"Wrong frame count for {key}")
                if "existing" not in entry:
                    sound = scratch / f"{key}.wav"
                    transition_audio(key, entry, sound)
            cue = direction.Cue(*entry["theme"], 6000) if "theme" in entry else None
            name = entry["title"]
            markers.append((cursor, name, act))
            chapters.append(direction.Chapter(name, act, Decimal(0), seconds(count), path, sound,
                                              Decimal(0), path, Decimal(0), cue=cue, graded=True))
            cursor += count
        if not markers or markers[-1][1] != title:
            markers.append((cursor,title,act))
        grade = OLD_GRADE[act]
        video = source
        origin = seconds(start)
        patch_key = retake_boundaries.get(start)
        if patch_key:
            patch = retakes[patch_key]
            if end - start != patch["count"]:
                raise ValueError(f"Unexpected split in {patch_key}")
            video = clips / f"{patch_key}.mp4"
            if not check and media_frames(video) != patch["count"]:
                raise ValueError(f"Wrong frame count for {patch_key}: {media_frames(video)}")
            origin = Decimal(0)
            grade = RETAKE_GRADE.get(patch_key, direction.ACTS[act].grade)
        chapters.append(direction.Chapter(title, act, origin, seconds(end-start), video, source,
                                          seconds(start), source, seconds(start), grade_override=grade))
        cursor += end-start
    assert cursor == rendered_frames
    return chapters, markers, inserted, captions, cursor


def write_metadata(folder, markers, inserted, captions, frames):
    metadata = [";FFMETADATA1", "title=Meteor City — Version cinématographique"]
    act = None
    for index,(start,title,current) in enumerate(markers):
        stop = markers[index+1][0] if index+1<len(markers) else frames
        if act != current:
            title = f"{direction.ACTS[current].title} / {title}"
            act = current
        metadata += ["[CHAPTER]","TIMEBASE=1/24000",f"START={start*1000}",f"END={stop*1000}",f"title={title}"]
    (folder/"chapters.txt").write_text("\n".join(metadata)+"\n")
    shifts = [(seconds(frame)*1000, sum(entry["seconds"]*1000 for _,entry in entries))
              for frame,entries in inserted.items()]
    subtitles = []
    for index,(start,stop,words) in enumerate(captions,1):
        offset = sum(delay for edge,delay in shifts if edge <= start)
        first,last = direction.timecode(start+offset),direction.timecode(stop+offset)
        subtitles.append(f"{index}\n{first} --> {last}\n{words}\n")
    (folder/"subtitles.srt").write_text("\n".join(subtitles),encoding="utf-8")


def picture(chapter, file, encoder):
    vf = ("fps=24,scale=1280:720:flags=lanczos,setsar=1,format=yuv420p,"
          + (chapter.grade_override or "null"))
    direction.ffmpeg("-filter_threads",1,"-ss",chapter.start,"-i",chapter.video,"-map","0:v:0",
                     "-an","-vf",vf,"-frames:v",round(chapter.length*FPS),*encoder,
                     "-bf",0,"-g",48,"-f","h264",file)


def soundtrack(source, chapters, inserted, folder):
    originals = [chapter for chapter in chapters if chapter.audio == source]
    transitions = iter(chapter for chapter in chapters if chapter.audio != source)
    span_end = originals[-1].audio_start + originals[-1].length
    inputs = ["-i",source]
    filters = []
    current = 0

    def original(first, last):
        begin, end = int(seconds(first)*RATE), round(seconds(last)*RATE)
        edge = 1536
        fades = (f",afade=in:start_sample=0:nb_samples={edge}" if first else "")
        fades += (f",afade=out:start_sample={end-begin-edge}:nb_samples={edge}"
                  if seconds(last) < span_end else "")
        filters.append(f"[0:a]atrim=start_sample={begin}:end_sample={end},asetpts=PTS-STARTPTS"
                       f"{fades}[a{len(filters)}]")

    def transition(chapter):
        index = inputs.count("-i")
        inputs.extend(["-i",chapter.audio])
        samples = round(chapter.length*RATE)
        main = f"[{index}:a]aformat=channel_layouts=stereo:sample_rates=48000,apad,atrim=end_sample={samples},asetpts=PTS-STARTPTS"
        output = "a" + str(len(filters))
        if chapter.cue:
            cue = chapter.cue
            inputs.extend(["-ss",cue.source_start,"-t",cue.length,"-i",MEDIA/"music"/f"{cue.title}.wav"])
            fade = max(0,cue.length-2)
            filters.append(f"{main}[dry{index}];[{index+1}:a]aformat=channel_layouts=stereo:sample_rates=48000,"
                           f"lowpass=f={cue.low_pass},volume={cue.volume},afade=t=in:d=1.6,"
                           f"afade=t=out:st={fade}:d=2,adelay={round(cue.start*1000)}:all=1[music{index}];"
                           f"[dry{index}][music{index}]amix=inputs=2:duration=first:normalize=0[{output}]")
        else:
            filters.append(f"{main}[{output}]")

    for frame, entries in sorted(inserted.items()):
        original(current,frame)
        for _ in entries:
            transition(next(transitions))
        current = frame
    original(current,round(span_end*FPS))
    tracks = "".join(f"[a{i}]" for i in range(len(filters)))
    filters.append(f"{tracks}concat=n={len(filters)}:v=0:a=1[audio]")
    audio = folder/"soundtrack.m4a"
    direction.ffmpeg(*inputs,"-filter_complex_threads",1,"-filter_complex",";".join(filters),"-map","[audio]",
                     "-c:a","aac","-b:a","256k","-movie_timescale",RATE,audio)
    return audio


def export(source, output, folder, chapters, inserted, jobs):
    """Stream ordered H.264 segments, retaining only a few temporary shots."""
    audio = soundtrack(source,chapters,inserted,folder)
    encoder = (["-c:v","h264_videotoolbox","-b:v","1800k","-allow_sw","0"] if sys.platform=="darwin"
               else ["-c:v","libx264","-preset","veryfast","-crf","20","-threads:v","3"])
    output.parent.mkdir(parents=True,exist_ok=True)
    pending = output.with_name("." + output.name + ".pending.mp4")
    mux = subprocess.Popen([
        "ffmpeg","-v","error","-nostdin","-y","-fflags","+genpts","-r","24","-f","h264","-i","pipe:0",
        "-i",str(audio),"-i",str(folder/"subtitles.srt"),"-f","ffmetadata","-i",str(folder/"chapters.txt"),
        "-map","0:v:0","-map","1:a:0","-map","2:s:0","-map_chapters","3","-map_metadata","3",
        "-c:v","copy","-c:a","copy","-c:s","mov_text","-video_track_timescale","24000",
        "-metadata:s:a:0","language=eng","-metadata:s:s:0","language=eng","-movflags","+faststart",str(pending),
    ],stdin=subprocess.PIPE)
    try:
        with ThreadPoolExecutor(max_workers=jobs) as pool:
            for start in range(0,len(chapters),jobs):
                group = chapters[start:start+jobs]
                tasks = [(pool.submit(picture,chapter,folder/f"part-{i}.h264",encoder), folder/f"part-{i}.h264")
                         for i,chapter in enumerate(group)]
                for chapter,(future,file) in zip(group,tasks):
                    future.result()
                    with file.open("rb") as stream:
                        shutil.copyfileobj(stream,mux.stdin,length=1024*1024)
                    file.unlink()
                    print(chapter.title,flush=True)
        mux.stdin.close()
        if mux.wait():
            raise RuntimeError("Unable to mux the film")
        pending.replace(output)
    finally:
        if mux.poll() is None:
            mux.kill()
            mux.wait()
        pending.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source",type=Path,default=SOURCE)
    parser.add_argument("--clips",type=Path,default=MEDIA/"cinema")
    parser.add_argument("--output",type=Path,default=DESTINATION)
    parser.add_argument("--jobs",type=int,default=3)
    parser.add_argument("--check",action="store_true")
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error("Choose a distinct output")
    with tempfile.TemporaryDirectory(prefix="meteor-cinema-sound-") as temp:
        chapters,markers,inserted,captions,frames = conform(args.source.resolve(),args.clips.resolve(),Path(temp),check=args.check)
        print(f"{frames} frames · {seconds(frames):.3f} s · {len(captions)} captions",flush=True)
        if args.check:
            return

        folder = Path(temp)
        write_metadata(folder,markers,inserted,captions,frames)
        export(args.source.resolve(),args.output,folder,chapters,inserted,args.jobs)
    streams = direction.probe(args.output)["streams"]
    video = next(track for track in streams if track["codec_type"] == "video")
    audio = next(track for track in streams if track["codec_type"] == "audio")
    if int(video["nb_frames"]) != frames or abs(Decimal(audio["duration"]) - seconds(frames)) >= seconds(1):
        raise ValueError("The exported soundtrack and picture do not conform to the frame grid")
    if [line[2] for line in direction.read_captions(args.output)] != [line[2] for line in captions]:
        raise ValueError("The exported subtitles differ from the original caption sequence")
    print(args.output)


if __name__ == "__main__":
    main()
