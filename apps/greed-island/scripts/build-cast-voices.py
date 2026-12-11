"""Generate the French Kokoro audio bank for the Greed Island character register."""

import argparse
import json
import re
import shutil
import subprocess
import tempfile
import unicodedata
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro


APP = Path(__file__).resolve().parents[1]
ROOT = APP.parents[1]
ASSETS = APP / "static/audio/island-cast"
INDEX = APP / "src/lib/cast"
RATE = 24_000
GAP = bytes(round(RATE * 0.45) * 2)
CLASH_QUOTES = {
    "biscuit", "bonolenov", "chrollo", "feitan", "franklin", "hisoka",
    "illumi", "kalluto", "kurapika", "leorio", "machi", "melody", "phinks", "shizuku",
}
# Every style speaks from French phonemes. Blends vary the register while keeping
# the same voice for the character across narration and dialogue.
STYLES = {
    "french": {"ff_siwis": 1.0},
    "light": {"ff_siwis": 0.68, "af_bella": 0.32},
    "young": {"ff_siwis": 0.56, "am_puck": 0.44},
    "calm": {"ff_siwis": 0.34, "am_michael": 0.66},
    "deep": {"ff_siwis": 0.27, "am_adam": 0.73},
}
CASTING = {
    "gon-freecss": "young", "kirua-zoldyck-killua": "young",
    "biscuit-krueger-bisky": "light", "eta": "light", "elena": "french",
    "hisoka-morow": "calm", "chrollo-lucilfer": "calm",
    "genthru-boomer": "calm", "abengane": "calm", "goreinu": "deep",
    "tsezguerra-tsezugera": "deep", "razor": "deep", "bopobo": "deep",
    "machi-komacine": "french", "shizuku-murasaki": "light",
    "melody": "french", "palm-siberia": "french",
}
PRONUNCIATIONS = {"Nen": "Nèn", "Hatsu": "Hatsou", "Gyo": "Guio", "Ten": "Tèn"}


def load_catalogue():
    result = subprocess.run(
        [
            "pnpm", "exec", "tsx", "--eval",
            'import { islandCast } from "./apps/greed-island/src/lib/cast/catalogue.ts";'
            'import { reactTo } from "./apps/greed-island/src/lib/cast/encounter.ts";'
            'console.log(JSON.stringify(islandCast.map(character => ({...character,'
            'address: reactTo(character, "address").line, test: reactTo(character, "test").line'
            '}))));',
        ],
        cwd=ROOT, check=True, text=True, capture_output=True,
    )
    return json.loads(result.stdout)


def preview_text(character, quotes):
    normalized = unicodedata.normalize("NFD", character["name"].lower())
    key = re.split(r"[\s(]", "".join(c for c in normalized if not unicodedata.combining(c)))[0]
    return quotes[key][0] if key in CLASH_QUOTES else character["behavior"]


def load_voice(model, bank):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1
    options.log_severity_level = 3
    session = ort.InferenceSession(str(model), sess_options=options, providers=["CPUExecutionProvider"])
    return Kokoro.from_session(session, str(bank))


def style_for(character):
    fallback = {"small": "light", "lean": "calm", "average": "french", "broad": "deep"}
    return CASTING.get(character["id"], fallback.get(character.get("silhouette"), "french"))


def pace_for(delivery):
    if re.search(r"lent|posé|pesé|étiré", delivery, re.I):
        return 0.92
    if re.search(r"vite|rapide|pressé|précipité", delivery, re.I):
        return 1.03
    return 0.98


def phonemize(kokoro, text):
    spoken = re.sub(r"\b(?:Nen|Hatsu|Gyo|Ten)\b", lambda word: PRONUNCIATIONS[word[0]], text)
    return kokoro.tokenizer.phonemize(spoken, lang="fr-fr")


