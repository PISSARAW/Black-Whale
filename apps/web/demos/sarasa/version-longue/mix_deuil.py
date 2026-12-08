"""Rebuild the post-announcement 25-minute cut at its exact picture boundaries."""

from __future__ import annotations

import argparse
from dataclasses import dataclass
from functools import lru_cache
import hashlib
from importlib import import_module
import json
from pathlib import Path
import subprocess
import sys
from unittest.mock import patch
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[4]
MEDIA = REPO / "output" / "sarasa"
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE.parents[2] / "scripts"))

from formation_395_flashback_sound import source_lines
from formation_395_ranger_sound import bandpass, television_voice
from formation_395_voice_cast import CAST, PRONUNCIATIONS

RATE = 48_000
FRAME = 2_000
FIRST = 21479
END = 35206


@dataclass(frozen=True)
class Section:
    title: str
    frame: int
    end: int
    segment: int | None
    local_start: float = 0


SECTIONS = (
    Section("L’appel aux recherches", 21479, 22679, 25),
    Section("Météor City cherche Salassa", 22679, 24359, None),
    Section("La forêt sous la pluie", 24359, 25559, 26),
    Section("La découverte", 25559, 26759, 27),
    Section("Quitter la clairière", 26759, 26971, 28),
    Section("Le retour sous la pluie", 26971, 28651, None),
    Section("La veillée de Salassa", 28651, 29567, 28, 284 / 24),
    Section("Les fleurs et le silence", 29567, 31127, None),
    Section("Three Years", 31127, 32327, 29),
    Section("Le choix de la troupe", 32327, 33527, 30),
    Section("Le premier chef", 33527, 34727, 31),
    Section("Le vote", 34727, 35049, 32),
    Section("La naissance de la Brigade", 35049, 35206, 32, 1043 / 24),
)

# Per-role default perspective. Individual scenes further direct range and presence.
VOICE_PAN = {
    "Kuroro": .08, "Uvô": -.16, "Sharl": -.30, "Nobunaga": .21, "Phinks": -.29,
    "Rizole": .18, "Renkon": -.15, "Machi": .20, "Paku": -.25, "Guardian": .22,
    "AudienceChild": -.24, "SecondSpectator": .32, "Franklin": -.38,
}
BLEND = {"Renkon": ("bf_alice", .06), "Nobunaga": ("bm_george", .038)}

# Articulation modifiers by reference onset. Breath and gain still have their own lanes.
DELIVERY = {
    (25, 7.20): (.98, -.13, .86), (25, 14.68): (1.035, -.17, .91),
    (25, 21.93): (1.01, -.23, .79), (25, 25.57): (.96, -.29, .76),
    (25, 36.43): (1.04, -.32, 1.04), (25, 47.18): (.94, -.39, .87),
    (26, 26.49): (.92, -.22, .83), (26, 37.91): (.96, -.35, .89),
    (26, 47.54): (.94, -.24, .81),
    (27, 2.77): (.90, -.39, .68), (27, 33.24): (.91, -.33, .85),
    (27, 37.42): (.82, -.42, .69), (27, 41.37): (.86, -.46, .71),
    (27, 44.30): (.80, -.54, .69),
    (28, 4.81): (.86, -.42, .73), (28, 18.40): (.86, -.17, .72),
    (28, 32.76): (.97, -.14, .88), (28, 37.42): (.93, -.13, .81),
    (28, 40.75): (.91, -.11, .78), (28, 44.04): (.96, -.17, .86),
    (29, 4.88): (.96, -.27, .86), (29, 12.21): (1.04, -.33, 1.04),
    (29, 35.03): (.95, -.22, .89), (29, 38.80): (.97, -.24, .91),
    (30, 18.0): (.92, -.26, .79), (30, 22.66): (.91, -.24, .79),
    (30, 26.49): (.91, -.30, .88), (30, 29.47): (.93, -.32, .91),
    (30, 35.28): (.90, -.26, .81), (30, 38.30): (.91, -.29, .80),
    (30, 42.30): (.90, -.31, .75), (30, 45.09): (.96, -.37, .88),
    (31, 3.12): (.94, -.34, .84), (31, 15.46): (.93, -.30, .83),
    (31, 22.54): (.91, -.31, .82), (31, 28.74): (.94, -.45, .90),
    (31, 32.4): (.93, -.43, .91), (31, 37.42): (.93, -.49, .85),
    (32, 46.91): (.95, -1.02, .92),
}


