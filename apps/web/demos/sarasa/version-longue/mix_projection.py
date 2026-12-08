"""Rebuild the projection arc in English against the locked 25-minute picture."""

from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

import numpy as np

HERE = Path(__file__).resolve().parent
SARASA = HERE.parent
REPO = SARASA.parents[3]
sys.path.insert(0, str(SARASA))
from formation_395_flashback_sound import kokoro_renderer, original_bed, source_lines
from formation_395_feature_sound import ambience as insert_ambience
from formation_395_ranger_sound import bandpass, cue_music
from formation_395_tour_sound import RATE

FPS = 24
PER_FRAME = RATE // FPS
FIRST_FRAME = 9917
LAST_FRAME = 21479
SOURCE = REPO / "output/sarasa/Meteor-City-Version-25-Minutes-Kokoro-EN.mp4"


@dataclass(frozen=True)
class Scene:
    name: str
    native: int | str
    first: int
    end: int

    @property
    def samples(self):
        return (self.end - self.first) * PER_FRAME

    @property
    def offset(self):
        return self.first / FPS


SCENES = (
    Scene("day", 13, 0, 480), Scene("cookies", 14, 0, 480),
    Scene("projector", 15, 0, 480), Scene("tokyoland", 16, 0, 112),
    Scene("recognition", "gradins", 0, 1536), Scene("breakdown", 16, 214, 480),
    Scene("microphone", 17, 0, 480), Scene("resumption", 18, 0, 480),
    Scene("mission", 19, 0, 480), Scene("finale", 20, 0, 480),
    Scene("courtyard", 21, 0, 1200), Scene("rehearsal", "repetitions", 0, 1488),
    Scene("beginnings", 22, 0, 1200), Scene("dream", 23, 0, 1200),
    Scene("absence", 24, 0, 1200),
)

PLANS = json.loads((HERE / "plans-25.json").read_text(encoding="utf-8"))
FITTER = re.compile(r"(\d\d):(\d\d):(\d\d),(\d{3}) --> (\d\d):(\d\d):(\d\d),(\d{3})")


def captions(master):
    text = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(master), "-map", "0:s:0", "-f", "srt", "pipe:1"],
        text=True,
    )
    for block in re.split(r"\n\s*\n", text.strip()):
        parts = block.splitlines()
        match = FITTER.fullmatch(parts[1])
        values = [int(value) for value in match.groups()]
        start, stop = [
            3600 * hour + 60 * minute + second + milliseconds / 1000
            for hour, minute, second, milliseconds in (values[:4], values[4:])
        ]
        yield " ".join(parts[2:]), start, stop


def phrase_clock(master):
    available = tuple(captions(master))
    cursor = FIRST_FRAME / FPS
    result = {}
    for scene in SCENES:
        items = (source_lines(scene.native) if isinstance(scene.native, int) else
                 [dict(role=role, start=start, end=end, text=text, speed=1.02)
                  for role, start, end, text in PLANS[scene.native]["lines"]])
        cues = []
        for native in items:
            local = native["start"] - scene.offset
            if not 0 <= local < scene.samples / RATE:
                continue
            text = native.get("caption", native["text"])
            target = cursor + local
            matches = [(begin, stop) for words, begin, stop in available
                       if words == text and abs(begin - target) < .02]
            if len(matches) != 1:
                raise ValueError(f"{scene.name} at {target:.3f}: expected timed caption for {text!r}")
            stop = min(matches[0][1] - cursor, scene.samples / RATE)
            if stop <= local:
                raise ValueError(f"Empty cue for {text!r}")
            cues.append((native, local, stop))
        result[scene.name] = cues
        cursor += scene.samples / RATE
    assert round(cursor * FPS) == LAST_FRAME
    return result


# Changes are small enough to stay close to the already animated mouth motion.
DIRECTION = {
    ("day", "Salassa"): 1.025,
    ("projector", "Paku"): .979,
    ("recognition", "Sharl"): .972,
    ("recognition", "Phinks"): 1.025,
    ("breakdown", "AudienceChild"): .975,
    ("microphone", "Kuroro"): .975,
    ("microphone", "Uvô"): 1.025,
    ("microphone", "KuroroYellow"): 1.025,
    ("resumption", "KuroroBlue"): .983,
    ("mission", "KuroroGraffino"): .972,
    ("courtyard", "SalassaUvo"): 1.037,
    ("courtyard", "Uvô"): .979,
    ("rehearsal", "Paku"): .982,
    ("beginnings", "Machi"): .980,
    ("dream", "Uvô"): .976,
    ("dream", "Salassa"): 1.018,
    ("absence", "Guardian"): .976,
    ("absence", "Kuroro"): .980,
}

