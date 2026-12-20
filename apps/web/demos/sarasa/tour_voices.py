"""Render French and English walking dialogue with the film's nine Kokoro profiles."""
from pathlib import Path
import json
import sys
import subprocess
import numpy as np
import onnxruntime as rt
from kokoro_onnx import Kokoro
from formation_395_voice_cast import CAST, retune

HERE = Path(__file__).resolve().parent
WEB = HERE.parents[1]
MODEL = WEB.parents[1] / "output/sarasa-kurta/film"
DEST = WEB / "static/audio/meteor-city"
ROLES = {
    "chrollo-lucilfer": "Kuroro", "pakunoda": "Paku", "shalnark": "Sharl",
    "uvogin": "Uvô", "franklin-bordeau": "Franklin", "nobunaga-hazama": "Nobunaga",
    "machi-komacine": "Machi", "phinks-magcub": "Phinks", "feitan-portor": "Feitan",
}


def init():
    global engine, voices
    opts = rt.SessionOptions()
    opts.intra_op_num_threads = 5
    opts.add_session_config_entry("session.intra_op.allow_spinning", "0")
    session = rt.InferenceSession(str(MODEL / "kokoro-v1.0.onnx"), opts,
                                  providers=["CPUExecutionProvider"])
    engine = Kokoro.from_session(session, str(MODEL / "voices-v1.0.bin"))
    voices = {role: sum(w * engine.get_voice_style(n) for n, w in CAST[role][0].items())
              for role in ROLES.values()}


def render(job):
    dest = DEST / job["id"] / (job["key"] + ".mp3")
    if dest.exists():
        return
    role = ROLES[job["id"]]
    _, pitch, pace = CAST[role]
    take, rate = engine.create(job["text"].replace("’", "'"), voice=voices[role],
                               lang="en-us" if language == "en" else "fr-fr", speed=pace)
    take = retune(take, pitch, rate)
    peak = np.max(np.abs(take))
    assert np.isfinite(peak) and peak > .001 and len(take) > rate * .25
    take = take * (.88 / peak)
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate),
                    "-ac", "1", "-i", "pipe:0", "-b:a", "56k", str(tmp)],
                   input=take.astype("<f4").tobytes(), check=True)
    tmp.replace(dest)


if __name__ == "__main__":
    language = sys.argv[1] if len(sys.argv) > 1 else "fr"
    assert language in ("fr", "en")
    if language == "en":
        DEST = DEST / "en"
    jobs = json.loads(subprocess.check_output([WEB.parents[1] / "node_modules/.bin/tsx",
                                               HERE / "tourVoiceList.ts", language], cwd=WEB))
    unique = {(j["id"], j["key"]): j for j in jobs}
    assert len(unique) == len({(j["id"], j["text"]) for j in jobs})
    print(len(unique), "takes", flush=True)
    init()
    for i, job in enumerate(unique.values()):
        render(job)
        if i % 10 == 0:
            print(i, flush=True)
