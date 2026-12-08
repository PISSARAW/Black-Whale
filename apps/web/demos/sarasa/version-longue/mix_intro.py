"""Rebuild the first 9,917 frames of Meteor City as a sample-exact stereo WAV.

Run with the project's Kokoro Python environment and FFmpeg. Optional cache
stores directed mono takes for this cut. The master supplies only the locked
chapter and subtitle timings. Score, rooms, dialogue and objects are rebuilt
independently so the source music and voices are never layered onto themselves.
"""

import argparse
from functools import lru_cache
import json
from pathlib import Path
import math
import os
import subprocess
import tempfile
import wave

import numpy as np

from mix_intro_voices import CHAPTERS, END_FRAME, FPS, FRAMES, HERE, RATE, flashback, voices
from formation_395_ranger_sound import bandpass, cue_music

MEDIA = HERE.parents[4] / "output" / "sarasa"
MASTER = MEDIA / "Meteor-City-Version-25-Minutes-Kokoro-EN.mp4"
PEAK = 10 ** (-3.15 / 20)


def put(stem, start, samples):
    origin = round(start * RATE)
    skip = max(0, -origin)
    origin = max(origin, 0)
    length = max(0, min(len(samples) - skip, len(stem) - origin))
    stem[origin:origin + length] += samples[skip:skip + length]


def stereo(signal, pan):
    return np.column_stack((signal * np.sqrt(1 - pan), signal * np.sqrt(1 + pan))).astype(np.float32)


def sound_filter(signal, low, high):
    return bandpass(signal, low, high).astype(np.float32)


def noise(rng, time, low, high):
    samples = sound_filter(rng.normal(0, 1, len(time)), low, high)
    return samples / max(.001, samples.std())


def pluck(rng, seconds, bands, clack=0):
    t = np.arange(round(seconds * RATE)) / RATE
    sound = noise(rng, t, *bands)
    if clack:
        sound = (.48 * sound + .60 * np.sin(2 * np.pi * clack * t) +
                 .28 * np.sin(2 * np.pi * clack * 1.71 * t))
    return sound * (1 - np.exp(-340 * t)) * np.exp(-7.3 / seconds * t)


def event(stem, at, sound, pan, gain):
    put(stem, at, stereo(sound, pan) * gain)


def echo(stem, voice, at, pan, reflections):
    for delay, room_pan, gain in reflections:
        event(stem, at + delay, voice, np.clip(pan * -.41 + room_pan, -.85, .85), gain)


CLOSE_ROOM = ((.018, -.18, .043), (.032, .21, .049),
              (.056, .20, .026), (.083, -.31, .023), (.145, .15, .012))
NAVE = ((.027, -.32, .036), (.044, .24, .056), (.071, -.37, .034),
        (.094, .42, .036), (.130, -.46, .027), (.176, .49, .022),
        (.225, -.04, .018), (.303, -.28, .012), (.386, .29, .007))
WALLS = ((.038, -.18, .042), (.083, .27, .019))
AIR = ()


def add_dialogue(timeline, chapters, lines, take_root, rng):
    scene = {chapter.name: chapter for chapter in chapters}
    origins = {}
    cursor = 0
    for chapter in chapters:
        origins[chapter.name] = cursor
        cursor += chapter.frames * FRAMES

    for line in lines:
        at = line.begin / RATE
        before = (line.begin - origins[line.chapter]) / RATE
        mode = scene[line.chapter].original
        take = np.load(take_root / f"{line.index:03d}.npy", allow_pickle=False)
        voice, pan, reflected, gain = perspective(line, mode, before, take)
        event(timeline, at, voice, pan, .96 * gain)
        if reflected:
            echo(timeline, sound_filter(voice, 165, 3670), at, pan, reflected)
        if line.index in (25, 28, 43, 53, 61, 90, 92, 93, 95, 97, 99):
            duration = .117 if line.index in (53, 90, 93, 97) else .083
            ts = np.arange(round(duration * RATE)) / RATE
            breath = noise(rng, ts, 600, 2840) * np.sin(np.pi * np.arange(len(ts)) / len(ts)) ** 1.75
            event(timeline, at - duration - .018, breath, pan, .0053 if line.index != 93 else .010)


