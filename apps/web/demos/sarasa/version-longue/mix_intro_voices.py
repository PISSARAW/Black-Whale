"""Directed Kokoro takes for the first 18 chapters of the 25-minute cut."""

from dataclasses import dataclass
from functools import lru_cache
from importlib import import_module
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata

import numpy as np


HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parents[2] / "scripts"
SARASA = HERE.parent
sys.path.insert(0, str(SARASA))
sys.path.insert(0, str(SCRIPTS))
import formation_395_flashback_sound as flashback
from formation_395_voice_cast import CAST, PRONUNCIATIONS, retune

RATE = 48_000
FPS = 24
FRAMES = RATE // FPS
END_FRAME = 9917


@dataclass(frozen=True)
class Chapter:
    name: str
    frames: int
    original: int | str
    from_frame: int = 0


CHAPTERS = (
    Chapter("La trouvaille", 480, 0),
    Chapter("L’arrivée d’Uvô", 480, 1),
    Chapter("Le face-à-face", 480, 2),
    Chapter("La moto de Phinks", 480, 3),
    Chapter("La seconde cassette", 183, 4),
    Chapter("Le chemin de l’église", 1368, "parvis"),
    Chapter("L’entrée dans la nef", 64, 4, 416),
    Chapter("Le père Rizole", 480, 5),
    Chapter("Le serment", 480, 6),
    Chapter("La première lecture", 157, 7),
    Chapter("La bande et les deux langues", 1488, "langues"),
    Chapter("L’avis du père Rizole", 141, 7, 339),
    Chapter("Les Clean Rangers", 480, 8),
    Chapter("Le rendez-vous du dimanche", 480, 9),
    Chapter("Le premier scénario", 480, 10),
    Chapter("Retour à la Comète", 480, 11),
    Chapter("Avant le premier enregistrement", 276, 12, 144),
    Chapter("Le premier doublage", 1440, "doublage"),
)
assert sum(scene.frames for scene in CHAPTERS) == END_FRAME


@dataclass(frozen=True)
class Line:
    index: int
    chapter: str
    role: str
    begin: int
    end: int
    words: str
    pace: float
    projected: bool = False
    thought: bool = False


@dataclass(frozen=True)
class Direction:
    pace: float
    pitch: float
    gain: float = 1.0
    pause: float = .09