render_take = None


def init_voice():
    global render_take
    render_take = kokoro_renderer()


def take_key(cue, speed):
    raw = json.dumps([cue, speed], sort_keys=True, ensure_ascii=False).encode()
    return hashlib.sha256(raw).hexdigest()[:20] + ".npy"


def synthesize(job):
    path, cue, speed = job
    if not path.exists():
        attempt = {**cue, "speed": cue["speed"] * speed}
        try:
            take = render_take(attempt)
        except ValueError:
            if speed == 1:
                raise
            take = render_take(cue)
        with tempfile.NamedTemporaryFile(dir=path.parent, suffix=".npy", delete=False) as handle:
            np.save(handle, take)
        Path(handle.name).replace(path)
        print(f'{cue["role"]} · {len(take) / RATE:.2f} s · {cue["text"]}', flush=True)


REACTIONS = [
    dict(role="AudienceChild", start=0, end=1.48, text="Oh!", speed=.94),
    dict(role="SecondSpectator", start=0, end=1.23, text="Ah!", speed=1.09),
    dict(role="Sharl", start=0, end=1.30, text="Whoa!", speed=1.03),
    dict(role="Feitan", start=0, end=1.20, text="Uh!", speed=.91),
    dict(role="Salassa", start=0, end=1.30, text="Ha ha!", speed=1.17),
]


def voice_path(cache, scene, cue):
    speed = DIRECTION.get((scene, cue["role"]), 1.0)
    return cache / take_key(cue, speed), speed


def prepare_voices(clock, cache, workers):
    jobs = {}
    for scene, cues in clock.items():
        for cue, _, _ in cues:
            path, speed = voice_path(cache, scene, cue)
            if not path.is_file():
                jobs[path] = path, cue, speed
    for cue in REACTIONS:
        path, speed = voice_path(cache, "", cue)
        if not path.is_file():
            jobs[path] = path, cue, speed
    print(f"{len(jobs)} prises Kokoro à produire", flush=True)
    if jobs:
        with ProcessPoolExecutor(max_workers=workers, initializer=init_voice) as pool:
            list(pool.map(synthesize, jobs.values(), chunksize=1))


# Positional bias and tone at the listener, independently of the Kokoro casting.
CAST_MIX = {
    "Kuroro": (.13, 1.00, 5950), "Paku": (-.15, .95, 6050),
    "Uvô": (-.22, 1.00, 5050), "Salassa": (.17, .99, 7100),
    "Sharl": (-.32, .91, 6650), "Phinks": (.29, .95, 5850),
    "Franklin": (-.28, .96, 4780), "Sheera": (.23, .95, 6500),
    "Feitan": (.30, .90, 5150), "Machi": (-.25, .92, 5620),
    "Nobunaga": (.33, .95, 5300), "Rizole": (-.15, .95, 5720),
    "KuroroYellow": (-.11, 1.03, 6950), "KuroroBlue": (-.11, .96, 5820),
    "KuroroGraffino": (-.11, .97, 4970), "SalassaUvo": (.18, 1.00, 6530),
    "AudienceChild": (-.41, .96, 6050), "SecondSpectator": (.43, .95, 5250),
    "Driver": (.30, .89, 3810), "Companion": (-.25, .87, 3900),
    "Guardian": (-.14, .92, 5510),
}
AUDIENCE = {"AudienceChild", "SecondSpectator"}
HALL = {"projector", "tokyoland", "recognition", "breakdown", "microphone", "resumption",
        "mission", "finale", "beginnings"}