def perspective(line, mode, at, voice):
    role = line.role
    pan = {"Sharl": -.12, "Paku": -.15, "Kuroro": .12, "Sheera": .19, "Salassa": -.08,
           "Franklin": -.11, "Uvô": -.20, "Phinks": -.14, "Rizole": .10}.get(role, 0.0)
    shelf = {"Uvô": (85, 5450), "Phinks": (151, 7450), "Paku": (109, 7550),
             "Kuroro": (98, 7220), "Salassa": (142, 8010), "Sheera": (128, 6490),
             "Rizole": (73, 6130), "Narrator": (76, 6550)}.get(role, (101, 7420))
    colour = sound_filter(voice, *shelf)
    reflection, gain = AIR, 1.01
    if mode == 1 and role == "Uvô":
        gain = .88 + .10 * (at >= 14.8)
        pan = -.31 + .12 * (at >= 14.8)
        colour = .65 * colour + .35 * sound_filter(voice, 190, 3100)
        reflection = WALLS
    if mode == 3 and role == "Phinks":
        pan, gain = (-.24, 1.03) if at < 15.3 else (.24, .91)
        if 13.4 <= at < 15.3:
            colour = .81 * colour + .19 * sound_filter(voice, 155, 3200)
            gain = .84
    if mode == 5 and role != "Narrator":
        reflection = NAVE
        gain = .91 if role == "Rizole" else .99
    if mode == 6 and role == "Rizole":
        reflection = NAVE
    if role in ("Narrator", "Nobunaga") and mode in (0, 5, 6):
        pan, gain = 0.0, .98
        reflection = AIR
    if mode in (7, 8, 12, "langues", "doublage") or (mode == 9 and at < 10.1) or (mode == 10 and at > 9.0):
        reflection = CLOSE_ROOM
    if mode == "langues":
        if at < 24.7:
            pan = .23 if role == "Kuroro" else -.18
        elif at < 40.1:
            pan = -.22 if role == "Kuroro" else .09
        else:
            pan = -.20 if role == "Kuroro" else .16
    if mode == "doublage":
        if role == "Salassa":
            pan, gain = -.065, 1.10
            colour += .15 * sound_filter(voice, 380, 4050)
            reflection = ((.023, .16, .025), (.059, -.17, .022))
        elif role == "Kuroro":
            pan = -.19 if at < 49 else .18
        elif role == "Paku":
            pan = .28 if at < 40 else -.16
        elif role == "Sheera":
            pan = .20
    if mode == 9 and role == "Paku" and 10.2 <= at <= 13.2:
        gain, pan = .95, -.28
        reflection = WALLS
    if line.projected:
        # The angled CRT is on camera left. A shorter speaker reflection keeps
        # the small box distinct from the voices in the room.
        filtered = sound_filter(voice, 360, 3180)
        colour = .46 * np.tanh(filtered * 2.15)
        pan, gain = -.42 if line.index == 52 else -.28, .73
        reflection = ((.023, .28, .057), (.047, .37, .029))
    if line.thought:
        reflection = AIR
        pan, gain = -.02, .94
    return colour, pan, reflection, gain


@lru_cache(maxsize=16)
def source_bed(number, reel_dir):
    reel = "discovery" if number in (8, 9) else "orange" if number == 12 else None
    original = os.environ.get("METEOR_POWER_CLEANERS_REEL")
    if reel:
        os.environ["METEOR_POWER_CLEANERS_REEL"] = str(reel_dir / f"{reel}.wav")
    try:
        air, objects = flashback.original_bed(number)
    finally:
        if original is None:
            os.environ.pop("METEOR_POWER_CLEANERS_REEL", None)
        else:
            os.environ["METEOR_POWER_CLEANERS_REEL"] = original
    return air.astype(np.float32), objects.astype(np.float32)