TONE = {
    "Kuroro": Direction(.985, -.17, .96, .105),
    "Paku": Direction(1.014, -.13, .99, .103),
    "Salassa": Direction(1.025, .02, .99, .082),
    "Uvô": Direction(1.022, -.46, 1.05, .081),
    "Phinks": Direction(1.008, -.04, .98, .075),
    "Sheera": Direction(.99, -.14, .97, .119),
    "Franklin": Direction(.987, -.28, .99, .095),
    "Sharl": Direction(1.027, .08, .96, .079),
    "Rizole": Direction(.985, -.14, .98, .131),
    "Narrator": Direction(.98, -.12, .95, .111),
}
# Pace and pitch here describe an intention local to a single take, in
# addition to the persistent character style. They never shift the cue.
TAKES = {
    2: Direction(1.08, .23, .95),   # Sharl lets the excitement escape.
    6: Direction(.97, -.22, .89),   # Kuroro catches on before the others.
    7: Direction(.93, -.34, 1.02),  # Uvô holds the stage before threatening.
    9: Direction(1.10, .12, 1.10),
    10: Direction(1.04, .30, .98),
    13: Direction(.90, -.24, .99),  # Franklin keeps it grounded.
    17: Direction(1.11, .38, 1.10),
    19: Direction(1.025, .25, 1.0),
    21: Direction(.96, -.11, .93),
    23: Direction(.96, -.42, .84),  # Phinks only needs Kuroro to hear.
    24: Direction(1.04, .23, 1.10),
    25: Direction(.92, -.08, .90),
    26: Direction(1.03, .14, .99),
    28: Direction(.98, -.34, .94),
    29: Direction(.96, -.18, .99),
    30: Direction(.96, -.29, .98),
    40: Direction(1.06, .25, 1.03),
    41: Direction(1.00, .16, 1.00),
    42: Direction(.98, -.14, .92),
    43: Direction(.98, .10, 1.0),
    46: Direction(.96, -.05, .96, .13),
    47: Direction(1.025, .19, .96),
    49: Direction(.94, -.05, .92),
    53: Direction(1.04, .14, 1.03),
    56: Direction(1.04, .37, 1.02),
    60: Direction(.98, .10, .94),
    62: Direction(.95, -.12, .96),
    63: Direction(1.02, .10, .95),
    65: Direction(1.065, .38, 1.01),
    66: Direction(.97, -.20, .92),
    69: Direction(1.03, .22, 1.10),
    71: Direction(1.06, .35, 1.10),
    72: Direction(.94, -.23, .94),
    77: Direction(.95, -.16, .97),
    84: Direction(1.04, .49, 1.03),
    88: Direction(.93, -.14, .99),
    89: Direction(1.05, .40, 1.02),
    90: Direction(.92, -.06, .93),
    92: Direction(.88, -.16, .94),
    93: Direction(1.025, .05, 1.05),
    94: Direction(.97, -.15, .95),
    95: Direction(.98, .04, .93),
    96: Direction(.96, -.14, .94),
    97: Direction(.96, -.09, 1.02),
    98: Direction(.96, -.16, .94),
    99: Direction(.93, -.20, .91),
}
# Parts occupy shares of the original caption window. Empty shares are playable
# pauses inside the take. The lexical content remains identical to the master.
PARTS = {
    6: ((0, .51, "Machi saw us", .97, .93), (.54, 1, "digging here.", 1.02, 1.0)),
    8: ((0, .43, "Give it back.", 1.025, 1.03), (.50, 1, "One death each.", 1.00, .95)),
    14: ((0, .68, "Kuroro, go check the tape.", 1.035, .96), (.72, 1, "I'll stay.", 1.0, .94)),
    19: ((0, .50, "Hey, Kuroro.", .995, .99), (.54, 1, "What's that?", 1.05, .98)),
    28: ((0, .21, "Yes.", .97, .87), (.28, 1, "I saw more little graves outside.", .97, 1.0)),
    29: ((0, .56, "More children are being taken.", .97, 1.0),
         (.62, 1, "Even from our streets.", .96, .93)),
    40: ((0, .32, "Paku!", 1.04, 1.06), (.37, 1, "I knew it. Hi!", 1.05, .98)),
    48: ((0, .39, "The tape seemed blank.", .98, .95),
         (.44, 1, "I let it run for another ten minutes.", 1.00, 1.0)),
    53: ((0, .27, "Wait…", .96, .75), (.34, 1, "that's Clean Pink!", 1.05, 1.10)),
    54: ((0, .71, "Ten minutes of blank tape.", .97, .92), (.78, 1, "Then this.", 1.03, 1.02)),
    61: ((0, .25, "Sure.", .98, .88), (.29, 1, "You're like my little brother.", 1.01, .98)),
    66: ((0, .43, "No flattery.", 1.01, .93), (.48, 1, "I can ask them.", 1.05, 1.0)),
    73: ((0, .23, "Next Sunday.", 1.00, .99),
         (.28, .65, "In the church auditorium.", 1.05, .97),
         (.71, 1, "Not a word to Uvo.", .99, .86)),
    85: ((0, .24, "Yes.", 1.00, .94), (.30, .55, "Faster.", 1.02, .95),
         (.62, 1, "Less attention.", 1.01, .92)),
    91: ((0, .35, "Almost.", 1.01, .91), (.39, 1, "Ready, Orange?", 1.00, 1.02)),
    93: ((0, .32, "Clean Orange! I'm here.", 1.035, 1.08),
         (.35, 1, "You didn't think I'd leave you behind, did you?", 1.025, .98)),
    94: ((0, .28, "That's her.", 1.02, 1.03),
         (.36, 1, "I can tell who it is without looking.", 1.00, .95)),
    95: ((0, .55, "Where do I come in?", .992, .92), (.61, 1, "After she turns?", 1.02, 1.03)),
    96: ((0, .30, "Watch her mouth.", .98, .96),
         (.36, 1, "Start on the first opening and finish when she closes it.", 1.00, .99)),
    97: ((0, .50, "We'll get there together.", .98, 1.0),
         (.57, 1, "Clean Orange doesn't give up.", 1.04, 1.02)),
    98: ((0, .15, "Good.", .91, .86),
         (.23, 1, "Let's listen to it once before we do the next part.", .99, 1.0)),
}


def clock(value):
    hour, minute, second, ms = (int(field) for field in re.split("[:,]", value))
    return ((hour * 3600 + minute * 60 + second) * 1000 + ms) * RATE // 1000


def captions(master):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(master), "-map", "0:s:0", "-f", "srt", "pipe:1",
    ]).decode().strip()
    for block in re.split(r"\n\s*\n", raw):
        index, timing, *words = block.splitlines()
        begin, end = map(clock, timing.split(" --> "))
        if begin >= END_FRAME * FRAMES:
            break
        yield int(index), begin, end, " ".join(words)


def normal(words):
    return "".join(char for char in unicodedata.normalize("NFKD", words.lower()) if char.isalnum())


