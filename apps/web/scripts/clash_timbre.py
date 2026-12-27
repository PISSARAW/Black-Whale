"""Generate bilingual takes from a fixed, synthetic Qwen reference per fighter."""
import hashlib
import json
import wave
from pathlib import Path

import numpy as np

MODEL = "mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit"
REFERENCES = Path(__file__).with_name("clash-voice-references")


def reference(fighter, folder=REFERENCES):
    with wave.open(str(folder / f"{fighter}.wav"), "rb") as wav:
        if wav.getparams()[:3] != (1, 2, 24000):
            raise ValueError(f"Invalid voice reference for {fighter}")
        return wav.readframes(wav.getnframes())


def batch(cache, locale, fighter, texts, take=0, *, folder=REFERENCES):
    transcript = json.loads((folder / "transcripts.json").read_text())[fighter]["text"]
    pcm = reference(fighter, folder)
    # The seed and full batch are part of the recording, including line order.
    fingerprint = hashlib.sha256(pcm + json.dumps(
        [MODEL, locale, fighter, transcript, list(texts.items()), take], ensure_ascii=False
    ).encode()).hexdigest()
    paths = {key: cache / f"{fingerprint}-{n}.npy" for n, key in enumerate(texts)}
    return paths, transcript, pcm, int(fingerprint[:8], 16)


def record(model, cache, locale, fighter, texts, take=0, *, folder=REFERENCES):
    import mlx.core as mx

    paths, transcript, pcm, seed = batch(cache, locale, fighter, texts, take, folder=folder)
    if all(p.exists() for p in paths.values()):
        return paths
    mx.random.seed(seed)
    reference_audio = mx.array(np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768)
    keys = list(texts)
    for result in model.batch_generate(
        texts=list(texts.values()), ref_audio=reference_audio, ref_text=transcript,
        lang_code={"fr": "french", "en": "english"}[locale],
        temperature=0.48 if take == 0 else 0.58, max_tokens=84,
    ):
        signal = np.asarray(result.audio, dtype=np.float32)
        path = paths[keys[result.sequence_idx]]
        if signal.size and np.isfinite(signal).all() and np.max(np.abs(signal)) > 0.001:
            tmp = path.with_suffix(".tmp.npy")
            np.save(tmp, signal.astype(np.float16))
            tmp.replace(path)
    return paths


def restore_sources(cache_paths, locale, jobs):
    """Reuse the recorded anchor when rebuilding without the VoiceDesign cache."""
    anchors = json.loads((REFERENCES / "transcripts.json").read_text())
    for fighter, info in anchors.items():
        name, language, key = info["source"].split("/")
        if language != locale or name != fighter:
            continue
        path = cache_paths.get((fighter, key))
        if path is None or path.exists() or jobs[path][0] != info["text"]:
            continue
        pcm = np.frombuffer(reference(fighter), dtype="<i2")
        tmp = path.with_suffix(".tmp.npy")
        np.save(tmp, pcm.astype(np.float32) / 32768)
        tmp.replace(path)