def prepare_reels(folder):
    cuts = {
        "discovery": (5, ((40.72, 42.47), (8.53, 11.53), (6.70, 8.45),
                          (40.83, 42.08), (8.96, 11.21))),
        "orange": (10, ((23.1, 33.1),)),
    }
    for key, (version, edit) in cuts.items():
        source = MEDIA / f"Mighty-Sweepin-Power-Cleaners-00-52.875-V{version}.mp4"
        parts = [subprocess.check_output([
            "ffmpeg", "-v", "error", "-ss", str(begin), "-i", str(source),
            "-t", str(end - begin), "-map", "0:a:0", "-ar", str(RATE), "-ac", "1",
            "-f", "f32le", "pipe:1",
        ]) for begin, end in edit]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                        "-ac", "1", "-i", "pipe:0", "-c:a", "pcm_f32le", str(folder / f"{key}.wav")],
                       input=b"".join(parts), check=True)


def cue(stem, title, offset, start, duration, level, high=5600):
    wash = cue_music(title, offset, duration)
    if not len(wash):
        raise ValueError(f"Missing theme {title}")
    t = np.arange(len(wash)) / RATE
    up = min(1.0, duration * .23)
    down = min(1.2, duration * .23)
    arc = np.interp(t, [0, up, duration - down, duration], [0, level, level, 0])
    wash = sound_filter(wash, 82, high) * arc
    event(stem, start, wash, -.015, 1.0)


def room_base(stem, t, rng, low, high, width):
    crossed = .76 * noise(rng, t, low, high)
    crossed += .082 * noise(rng, t, 470, 3430)
    a = .24 * noise(rng, t, low, high)
    b = .24 * noise(rng, t, low, high)
    stem += np.column_stack(((crossed + a) * width, (crossed + b) * width)).astype(np.float32)


def vhs(stem, rng, at, pan, size):
    click = pluck(rng, .160, (510, 4170), 878)
    event(stem, at, click, pan, .058 * size)
    event(stem, at + .047, pluck(rng, .19, (390, 2850), 416), pan * .88, .028 * size)
    t = np.arange(round(.34 * RATE)) / RATE
    jitter = noise(rng, t, 700, 5100) * (1 - np.exp(-74 * t)) * np.exp(-13 * t)
    event(stem, at + .063, jitter, pan, .016 * size)


def add_exterior(stem, t, rng):
    # The walk shown in the 57-second insert begins at wall-clock 13.0.
    # A cut to the graves at 34.0 interrupts the interior perspective.
    outside = np.interp(t, [0, 10.5, 23.8, 29, 34, 45.9, 47.1, 57],
                        [.018, .021, .014, .004, .017, .016, .003, .003])
    room_base(stem, t, rng, 65, 1710, outside)
    inside = np.interp(t, [0, 23.8, 28, 33.84, 34, 45.87, 45.9, 57],
                       [0, .001, .007, .007, 0, 0, .007, .008])
    room_base(stem, t, rng, 85, 820, inside)
    for i, at in enumerate(np.arange(13.13, 31.53, .53)):
        pan = -0.11 + .16 * math.sin(i * 1.77)
        inside_gate = float(np.clip((at - 23.8) / 5.2, 0, 1))
        step = pluck(rng, .25, (128, 1900), 146 if inside_gate > .2 else 0)
        gain = (.013 + .008 * math.sin(i * 1.43) ** 2) * (1 + .31 * inside_gate)
        event(stem, at, step, pan, gain)
        if inside_gate > .1:
            echo(stem, sound_filter(step, 145, 2800), at, pan,
                 ((.047, -.24, gain * .35), (.104, .31, gain * .15), (.180, -.12, gain * .11)))
    for at, level in ((3.51, .010), (16.6, .007), (22.14, .005), (40.79, .005)):
        t0 = np.arange(round(2.2 * RATE)) / RATE
        phase = np.sin(np.pi * t0 / 2.2) ** 2
        flutter = np.sin(2 * np.pi * (985 * t0 - 165 * t0 ** 2 + 5.6 * np.sin(8.5 * t0)))
        event(stem, at, flutter * phase, .50 - at / 55, level)
    hinge = pluck(rng, .65, (104, 1390), 136)
    event(stem, 26.3, hinge, -.39, .027)
    echo(stem, hinge, 26.3, -.39, ((.057, .32, .016), (.114, -.41, .010)))
    for at in (4.8, 6.42):
        ts = np.arange(round(3 * RATE)) / RATE
        bell = sum(gr * np.sin(2 * np.pi * f * ts) * np.exp(-dy * ts)
                   for f, gr, dy in ((147, .63, .78), (294, 1, 1.37), (415, .37, 2.06), (734, .13, 3.89)))
        event(stem, at, bell * (1 - np.exp(-ts * 100)), -.34, .021 if at == 4.8 else .012)
    for at, pan, strength in ((13.51, -.7, .015), (20.36, .44, .012), (42.37, -.53, .009)):
        event(stem, at, pluck(rng, .62, (580, 2940)), pan, strength)