def get_lines(master):
    notes = json.loads((HERE / "plans-25.json").read_text())
    cuts = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_chapters", "-of", "json", str(master),
    ])
    record = json.loads(cuts)["chapters"]
    starts = []
    position = 0
    expected = []
    for chapter, row in zip(CHAPTERS, record):
        name = row["tags"]["title"].split(" / ")[-1]
        assert chapter.name == name and position == round(float(row["start_time"]) * FPS)
        starts.append(position * FRAMES)
        position += chapter.frames
        assert position == round(float(row["end_time"]) * FPS)
        if isinstance(chapter.original, str):
            cues = [dict(role=role, start=begin, end=end, text=text, speed=1.02)
                    for role, begin, end, text in notes[chapter.original]["lines"]]
        else:
            cues = flashback.source_lines(chapter.original)
        local = chapter.from_frame / FPS
        clipped = local + chapter.frames / FPS
        expected.extend((chapter, cue, starts[-1] + round((cue["start"] - local) * RATE))
                        for cue in cues if local <= cue["start"] < clipped)
    actual = list(captions(master))
    assert len(actual) == len(expected) == 99
    lines = []
    for (index, begin, end, caption), (chapter, cue, guide) in zip(actual, expected):
        in_band = cue["role"].startswith("Clean ") or cue.get("projected", False)
        text = cue.get("caption", cue["text"])
        assert abs(begin - guide) <= 48, (index, text, begin, guide)
        assert in_band or normal(text) == normal(caption), (index, caption, text)
        if index in PARTS:
            assert normal(" ".join(part[2] for part in PARTS[index])) == normal(cue["text"]), index
        lines.append(Line(index, chapter.name, cue["role"], begin, end, cue["text"],
                          cue.get("speed", 1.08), in_band, cue.get("thought", False)))
    return lines


def resample(raw, rate, tempo):
    pcm = subprocess.run([
        "ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1",
        "-i", "pipe:0", "-af", f"highpass=f=75,atempo={tempo:.6f}",
        "-ar", str(RATE), "-f", "f32le", "pipe:1",
    ], input=raw.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(pcm, dtype="<f4").copy()


def active_slice(samples, rate, before, after):
    indices = np.flatnonzero(np.abs(samples) > max(.0001, .018 * np.max(np.abs(samples), initial=0)))
    if not len(indices):
        raise ValueError("Kokoro returned no voice")
    lead = round(rate * before)
    trail = round(rate * after)
    return samples[max(0, indices[0] - lead):min(len(samples), indices[-1] + trail)]


def voice_renderer():
    mixer = import_module("compose-hisoka-chrollo-kokoro")
    engine = mixer.load_kokoro()

    @lru_cache(maxsize=None)
    def embedding(role):
        blend, pitch, pace = CAST[role]
        return sum(weight * engine.get_voice_style(voice) for voice, weight in blend.items()), pitch, pace

    def phrase(words, slot, line, pace, level, directions):
        role, take = directions
        style, base_pitch, base_pace = embedding(line.role)
        spoken = words.replace("’", "'")
        for name, pronunciation in PRONUNCIATIONS.items():
            spoken = spoken.replace(name, pronunciation)
        speed = float(np.clip(line.pace * base_pace * role.pace * take.pace * pace, .82, 1.32))
        raw, rate = engine.create(spoken, style, speed=speed, lang="en-us",
                                  sentence_pause=max(role.pause, take.pause), clause_pause=.074)
        raw = active_slice(raw, rate, .020, .034)
        target = max(.13, slot / RATE - .020)
        tempo = float(np.clip(len(raw) / rate / target, .93, 1.34))
        waveform = active_slice(resample(raw, rate, tempo), RATE, .012, .023)
        if len(waveform) > slot:
            tempo *= len(waveform) / (slot - round(.010 * RATE))
            waveform = active_slice(resample(raw, rate, tempo), RATE, .010, .020)
        if len(waveform) > slot:
            waveform = waveform[:slot]
        waveform = retune(waveform, base_pitch + role.pitch + take.pitch, RATE)
        peak = np.max(np.abs(waveform))
        active = waveform[np.abs(waveform) >= peak * .055]
        rms = np.sqrt(np.mean(active ** 2))
        strength = level * role.gain * take.gain
        waveform *= min(.144 * strength / rms, .66 * strength / peak)
        fade = min(round(.008 * RATE), len(waveform) // 3)
        if fade:
            ramp = np.linspace(0, 1, fade)
            waveform[:fade] *= ramp
            waveform[-fade:] *= ramp[::-1]
        return waveform

    def render(line):
        directions = TONE.get(line.role, Direction(1.0, 0.0)), TAKES.get(line.index, Direction(1.0, 0.0))
        length = line.end - line.begin
        result = np.zeros(length, dtype=np.float32)
        parts = PARTS.get(line.index, ((0, 1, line.words, 1.0, 1.0),))
        for first, last, words, pace, level in parts:
            place = round(first * length)
            slot = round(last * length) - place
            waveform = phrase(words, slot, line, pace, level, directions)
            result[place:place + len(waveform)] = waveform
        return result

    return render


def voices(master, cache):
    lines = get_lines(master)
    cache.mkdir(parents=True, exist_ok=True)
    needed = [line for line in lines if not (cache / f"{line.index:03d}.npy").exists()]
    if needed:
        render = voice_renderer()
        for line in needed:
            take = render(line)
            assert len(take) == line.end - line.begin and np.isfinite(take).all()
            np.save(cache / f"{line.index:03d}.npy", take, allow_pickle=False)
            print(f"{line.index:03d} · {line.role} · {len(take) / RATE:.3f}s · {line.words}", flush=True)
    return lines


if __name__ == "__main__":
    voices(Path(sys.argv[1]), Path(sys.argv[2]))