WORK = {"rehearsal", "beginnings", "dream", "absence"}
REACTION_WAVES = {
    "day": [(7.58, 1.15, .054, "smile"), (10.12, 1.36, .061, "smile")],
    "cookies": [(9.62, 1.1, .052, "smile"), (11.91, 1.98, .075, "smile")],
    "projector": [(8.06, 1.64, .057, "smile"), (18.72, 1.28, .068, "joy")],
    "tokyoland": [(.17, 1.4, .075, "joy")],
    "recognition": [(5.20, 2.18, .065, "joy"), (12.52, 2.95, .070, "joy"),
                    (20.55, 1.56, .059, "wonder"), (26.14, 1.72, .060, "wonder"),
                    (33.77, 1.42, .061, "wonder"), (40.11, 1.23, .060, "smile"),
                    (47.16, 2.10, .055, "smile"), (56.1, 2.42, .047, "smile")],
    "breakdown": [(1.18, 1.06, .058, "smile"), (3.03, 1.18, .038, "smile"),
                  (5.70, .92, .033, "worry"), (7.55, 1.51, .036, "worry")],
    "microphone": [(5.07, 1.35, .038, "worry"), (12.31, .56, .041, "wonder"),
                   (19.15, .84, .061, "smile")],
    "resumption": [(1.12, 1.48, .069, "wonder"), (8.85, 1.12, .055, "smile"),
                   (11.85, 1.27, .066, "wonder"), (18.93, 1.05, .073, "joy")],
    "mission": [(.35, 3.8, .048, "joy"), (7.86, 1.48, .074, "smile"),
                (13.94, 1.18, .051, "wonder"), (16.78, 1.81, .049, "worry")],
    "finale": [(3.94, 1.14, .068, "joy"), (7.53, 3.11, .088, "joy"),
               (10.34, 3.32, .103, "joy"), (13.53, 1.29, .070, "smile")],
    "courtyard": [(20.9, 1.49, .067, "smile"), (24.51, 1.35, .076, "smile"),
                  (35.4, 1.49, .037, "joy"), (41.09, 1.02, .039, "smile")],
    "rehearsal": [(22.96, 1.25, .044, "smile"), (34.13, 1.27, .045, "smile")],
    "beginnings": [(5.84, 2.20, .061, "joy"), (20.32, 1.29, .050, "smile"),
                   (47.95, 2.06, .044, "joy")],
    "dream": [(28.49, .92, .029, "smile")],
    "absence": [(38.34, 1.33, .024, "worry")],
}
REACTION_COLORS = {"joy": (0, 1, 2, 4), "wonder": (0, 1, 2),
                   "smile": (0, 4), "worry": (0, 3)}


def stereo_put(out, seconds, take, gain=1.0, pan=0.0):
    first = round(seconds * RATE)
    last = first + len(take)
    if first < 0:
        take = take[-first:]
        first = 0
    if last > len(out):
        take = take[:max(0, len(out) - first)]
        last = len(out)
    if first < last and len(take):
        out[first:last, 0] += take * gain * np.sqrt(1 - pan)
        out[first:last, 1] += take * gain * np.sqrt(1 + pan)


def trim_take(take, size, cut_through):
    if len(take) <= size:
        return take.copy()
    if cut_through:
        return take[:size].copy()
    speed = min(1.38, len(take) / size)
    processed = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "pipe:0", "-af", f"atempo={speed:.7f}", "-f", "f32le", "pipe:1"],
        input=take.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True,
    )
    return np.frombuffer(processed.stdout, dtype="<f4")[:size].copy()


def voice_source(cue, scene, begin):
    if cue.get("thought"):
        return "thought"
    if cue.get("projected"):
        return "tape"
    if cue.get("amplified") or cue["role"] == "Rizole" and (
        (scene == "projector" and begin > 7.5) or (scene == "day" and begin < 7)
    ):
        return "microphone"
    if scene == "absence" and 6.42 <= begin < 22.05:
        return "van"
    if cue["role"] in AUDIENCE or scene == "recognition":
        return "gallery"
    if scene == "microphone" and cue["role"] == "Uvô":
        return "balcony"
    if scene in WORK and (scene not in {"beginnings", "absence"} or
                          (scene == "beginnings" and begin > 8) or
                          (scene == "absence" and begin > 22)):
        return "workshop"
    if scene in HALL:
        return "hall"
    return "outdoors"