def add_workshop(stem, t, rng, key, plans):
    room_base(stem, t, rng, 87, 1110, .010 if key == "langues" else .008)
    events = {
        "langues": ((7.45, -.21, 390, .018), (9.08, .12, 0, .016), (17.75, -.27, 0, .012),
                    (28.5, .15, 409, .018), (38.99, -.19, 0, .012), (48.5, -.11, 0, .010),
                    (54.53, -.13, 355, .020)),
        "doublage": ((.72, -.19, 0, .024), (2.34, .23, 276, .018), (7.94, -.20, 0, .022),
                     (10.13, -.09, 313, .021), (18.89, .17, 0, .012), (25.17, .27, 0, .016),
                     (38.81, -.12, 315, .016), (44.11, -.09, 0, .012),
                     (50.98, .16, 628, .030), (56.13, .14, 0, .021)),
    }
    for at, pan, pitch, gain in events[key]:
        foley = pluck(rng, .28 if pitch else .36, (300, 3850), pitch)
        event(stem, at, foley, pan, gain)
        echo(stem, foley, at, pan, ((.019, -.1, gain * .22), (.052, .20, gain * .09)))
    if key == "langues":
        vhs(stem, rng, 52.20, -.18, .62)
        event(stem, 56.11, pluck(rng, .40, (430, 3610)), .18, .017)
    if key == "doublage":
        vhs(stem, rng, 9.22, -.24, .51)
        vhs(stem, rng, 51.62, .31, .52)
        name, offset, start, length, level = plans[key]["theme"]
        cue(stem, name, offset, start, length, level * .87, 4620)
        # The recorder is already running under the first line. Brief contact
        # noise and a tiny motor note identify the object in the room.
        motor = np.sin(2 * np.pi * (48.35 * t + .039 * np.sin(2.2 * t)))
        curve = np.interp(t, [0, 9.21, 10.3, 11.75, 43.46, 45.31, 51.61, 52.42, 59.4, 60],
                          [0, 0, .017, .0041, .0039, .0005, .0005, .012, .006, .0010])
        stem += stereo(curve * (motor + .49 * np.sin(4 * np.pi * 48.35 * t)), .34)