def render(kokoro, request):
    _, _, _, _, text, voice, speed, phonemes = request
    samples, rate = kokoro.create(phonemes, voice, speed=speed, is_phonemes=True)
    if rate != RATE or not samples.size or not np.isfinite(samples).all():
        raise ValueError(f"Signal Kokoro invalide pour {text!r}")
    peak = float(np.max(np.abs(samples)))
    if peak < 0.01:
        raise ValueError(f"Aperçu inaudible pour {text!r}")
    rms = np.sqrt(np.mean(samples ** 2))
    samples = samples * min(0.84 / peak, 0.125 / rms)
    fade = min(round(rate * 0.006), len(samples) // 2)
    if fade:
        samples[:fade] *= np.linspace(0, 1, fade)
        samples[-fade:] *= np.linspace(1, 0, fade)
    pcm = (samples * 32_767).astype("<i2").tobytes()
    return pcm


def requests(kokoro, roster):
    quotes = json.loads((APP.parent / "web/src/lib/fighting/audio/selectionLines.json").read_text())
    styles = {
        style: sum(weight * kokoro.get_voice_style(key) for key, weight in blend.items())
        for style, blend in STYLES.items()
    }
    for number, character in enumerate(roster, 1):
        voice = styles[style_for(character)]
        speed = pace_for(character["delivery"])
        shard = "OnIsland" if character["group"] in ("players", "masters") else "Other"
        texts = [(f"voicePreviews{shard}", "preview", preview_text(character, quotes))]
        texts += [("voiceInteractions", action, character[action])
                  for action in ("address", "test") if character.get(action)]
        for index, action, text in texts:
            yield number, index, character["id"], action, text, voice, speed, phonemize(kokoro, text)


def encode(clips, folder):
    indexes = {"voicePreviewsOnIsland": {}, "voicePreviewsOther": {}, "voiceInteractions": {}}
    offset = 0
    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
        "-codec:a", "libmp3lame", "-b:a", "48k", str(folder / "kokoro-fr.mp3"),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for number, index, ident, action, text, pcm in clips:
            end = offset + len(pcm) // 2
            segment = {"line": text, "start": round(offset / RATE, 4), "end": round(end / RATE, 4)}
            if action == "preview":
                indexes[index][ident] = segment
                if number % 20 == 0:
                    print(f"{number} personnages", flush=True)
            else:
                indexes[index].setdefault(ident, {})[action] = segment
            encoder.stdin.write(pcm + GAP)
            offset = end + len(GAP) // 2
        encoder.stdin.close()
        if encoder.wait() != 0:
            raise RuntimeError("Échec de l’encodage de la banque Kokoro")

    for name, entries in indexes.items():
        (folder / f"{name}.json").write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n")
    lines = sum(len(character) for character in indexes["voiceInteractions"].values())
    print(f"{lines} répliques, {offset / RATE:.0f} secondes.")


def synthesize(kokoro, entries):
    with ThreadPoolExecutor(max_workers=4) as worker:
        pending = {
            worker.submit(render, kokoro, entry): path
            for entry, path in entries
        }
        failures = []
        for number, future in enumerate(as_completed(pending), 1):
            path = pending[future]
            try:
                path.write_bytes(future.result())
            except Exception as error:
                path.unlink(missing_ok=True)
                failures.append(path)
                print(f"{path.stem}: {error}", flush=True)
            if number % 20 == 0:
                print(f"{number}/{len(pending)} extraits traités", flush=True)

    for entry, path in entries:
        if path in failures:
            path.write_bytes(render(kokoro, entry))


def build(kokoro, roster, folder):
    with tempfile.TemporaryDirectory(prefix="kokoro-pcm-", dir=folder) as working:
        entries = [
            (entry, Path(working) / f"{index}-{entry[2]}-{entry[3]}.pcm")
            for index, entry in enumerate(requests(kokoro, roster))
        ]
        synthesize(kokoro, entries)
        encode(((*entry[:5], path.read_bytes()) for entry, path in entries), folder)
    print(f"{len(roster)} aperçus.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="Kokoro v1.0 ONNX model")
    parser.add_argument("voices", type=Path, help="Kokoro voices-v1.0.bin")
    parser.add_argument("--output-dir", type=Path, help="Write the audio and indexes to this folder")
    args = parser.parse_args()
    roster = load_catalogue()
    kokoro = load_voice(args.model, args.voices)
    if args.output_dir:
        args.output_dir.mkdir(parents=True, exist_ok=True)
        build(kokoro, roster, args.output_dir)
        return
    with tempfile.TemporaryDirectory(prefix="gi-cast-voices-") as working:
        folder = Path(working)
        build(kokoro, roster, folder)
        shutil.copyfile(folder / "kokoro-fr.mp3", ASSETS / "kokoro-fr.mp3")
        for index in folder.glob("*.json"):
            shutil.copyfile(index, INDEX / index.name)


if __name__ == "__main__":
    main()
