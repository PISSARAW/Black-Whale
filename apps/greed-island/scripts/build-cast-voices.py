"""Render the Greed Island cast previews using Clash's French Piper voice bank."""

import argparse
import json
import re
import subprocess
import tempfile
import unicodedata
from pathlib import Path

import numpy as np
import onnxruntime
from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig


APP = Path(__file__).resolve().parents[1]
ROOT = APP.parents[1]
CLASH_VOICES = APP.parent / "web/static/audio/clash-voices/selection"
OUTPUT = APP / "static/audio/island-cast/previews.mp3"
INDEX_FOLDER = APP / "src/lib/cast"
SILENCE_SECONDS = 0.45


def load_catalogue():
    result = subprocess.run(
        [
            "pnpm", "exec", "tsx", "--eval",
            'import { islandCast } from "./apps/greed-island/src/lib/cast/catalogue.ts";'
            'console.log(JSON.stringify(islandCast))',
        ],
        cwd=ROOT, check=True, text=True, capture_output=True,
    )
    return json.loads(result.stdout)


def has_clash_clip(name):
    word = re.split(r"[\s(]", name.lower(), maxsplit=1)[0]
    key = unicodedata.normalize("NFKD", word).encode("ascii", "ignore").decode("ascii")
    return (CLASH_VOICES / f"fr-{key}.mp3").is_file()


def load_voice(model):
    settings = onnxruntime.SessionOptions()
    settings.intra_op_num_threads = 2
    config = PiperConfig.from_dict(json.loads(model.with_suffix(".onnx.json").read_text()))
    session = onnxruntime.InferenceSession(
        str(model), sess_options=settings, providers=["CPUExecutionProvider"],
    )
    return PiperVoice(session=session, config=config)


def pacing(delivery):
    if re.search(r"lent|posé|pesé|étiré", delivery, re.I):
        return 0.57
    if re.search(r"vite|rapide|pressé|précipité", delivery, re.I):
        return 0.47
    return 0.51


def render(voice, character, speaker):
    settings = SynthesisConfig(
        speaker_id=speaker, length_scale=pacing(character["delivery"]),
        noise_scale=0.3, noise_w_scale=0.24,
    )
    chunks = voice.synthesize(character["behavior"], syn_config=settings)
    silence = bytes(round(voice.config.sample_rate * 0.065) * 2)
    pcm = silence.join(chunk.audio_int16_bytes for chunk in chunks)
    samples = np.frombuffer(pcm, dtype="<i2").astype(np.float32)
    peak = float(np.max(np.abs(samples)))
    audible = np.flatnonzero(np.abs(samples) >= max(100, peak * 0.035))
    if audible.size == 0:
        raise ValueError(f'Aperçu inaudible pour {character["name"]}')
    samples = samples[max(0, audible[0] - 140):audible[-1] + 440]
    fade = min(160, len(samples) // 2)
    samples[:fade] *= np.linspace(0, 1, fade)
    samples[-fade:] *= np.linspace(1, 0, fade)
    rms = np.sqrt(np.mean(samples ** 2))
    return (samples * min(27_000 / peak, 3_900 / rms)).astype("<i2").tobytes()


def build(voice, roster, directory):
    encoded = directory / "previews.mp3"
    sample_rate = voice.config.sample_rate
    silence_samples = round(sample_rate * SILENCE_SECONDS)
    silence = bytes(silence_samples * 2)
    indexes = {"OnIsland": {}, "Other": {}}
    offset = 0
    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "s16le", "-ar", str(sample_rate), "-ac", "1", "-i", "pipe:0",
        "-codec:a", "libmp3lame", "-b:a", "32k", str(encoded),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for number, character in enumerate(roster):
            speaker = (11 + number * 53) % voice.config.num_speakers
            pcm = render(voice, character, speaker)
            end = offset + len(pcm) // 2
            shard = "OnIsland" if character["group"] in ("players", "masters") else "Other"
            indexes[shard][character["id"]] = {
                "line": character["behavior"],
                "start": round(offset / sample_rate, 4),
                "end": round(end / sample_rate, 4),
            }
            encoder.stdin.write(pcm + silence)
            offset = end + silence_samples
        encoder.stdin.close()
        if encoder.wait() != 0:
            raise RuntimeError("Échec de l’encodage des aperçus vocaux")
    for shard, index in indexes.items():
        (INDEX_FOLDER / f"voicePreviews{shard}.json").write_text(
            json.dumps(index, ensure_ascii=False, indent=2) + "\n",
        )
    encoded.replace(OUTPUT)
    print(f"{len(roster)} aperçus français, {offset / sample_rate:.0f} secondes.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="French MLS Piper .onnx path")
    args = parser.parse_args()
    roster = [character for character in load_catalogue() if not has_clash_clip(character["name"])]
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".cast-voices-", dir=APP) as working:
        build(load_voice(args.model), roster, Path(working))


if __name__ == "__main__":
    main()