def chapter_bed(chapter, plans, reel_dir, seed):
    time = np.arange(chapter.frames * FRAMES) / RATE
    stem = np.zeros((len(time), 2), dtype=np.float32)
    rng = np.random.default_rng(seed)
    mode = chapter.original
    if mode == "parvis":
        add_exterior(stem, time, rng)
    elif isinstance(mode, str):
        add_workshop(stem, time, rng, mode, plans)
    else:
        first = chapter.from_frame * FRAMES
        limit = first + len(time)
        air, objects = source_bed(mode, reel_dir)
        sliced = time + chapter.from_frame / FPS
        room_base(stem, time, rng, 70, 790 if mode in (5, 6, 7, 12) else 1840,
                  .006 if mode in (4, 5, 6, 7, 8, 12) else .011)
        stem += stereo(.61 * air[first:limit], -.045)
        pan = np.interp(sliced, [0, 2.2, 3.42, 4.95, 7.12, 14.3, 16.9, 18.1, 20],
                        [-.53, -.54, -.37, .18, .16, .07, .42, .56, .63]) if mode == 3 else 0.0
        if mode in (8, 12):
            pan = -.20
        stem += stereo(objects[first:limit] * (.83 if mode < 7 else .96), pan)
        if mode == 0:
            cue(stem, "La comète", 7.8, 10.5, 9.5, .18)
            vhs(stem, rng, 10.460, .20, 1.1)
            vhs(stem, rng, 12.425, -.19, .56)
        if mode == 1:
            cue(stem, "La comète", 17.30, 0, 8.0, .10)
        if mode == 3:
            cue(stem, "On joue dimanche", 8.0, 6.0, 13.4, .11)
        if mode == 4 and not first:
            vhs(stem, rng, 4.28, .05, .75)
        if mode == 5:
            cue(stem, "Les petites tombes", 3.0, 17.22, 2.78, .10)
        if mode == 6:
            cue(stem, "Le serment de l’Araignée", 8.0, 3.04, 13.65, .14, 3250)
        if mode == 7 and not first:
            cue(stem, "On joue dimanche", 21.0, 2.14, 4.40, .12, 4350)
        if mode == 8:
            vhs(stem, rng, .42, -.42, .66)
    width = min(round(.053 * RATE), len(time) // 2)
    if width:
        fade = np.linspace(.035, 1, width, dtype=np.float32)
        stem[:width] *= fade[:, None]
        stem[-width:] *= fade[::-1, None]
    return stem


def output_wave(output, waveform):
    assert len(waveform) == END_FRAME * FRAMES
    assert np.isfinite(waveform).all()
    # Protect a few stacked transients while keeping the dynamic relationships
    # across the entire block. The incoming master will be measured as one cut.
    threshold = .585
    magnitude = np.abs(waveform)
    overload = magnitude > threshold
    waveform[overload] = np.sign(waveform[overload]) * (
        threshold + (PEAK - threshold) * np.tanh((magnitude[overload] - threshold) / (PEAK - threshold)))
    peak = float(np.max(np.abs(waveform)))
    db = 20 * math.log10(peak)
    pending = output.with_name(f".{output.name}.{os.getpid()}.part")
    try:
        with wave.open(str(pending), "wb") as target:
            target.setparams((2, 2, RATE, 0, "NONE", ""))
            target.writeframes(np.rint(waveform * 32767).astype("<i2").tobytes())
        pending.replace(output)
    finally:
        pending.unlink(missing_ok=True)
    print(f"{output} · {len(waveform)} samples · {db:.2f} dBFS", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, default=MASTER)
    parser.add_argument("--output", type=Path, default=Path("/tmp/meteor-mix25/intro.wav"))
    parser.add_argument("--take-cache", type=Path)
    args = parser.parse_args()
    if args.master.resolve() == args.output.resolve():
        parser.error("Choose a WAV path separate from the source master")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="meteor-intro-") as work:
        scratch = Path(work)
        take_root = args.take_cache if args.take_cache is not None else scratch / "takes"
        lines = voices(args.master, take_root)
        plans = json.loads((HERE / "plans-25.json").read_text())
        prepare_reels(scratch)
        stem = np.zeros((END_FRAME * FRAMES, 2), dtype=np.float32)
        cursor = 0
        for i, chapter in enumerate(CHAPTERS):
            bed = chapter_bed(chapter, plans, scratch, 62581 + i)
            stem[cursor:cursor + len(bed)] = bed
            cursor += len(bed)
        assert cursor == len(stem)
        add_dialogue(stem, CHAPTERS, lines, take_root, np.random.default_rng(62580))
        output_wave(args.output, stem)


if __name__ == "__main__":
    main()