# Sustained effort and release, independently of Kokoro's pitch and tempo.
TRAJECTORIES = {
    (25, 21.93): [(0, 1.05), (.41, 1.), (.79, .84), (1, .61)],
    (25, 25.57): [(0, 1.), (.61, .94), (.76, .77), (1, .62)],
    (27, 2.77): [(0, .62), (.25, .97), (.52, .81), (1, .53)],
    (27, 37.42): [(0, .79), (.28, .96), (.61, .91), (1, .64)],
    (27, 44.30): [(0, .79), (.31, .45), (.59, 1.06), (1, .71)],
    (28, 4.81): [(0, .87), (.42, 1.03), (.70, .91), (1, .68)],
    (28, 40.75): [(0, .88), (.60, 1.02), (1, .88)],
    (28, 44.04): [(0, .87), (.51, 1.05), (1, .77)],
    (30, 22.66): [(0, 1.), (.65, .92), (.86, .86), (1, .72)],
    (30, 29.47): [(0, .95), (.55, 1.01), (.76, .78), (1, .91)],
    (30, 38.30): [(0, .97), (.57, 1.), (.77, .87), (1, .60)],
    (31, 37.42): [(0, .92), (.44, .99), (.77, 1.04), (1, .79)],
}

# The locked subtitle time identifies the utterance and keeps its mouth timing.
def subtitle_cues(master):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(master), "-map", "0:s:0", "-f", "srt", "pipe:1",
    ]).decode().strip()
    def seconds(stamp):
        h, m, rem = stamp.split(":")
        return int(h) * 3600 + int(m) * 60 + float(rem.replace(",", "."))
    cues = []
    for block in raw.split("\n\n"):
        index, timing, *text = block.splitlines()
        a, b = map(seconds, timing.split(" --> "))
        if FIRST / 24 <= a < END / 24:
            cues.append((int(index), a, b, " ".join(text)))
    return cues


def manifest(master):
    probe = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_chapters", "-of", "json", str(master),
    ]))["chapters"]
    observed = [
        (entry["tags"]["title"].split(" / ")[-1], round(float(entry["start_time"]) * 24),
         round(float(entry["end_time"]) * 24))
        for entry in probe if round(float(entry["start_time"]) * 24) >= FIRST
    ]
    assert observed == [(s.title, s.frame, s.end) for s in SECTIONS], observed

    captions = subtitle_cues(master)
    notes = json.loads((HERE / "plans-25.json").read_text())
    mapped = []
    for section in SECTIONS:
        duration = (section.end - section.frame) / 24
        if section.title == "Météor City cherche Salassa":
            native = [dict(role=role, start=a, end=b, text=text, speed=1.)
                      for role, a, b, text in notes["recherche"]["lines"]]
        elif section.segment is not None:
            native = [line for line in source_lines(section.segment)
                      if section.local_start <= line["start"] < section.local_start + duration]
        else:
            native = []
        current = [caption for caption in captions
                   if section.frame / 24 - .001 <= caption[1] < section.end / 24 - .001]
        assert len(native) == len(current), (section.title, len(native), len(current))
        for line, (index, a, b, text) in zip(native, current):
            expected = section.frame / 24 + line["start"] - section.local_start
            assert text == line["text"] and abs(a - expected) < .0016, (index, a, expected, text, line)
            mapped.append((section, line, index, a, b))
    return mapped


def voice_director(section, line):
    role = line["role"]
    if section.segment is None:
        return {
            "Paku": (.92, -.19, .87), "Guardian": (.96, -.06, .82),
            "Franklin": (.94, -.27, .92), "Sharl": (.93, -.1, .95), "Nobunaga": (.96, -.24, .89),
        }[role]
    return DELIVERY.get((section.segment, line["start"]),
                        (.98, -.26, .92) if role == "Uvô" else (1., -.10, .95))