def line_shape(line, role, scene, begin):
    phase = np.linspace(0.0, 1.0, len(line), dtype=np.float32)
    lift = 1.0 + .066 * np.sin(np.pi * phase) - .053 * phase
    if role == "Kuroro" and (scene == "absence" or scene == "microphone" and begin < 14):
        lift = 1.01 - .21 * phase + .034 * np.sin(np.pi * phase)
    elif role == "Paku" and scene in {"projector", "rehearsal", "absence"}:
        lift = .92 + .16 * np.sin(np.pi * phase) - .05 * phase
    elif role == "Uvô" and scene == "courtyard" and begin > 43:
        lift = .95 + .11 * np.sin(np.pi * phase) - .035 * phase
    elif role == "Uvô" and scene == "dream":
        lift = .94 + .14 * np.sin(.93 * np.pi * phase) - .034 * phase
    elif role == "Salassa":
        lift = .95 + .11 * np.sin(np.pi * phase) + .043 * np.sin(2 * np.pi * phase)
    elif role == "KuroroGraffino":
        lift = .89 + .21 * np.sin(.76 * np.pi * phase)
    return line * lift


def put_voice(out, cue, line, scene, begin):
    role = cue["role"]
    pan, level, high = CAST_MIX[role]
    gain = .80 * level
    source = voice_source(cue, scene.name, begin)
    selected = bandpass(line, 72, high).astype(np.float32)
    line = line_shape(.77 * line + .23 * selected, role, scene.name, begin)
    if source == "tape":
        line = .49 * np.tanh(bandpass(line, 315, 3330) * 2.15)
        stereo_put(out, begin, line, gain * .94, -.075)
        stereo_put(out, begin + .078, line, .102, .39)
        return
    if source == "microphone":
        direct = .63 * line + .37 * bandpass(line, 215, 5660)
        direct = .56 * np.tanh(direct * 1.96)
        pan = -.16 if role == "Rizole" else -.10
        stereo_put(out, begin, direct, gain * 1.11, pan)
        echo = bandpass(direct, 255, 3050)
        for delay, weight, side in ((.046, .142, -.57), (.071, .156, .60), (.127, .071, .25)):
            stereo_put(out, begin + delay, echo, weight, side)
        if cue.get("group"):
            for delay, weight, side in ((.037, .22, -.45), (.109, .19, .49), (.159, .105, -.17)):
                stereo_put(out, begin + delay, direct, weight, side)
        return
    if source == "thought":
        stereo_put(out, begin, bandpass(line, 114, 6640), gain * .92, 0.03)
        return
    if source == "van":
        stereo_put(out, begin, line, gain * .69, pan)
        stereo_put(out, begin + .029, bandpass(line, 260, 2310), .129, -pan)
        return
    if source in {"gallery", "balcony"}:
        color = bandpass(line, 165, high if source == "gallery" else 3600)
        direct = .32 * line + .68 * color
        stereo_put(out, begin, direct, gain * (.76 if source == "gallery" else .85), pan)
        for delay, weight, side in ((.043, .117, -pan), (.081, .114, pan * .47), (.153, .040, -pan * .71)):
            stereo_put(out, begin + delay, color, weight, side)
        if cue.get("group"):
            for delay, weight, side in ((.032, .173, .58), (.075, .193, -.51), (.115, .121, .18),
                                        (.176, .099, -.34)):
                stereo_put(out, begin + delay, color, weight, side)
        return
    room = source in {"workshop", "hall"}
    stereo_put(out, begin, line, gain if room else gain * .98, pan)
    if room:
        wall = bandpass(line, 200, 3580)
        stereo_put(out, begin + .034, wall, .062, -.35)
        stereo_put(out, begin + .059, wall, .074 if source == "hall" else .053, .28)
        stereo_put(out, begin + .118, wall, .033 if source == "hall" else .017, -.26)


def bed_for(scene, rng):
    n = scene.samples
    duration = n / RATE
    if isinstance(scene.native, str):
        plan = dict(PLANS[scene.native])
        t = np.arange(n) / RATE
        bed = insert_ambience(plan, t, rng)
    else:
        weather, objects = original_bed(scene.native)
        first = scene.first * PER_FRAME
        stop = scene.end * PER_FRAME
        bed = objects[first:stop] + .81 * weather[first:stop]
    assert len(bed) == n
    bed = np.array(bed, dtype=np.float32)
    side = bandpass(bed, 345, 3690).astype(np.float32)
    out = np.column_stack((bed * .61, bed * .64))
    stereo_put(out, .023, side, .032, -.65)
    stereo_put(out, .054, side, .065, .65)
    t = np.arange(n, dtype=np.float32) / RATE
    if scene.name == "dream":
        start = 43.25
        music = cue_music("Salassa", 2.8, 6.65)
        position = np.arange(len(music), dtype=np.float32) / RATE
        contour = np.interp(position, [0, 1.45, 5.0, 6.65], [0, 1, 1, 0])
        stereo_put(out, start, bandpass(music, 60, 4900) * contour, .32, .025)
    if scene.name in {"projector", "tokyoland", "recognition", "breakdown"}:
        absolute = t + scene.offset
        if scene.name == "projector":
            motor = np.interp(absolute, [0, 15.18, 15.31, 15.88, 20], [0, 0, .33, .9, .8])
        elif scene.name == "breakdown":
            motor = np.interp(absolute, [0, 13.99, 14.01, 17.70, 17.88, 20], [.73, .69, .65, .71, .0, .0])
        else:
            motor = np.interp(absolute, [0, 4, 10, max(duration, 10.1)], [.76, .52, .66, .52])
        signal = (.014 * np.sin(2 * np.pi * 86 * t + .26 * np.sin(2 * np.pi * .78 * t))
                  + .0045 * np.sin(2 * np.pi * 172 * t) + .006 * np.sin(2 * np.pi * 267 * t))
        stereo_put(out, 0, signal * motor, .78, .43)
    if scene.name == "breakdown":
        moment = 14.0 - scene.offset
        pulse = np.arange(round(.16 * RATE), dtype=np.float32) / RATE
        fracture = bandpass(rng.normal(0.0, .30, len(pulse)), 645, 4680)
        fracture *= np.exp(-pulse * 54) * (1 - np.exp(-pulse * 760))
        stereo_put(out, moment - .008, fracture, .055, -.08)
    return out


def add_crowd(out, scene, rng, voices):
    for start, duration, level, kind in REACTION_WAVES.get(scene.name, ()):
        palette = REACTION_COLORS[kind]
        for seat in range(10):
            # Leave two nearer voices legible; spread the rest over seats and delays.
            take = voices[palette[(seat + int(rng.integers(len(palette)))) % len(palette)]]
            lag = duration * (.048 + .58 * (seat / 9) ** 1.12) + rng.uniform(-.041, .095)
            scale = rng.uniform(.86, 1.23)
            time = np.arange(max(12, round(len(take) * scale)), dtype=np.float32) / scale
            sample = np.interp(time, np.arange(len(take)), take).astype(np.float32)
            sample = bandpass(sample, 170 + 20 * seat, 4660 - 216 * seat)
            pan = np.clip((-.73 + 1.46 * seat / 9) + rng.uniform(-.19, .18), -.91, .91)
            amplitude = level * rng.uniform(.85, 1.15) * (.66 if seat < 2 else .29)
            stereo_put(out, start + lag, sample, amplitude, pan)
            stereo_put(out, start + lag + .066 + .009 * seat, sample, amplitude * .29, -pan * .69)


def add_breaths(out, scene, cues, rng):
    if scene.name not in {"projector", "microphone", "courtyard", "rehearsal", "dream", "absence"}:
        return
    previous = 0.0
    for cue, begin, stop in cues:
        source = voice_source(cue, scene.name, begin)
        if begin - previous > .24 and cue["role"] in {"Kuroro", "Uvô", "Paku", "Salassa"} and source in {
            "workshop", "hall", "outdoors", "thought"
        }:
            count = round((.13 if cue["role"] != "Uvô" else .21) * RATE)
            noise = bandpass(rng.normal(0, 1, count), 630, 4140)
            envelope = np.sin(np.linspace(0, np.pi, count)) ** 1.9
            pan = CAST_MIX[cue["role"]][0]
            strength = .025 if scene.name in {"absence", "microphone"} else .014
            stereo_put(out, begin - count / RATE - .039, noise * envelope, strength, pan)
        previous = max(previous, stop)