def stereo_filter(data, args, source_rate, channels=1):
    output = subprocess.run([
        "ffmpeg", "-v", "error", "-nostdin", "-f", "f32le", "-ar", str(source_rate),
        "-ac", str(channels), "-i", "pipe:0", "-af", args, "-f", "f32le", "-ar", str(RATE), "pipe:1",
    ], input=data.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(output, dtype="<f4").copy()


class Dialogue:
    def __init__(self, path):
        self.path = path
        self.path.mkdir(parents=True, exist_ok=True)
        self.engine = None

    @lru_cache(maxsize=None)
    def style(self, role):
        if self.engine is None:
            self.engine = import_module("compose-hisoka-chrollo-kokoro").load_kokoro()
        blend, _, _ = CAST[role]
        voice = sum(weight * self.engine.get_voice_style(name) for name, weight in blend.items())
        if role in BLEND:
            name, weight = BLEND[role]
            voice = voice * (1 - weight) + self.engine.get_voice_style(name) * weight
        return voice

    def render(self, section, line, index, limit):
        style = voice_director(section, line)
        role, text = line["role"], line["text"]
        key = repr((2, role, text, limit, style, line["speed"], BLEND.get(role))).encode()
        key = hashlib.sha256(key).hexdigest()[:14]
        file = self.path / f"{index}-{key}.npy"
        if file.is_file():
            return np.load(file)
        rate_change, pitch_adjust, energy = style
        _, pitch, pace = CAST[role]
        spoken = text
        for word, spelling in PRONUNCIATIONS.items():
            spoken = spoken.replace(word, spelling)
        policy = .135 if (section.segment == 27 and role == "Kuroro") else .094
        profile = self.style(role)
        raw, sr = self.engine.create(
            spoken, profile, speed=line["speed"] * pace * rate_change,
            lang="en-us", sentence_pause=policy, clause_pause=.071,
        )
        duration = len(raw) / sr
        sustain = max(.15, limit - .062)
        speed = float(np.clip(duration / sustain, .88, 1.39))
        raise_pitch = round(sr * 2 ** ((pitch + pitch_adjust) / 12))
        tempo = speed * sr / raise_pitch
        take = stereo_filter(raw, f"asetrate={raise_pitch},aresample=48000,atempo={tempo:.7f},highpass=f=82,lowpass=f=9400", sr)
        cap = int((limit - .015) * RATE)
        active = np.flatnonzero(np.abs(take) > np.max(np.abs(take)) * .05)
        if active[-1] > cap:
            stretch = (active[-1] + .02 * RATE) / cap
            take = stereo_filter(take, f"atempo={stretch:.7f}", RATE)
            if np.flatnonzero(np.abs(take) > np.max(np.abs(take)) * .07)[-1] > cap:
                raise RuntimeError(f"Voice spills beyond its locked interval: {index}, {text}")
        take = take[:cap]
        peak = np.max(np.abs(take))
        strong = take[np.abs(take) > peak * .08]
        rms = np.sqrt(np.mean(strong ** 2))
        take *= min(.166 * energy / rms, .58 * energy / peak)
        fade = min(round(.014 * RATE), len(take) // 3)
        take[:fade] *= np.linspace(0, 1, fade)
        take[-fade:] *= np.linspace(1, 0, fade)
        np.save(file, take)
        print(f"{index} · {role} · {len(take) / RATE:.3f}s", flush=True)
        return take


# No music from the original stereo master is used. Local effects functions
# contain a few synchronous tonal cues, which are silenced before rebuilding score.
BEDS = {
    25: ("search_call", "search_call_sound"), 26: ("forest_search", "forest_search_sound"),
    27: ("discovery", "discovery_sound"), 28: ("vigil", "vigil_sound"),
    29: ("three_years", "three_years_sound"), 30: ("troupe_decision", "troupe_decision_sound"),
    31: ("leadership", "leadership_sound"), 32: ("founding", "founding_sound"),
}


def original_effects(section):
    if section.segment is None:
        return None
    module, function = BEDS[section.segment]
    source = import_module("formation_395_" + module + "_sound")
    rng = np.random.default_rng(970395 + section.segment)
    clock = np.arange(50 * RATE) / RATE
    if hasattr(source, "cue_music"):
        with patch.object(source, "cue_music", lambda title, offset, duration: np.zeros(round(RATE * duration))):
            mono = getattr(source, function)(rng, clock)
    else:
        mono = getattr(source, function)(rng, clock)
    first, count = round(section.local_start * RATE), (section.end - section.frame) * FRAME
    return mono[first:first + count].astype(np.float32)


def curve(time, points):
    a, b = zip(*points)
    return np.interp(time, a, b).astype(np.float32)


def add(track, at, source):
    sample = round(at * RATE)
    first = max(0, sample)
    last = min(len(track), sample + len(source))
    if first < last:
        track[first:last] += source[first - sample:last - sample]


def ring(track, at, take, gain, pan):
    levels = np.sqrt([1 - pan, 1 + pan])
    sample_delay = abs(pan) * .00053
    add(track[:, 0], at + (sample_delay if pan > 0 else 0), take * gain * levels[0])
    add(track[:, 1], at + (sample_delay if pan < 0 else 0), take * gain * levels[1])


def field(rng, time, low, high, envelope, correlation):
    """Two free sides and the common reflected field give different near/far widths."""
    common = bandpass(rng.standard_normal(len(time)), low, high).astype(np.float32)
    sides = []
    for _ in range(2):
        apart = bandpass(rng.standard_normal(len(time)), low, high).astype(np.float32)
        sides.append((common * correlation + apart * np.sqrt(1 - correlation ** 2)) * envelope)
    return np.column_stack(sides)


def event(rng, dest, kind, at, duration, level, pan):
    t = np.arange(round(duration * RATE)) / RATE
    shape = np.sin(np.pi * t / duration)
    if kind == "breath":
        take = bandpass(rng.standard_normal(len(t)), 310, 3150) * shape ** 2
    elif kind == "step":
        heel = np.sin(2 * np.pi * (79 * t - 40 * t ** 2)) * (1 - np.exp(-t * 211)) * np.exp(-t * 25)
        water = bandpass(rng.standard_normal(len(t)), 370, 4090) * (1 - np.exp(-t * 173)) * np.exp(-t * 13)
        take = .38 * heel + .43 * water
    elif kind == "gutter":
        take = np.sin(2 * np.pi * (720 * t + 1300 * t ** 2)) * (1 - np.exp(-t * 245)) * np.exp(-t * 34)
    else:
        take = bandpass(rng.standard_normal(len(t)), 205, 3840) * shape ** 1.5
    ring(dest, at, take, level, pan)


def steps(rng, out, times, level, pan):
    for i, t in enumerate(times):
        event(rng, out, "step", t, .19 + .025 * (i % 3), level * (.84 + .25 * rng.random()),
              pan + .075 * (-1) ** i)


def remove_cut_edge(part, seconds=.045):
    fade = min(round(seconds * RATE), len(part) // 2)
    if fade:
        ramp = np.sin(np.linspace(0, np.pi / 2, fade)) ** 2
        part[:fade] *= ramp[:, None]
        part[-fade:] *= ramp[::-1, None]


def ambience(section):
    stage = section.segment
    count = (section.end - section.frame) * FRAME
    rng = np.random.default_rng(section.frame)
    t = np.arange(count, dtype=np.float64) / RATE
    native = original_effects(section)
    out = np.zeros((count, 2), dtype=np.float32)
    if native is not None:
        native_gain = {25: .64, 26: .68, 27: .48, 28: .56, 29: .60, 30: .55, 31: .48, 32: .49}
        out += native[:, None] * native_gain[stage]
    place = section.title
    if stage == 25:
        seats = curve(t, [(0, .016), (6.2, .028), (8, .009), (20, .006), (27, .003), (31, .012),
                          (36, .019), (41, .032), (46.6, .015), (50, .007)])
        out += field(rng, t, 155, 1250, seats, .31)
        steps(rng, out, (36.28, 38.41, 39.13, 40.64, 44.12, 45.08), .048, -.66)
        steps(rng, out, (43.71, 44.38, 45.19, 46.14, 46.83), .058, .55)
        event(rng, out, "breath", 23.45, .29, .029, .13)
        event(rng, out, "breath", 28.77, .31, .024, .13)
    elif place == "Météor City cherche Salassa":
        locations = curve(t, [(0, .021), (11, .018), (20, .029), (27, .013), (37, .007),
                               (44, .016), (56, .023), (66, .032), (70, .041)])
        out += field(rng, t, 100, 1450, locations, .48)
        drain = curve(t, [(0, .008), (18, .016), (24, .012), (30, .024), (38, .027),
                          (46, .009), (57, .006), (70, .012)])
        out += field(rng, t, 790, 5960, drain, .14)
        for i, onset in enumerate((5.72, 6.34, 8.15, 17.31, 26.87, 30.12, 35.40, 36.22,
                                    40.02, 52.51, 65.85)):
            event(rng, out, "gutter", onset, .16 + .025 * (i % 3), .018 + .005 * (i % 4),
                  -.52 if 24 < onset < 41 else .45)
        for onsets, strength, pan in (
            ((1.24, 1.66, 2.11, 2.63, 3.04), .070, -.51),
            ((7.45, 7.98, 8.49, 9.02, 9.57), .052, .57),
            ((22.82, 23.34, 23.96, 24.36, 24.84), .050, -.38),
            ((27.72, 28.24, 28.76, 29.27, 29.80, 30.22), .076, -.19),
            ((42.49, 43.03, 43.56, 44.19, 44.75, 50.03, 50.57, 51.16), .058, .35),
            ((63.91, 64.39, 64.93, 65.42, 66.03, 66.48), .047, -.51),
        ):
            steps(rng, out, onsets, strength, pan)
        event(rng, out, "breath", 30.84, .29, .033, -.18)
        event(rng, out, "cloth", 35.06, .38, .030, -.15)
    elif stage == 26:
        perspective = curve(t, [(0, .032), (6.4, .040), (10.4, .017), (18, .02),
                                (21, .008), (28, .011), (31, .031), (50, .028)])
        out += field(rng, t, 125, 1650, perspective, .35)
        cover = curve(t, [(0, .003), (18.2, .005), (27, .010), (30, .036), (43, .031), (50, .030)])
        out += field(rng, t, 975, 6200, cover, .16)
        steps(rng, out, (11.48, 12.02, 12.58, 13.17, 15.01, 15.58, 16.19), .054, -.38)
        steps(rng, out, (20.36, 20.82, 21.34, 21.85, 22.35, 22.96), .080, .21)
        steps(rng, out, (29.35, 29.94, 30.54, 31.12, 33.02, 33.66, 34.18, 34.65), .072, -.22)
        event(rng, out, "cloth", 47.15, .31, .043, .17)
    elif stage == 27:
        far = curve(t, [(0, .022), (11, .019), (13.48, .007), (14.2, .0015), (18, .0017),
                        (22.5, .006), (26.1, .013), (42, .015), (50, .026)])
        out += field(rng, t, 204, 1390, far, .55)
        for kind, at, span, strength, pan in (
            ("cloth", 5.18, .30, .044, -.35), ("breath", 13.77, .34, .040, .09),
            ("breath", 16.72, .57, .039, .06), ("breath", 18.81, .48, .048, .11),
            ("cloth", 23.99, .32, .034, -.52), ("breath", 37.14, .26, .029, .11),
            ("breath", 43.76, .35, .038, .10), ("cloth", 46.86, .40, .037, .28),
        ):
            event(rng, out, kind, at, span, strength, pan)
    elif stage == 28 and not section.local_start:
        out += field(rng, t, 720, 5570, curve(t, [(0, .026), (4.0, .018), (8.83, .029)]), .38)
        steps(rng, out, (2.43, 3.04, 5.61, 6.21, 7.36, 8.11), .070, -.25)
    elif place == "Le retour sous la pluie":
        out += field(rng, t, 127, 1760, curve(t, [(0, .020), (21, .014), (45, .021), (70, .012)]), .58)
        out += field(rng, t, 710, 6200, curve(t, [(0, .038), (18, .021), (36, .024), (59, .018), (70, .009)]), .29)
        for onset, number, space, strength, pan in (
            (2.17, 13, .57, .058, -.38), (11.31, 8, .61, .069, .19), (20.29, 11, .64, .074, -.07),
            (32.01, 13, .58, .048, .56), (44.82, 10, .63, .075, -.26),
            (56.71, 9, .62, .046, .31), (66.97, 5, .52, .059, -.17),
        ):
            steps(rng, out, (onset + n * space for n in range(number)), strength, pan)
        for onset, pan in ((8.81, -.28), (24.47, .12), (31.08, .42), (44.17, -.22), (54.76, .38), (67.31, -.16)):
            event(rng, out, "cloth", onset, .34, .043, pan)
    elif place == "La veillée de Salassa":
        out += field(rng, t, 159, 810, curve(t, [(0, .006), (17, .010), (23, .008), (38.2, .010)]), .66)
        for onset, pan in ((3.77, -.43), (6.03, .14), (14.23, .50), (22.37, -.27), (32.02, -.10)):
            event(rng, out, "breath", onset, .40, .026, pan)
    elif place == "Les fleurs et le silence":
        out += field(rng, t, 131, 1730, curve(t, [(0, .021), (23, .016), (40, .028), (54, .022), (65, .006)]), .43)
        out += field(rng, t, 790, 4540, curve(t, [(0, .009), (41, .012), (56, .014), (65, .003)]), .32)
        for onset, pan in ((8.2, .35), (24.4, -.29), (38.12, .19), (54.94, -.25)):
            event(rng, out, "cloth", onset, .44, .028, pan)
        steps(rng, out, (42.54, 43.19, 43.81, 44.41, 45.08), .045, -.45)
    else:
        out += field(rng, t, 118, 1440, .014 if stage < 32 else .017, .51)
        if stage == 30:
            steps(rng, out, (10.53, 11.07, 11.67, 12.22, 12.76, 13.12, 13.87, 14.44,
                            15.03, 15.59, 16.16, 16.74, 17.31, 17.90), .043, -.51)
        if stage in (29, 30, 31):
            texture = {29: (4.54, 11.95, 31.10, 34.81), 30: (17.52, 33.50, 37.99, 44.66),
                       31: (22.14, 26.69, 31.96, 37.01, 42.07)}[stage]
            for i, at in enumerate(texture):
                event(rng, out, "breath", at, .26 + .05 * (i % 3), .031, -.14 if i % 2 else .11)
    remove_cut_edge(out, .06)
    return out


# Name, original track start, scene-relative entry, length, gain and low-pass.
SCORES = {
    "La forêt sous la pluie": ("Les petites tombes", 15., 19.80, 8.70, .072, 4250),
    "Le retour sous la pluie": ("Kuroro après la forêt", 37.5, 9.50, 22.50, .25, 4600),
    "La veillée de Salassa": ("Les petites tombes", 19.2, .41, 17.50, .108, 4110),
    "Les fleurs et le silence": ("Les petites tombes", 25.4, 16., 17., .20, 4920),
    "Three Years": ("Les petites tombes", 8., .23, 8.36, .073, 4300),
    "Le choix de la troupe": ("Les petites tombes", 4., 17., 21.4, .065, 4200),
    "Le premier chef": ("Le serment de l’Araignée", 4., 30., 18.4, .123, 3520),
    "Le vote": ("Les petites tombes", 8., 5.7, 7.53, .047, 3850),
    "La naissance de la Brigade": ("Le serment de l’Araignée", 4.5, .06, 6.22, .185, 3020),
}


def music_track(section, out, voiced):
    spec = SCORES.get(section.title)
    if spec is None:
        return
    name, src, onset, duration, level, low = spec
    track = MEDIA / "music" / (name + ".wav")
    assert track.is_file(), track
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-ss", str(src), "-i", str(track), "-t", str(duration), "-ar",
        str(RATE), "-ac", "2", "-af", f"highpass=f=66,lowpass=f={low}", "-f", "f32le", "pipe:1",
    ])
    music = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    time = np.arange(len(music)) / RATE
    swell = curve(time, [(0, 0), (min(1.7, duration * .23), 1), (duration - min(3.1, duration * .38), .88),
                         (duration, 0)])
    for start, stop in voiced:
        a, b = start - onset, stop - onset
        if a < duration and 0 < b:
            swell *= curve(time, [(a - .20, 1), (a + .04, .42), (b + .02, .44), (b + .43, 1)])
    add(out, onset, music * (swell * level)[:, None])


def voice_space(section, line):
    role, start = line["role"], line["start"]
    spread = VOICE_PAN[role]
    dist = .17
    reflection = .045
    stage = section.segment
    if stage == 25:
        if line.get("amplified"):
            return .04, .29, .16
        parents = {
            "AudienceChild": (-.49, .43, .15), "SecondSpectator": (.42, .52, .19),
            "Uvô": (-.22, .18, .10), "Phinks": (.32, .34, .12),
        }
        spread, dist, reflection = parents[role]
        if start > 46:
            return -.17, .11, .052
    elif stage is None:
        spread, dist = {
            13: (-.66, .67), 21.2: (.61, .53), 31.2: (-.22, .14),
            37: (.28, .27), 45.3: (-.37, .28), 59.7: (-.49, .77),
        }[start]
        reflection = .18 if dist > .45 else .068
    elif stage == 26:
        if start < 18:
            return ((.57, .64, .12) if role == "Sharl" else (-.56, .54, .076))
        dist = .21 if start < 36 else .12
    elif stage == 27:
        dist = .60 if role in ("Nobunaga", "Phinks", "Sharl") else .09
        reflection = .095 if dist > .50 else .025
    elif stage == 28 and section.local_start:
        reflection = .16 if start < 30 else .095
    elif stage == 32:
        spread, dist, reflection = .01, .30, .081
    return spread, dist, reflection


def add_dialogue(out, section, line, index, at, length, voices):
    take = voices.render(section, line, index, length)
    trajectory = TRAJECTORIES.get((section.segment, line["start"]))
    if trajectory is not None:
        take = take * curve(np.linspace(0, 1, len(take)), trajectory)
    pan, distance, reflection = voice_space(section, line)
    if distance > .24:
        cutoff = 5650 - 4800 * distance
        take = (.92 - .43 * distance) * take + (.07 + .42 * distance) * bandpass(take, 140, cutoff)
    if line.get("amplified"):
        take = .62 * take + .38 * television_voice(take)
    width = 1 - distance * .57
    ring(out, at, take, width, pan)
    wet = bandpass(take, 170, 3900 - 1700 * distance)
    for lag, gain, side in ((.043 + distance * .016, .72, -.44), (.079 + distance * .022, .51, .38),
                            (.151 + distance * .019, .19, -.19)):
        ring(out, at + lag, wet, gain * reflection, side + .20 * pan)
    if line.get("group"):
        for i, factor in enumerate((.20, .32, .23, .16)):
            cents = 1 + (.046 if i % 2 else -.029)
            samples = np.arange(0, len(wet), cents)
            echo = np.interp(samples, np.arange(len(wet)), wet)
            ring(out, at + .041 + .037 * i, echo, factor, -.59 + .38 * i)


def bridge_wet_cuts(lanes):
    """Keep the rain continuous across cuts with the same exterior weather."""
    for index in (2, 3, 4):
        rng = np.random.default_rng(SECTIONS[index].end)
        half = round(.21 * RATE)
        time = np.arange(half * 2) / RATE
        weight = (.016 * np.sin(np.pi * time / .42) ** 2).astype(np.float32)
        joined = field(rng, time, 470, 3250, weight, .49)
        lanes[index][-half:] += joined[:half]
        lanes[index + 1][:half] += joined[half:]


def write_mix(destination, voices, cues):
    destination.parent.mkdir(exist_ok=True, parents=True)
    lanes = []
    for section in SECTIONS:
        out = ambience(section)
        duration = len(out) / RATE
        active = []
        for scene, line, index, start, stop in cues:
            if scene != section:
                continue
            at = round((start - section.frame / 24) * RATE) / RATE
            limit = min(duration - at, stop - start)
            add_dialogue(out, section, line, index, at, limit, voices)
            active.append((at, at + limit))
        music_track(section, out, active)
        assert np.isfinite(out).all()
        lanes.append(out)
        print(f"MIX · {section.title} · {len(active)} voix · {len(out):,} échantillons", flush=True)

    # A single trim for the whole tranche. Leave relative scene levels and headroom.
    bridge_wet_cuts(lanes)
    highest = max(float(np.max(np.abs(out))) for out in lanes)
    trim = min(1.22, 10 ** (-3.05 / 20) / highest)
    expected = (END - FIRST) * FRAME
    assert expected == 27_454_000
    temporary = destination.with_suffix(".pending.wav")
    with wave.open(str(temporary), "wb") as file:
        file.setparams((2, 3, RATE, 0, "NONE", "not compressed"))
        for out in lanes:
            for start in range(0, len(out), RATE * 2):
                block = out[start:start + RATE * 2]
                quantized = np.rint(block * (8_388_607 * trim)).astype("<i4")
                file.writeframesraw(quantized.view("u1").reshape(-1, 4)[:, :3].tobytes())
        assert file.getnframes() == expected
    temporary.replace(destination)
    print(f"{expected:,} échantillons · crête {20 * np.log10(highest * trim):.2f} dBFS", flush=True)


def parse():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--master", type=Path, default=MEDIA / "Meteor-City-Version-25-Minutes-Kokoro-EN.mp4")
    cli.add_argument("--output", type=Path, default=Path("/tmp/meteor-mix25/deuil.wav"))
    cli.add_argument("--voices-only", action="store_true")
    return cli.parse_args()


if __name__ == "__main__":
    args = parse()
    cues = manifest(args.master)
    voices = Dialogue(args.output.parent / "deuil-takes")
    if args.voices_only:
        for section, line, index, start, stop in cues:
            voices.render(section, line, index, stop - start)
    else:
        write_mix(args.output, voices, cues)