def set_dynamics(stereo):
    # A single common bus contour leaves the level differences between scenes intact.
    drive = .97 * stereo
    threshold = .533
    ceiling = 10 ** (-3 / 20)
    width = ceiling - threshold
    magnitude = np.abs(drive)
    excess = np.maximum(0.0, magnitude - threshold)
    softened = np.minimum(magnitude, threshold) + width * np.tanh(excess / width)
    return softened * np.sign(drive)


def blend_scene(scene, cues, cache):
    rng = np.random.default_rng(10837 + sum(map(ord, scene.name)))
    room = bed_for(scene, rng)
    voices = np.zeros_like(room)
    for cue, begin, stop in cues:
        path, _ = voice_path(cache, scene.name, cue)
        take = np.load(path, allow_pickle=False)
        cut_through = stop == scene.samples / RATE and cue["end"] > scene.end / FPS
        size = round((stop - begin) * RATE)
        line = trim_take(take, size, cut_through)
        ramp = min(round(.008 * RATE), len(line) // 2)
        if ramp:
            line[:ramp] *= np.linspace(0, 1, ramp)
            line[-ramp:] *= np.linspace(1, 0, ramp)
        put_voice(voices, cue, line, scene, begin)
    fillers = [np.load(voice_path(cache, "", cue)[0], allow_pickle=False) for cue in REACTIONS]
    add_crowd(room, scene, rng, fillers)
    add_breaths(voices, scene, cues, rng)

    if scene.name == "breakdown":
        # Cut the broadcast on cue and allow a narrow bed of air until the picture fails.
        time = np.arange(len(room), dtype=np.float32) / RATE
        cut = 14.0 - scene.offset
        intact = np.interp(time, [0, cut -.04, cut + .09, cut + .52, cut + 1.22, len(room) / RATE],
                           [1, 1, .52, .69, .92, 1])
        room *= intact[:, None]
    # The onset of each utterance opens a small space in the background only.
    energy = np.mean(voices.reshape((-1, PER_FRAME, 2)) ** 2, axis=(1, 2))
    activity = np.clip((np.sqrt(energy) - .021) * 2.0, 0.0, .38)
    activity = np.convolve(activity, [.06, .16, .29, .28, .13, .06, .02], mode="same")
    activity = np.interp(np.arange(len(room)), np.arange(len(activity)) * PER_FRAME, activity)
    room *= (1 - activity[:, None]).astype(np.float32)
    room += voices
    edge = round(.009 * RATE)
    ramp = .5 - .5 * np.cos(np.linspace(0, np.pi, edge, dtype=np.float32))
    room[:edge] *= ramp[:, None]
    room[-edge:] *= ramp[::-1, None]
    return set_dynamics(room).astype("<f4")


def mix_projection(clock, cache, output):
    output.parent.mkdir(parents=True, exist_ok=True)
    expected = (LAST_FRAME - FIRST_FRAME) * PER_FRAME
    assert sum(scene.samples for scene in SCENES) == expected
    count = 0
    peak = 0.0
    args = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
            "-i", "pipe:0", "-c:a", "pcm_s24le", "-f", "wav"]
    with tempfile.NamedTemporaryFile(dir=output.parent, suffix=".wav", delete=False) as handle:
        temp = Path(handle.name)
    try:
        with subprocess.Popen([*args, str(temp)], stdin=subprocess.PIPE) as encoder:
            for scene in SCENES:
                mix = blend_scene(scene, clock[scene.name], cache)
                peak = max(peak, float(np.max(np.abs(mix))))
                count += len(mix)
                encoder.stdin.write(mix.tobytes())
                print(f"{scene.name} · {len(mix)} samples", flush=True)
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError("WAV encoding failed")
        if count != expected:
            raise ValueError(f"{count} samples instead of {expected}")
        temp.replace(output)
    finally:
        temp.unlink(missing_ok=True)
    print(f"{output} · {count} samples · {20 * np.log10(peak):.2f} dBFS", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=SOURCE)
    parser.add_argument("--output", type=Path, default=Path("/tmp/meteor-mix25/projection.wav"))
    parser.add_argument("--cache", type=Path, default=Path("/tmp/meteor-mix25/projection-takes"))
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument("--takes-only", action="store_true")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    clock = phrase_clock(args.source)
    prepare_voices(clock, args.cache, args.workers)
    if not args.takes_only:
        mix_projection(clock, args.cache, args.output)


if __name__ == "__main__":
    main()
