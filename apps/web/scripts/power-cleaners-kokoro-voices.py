"""Render the coda with the existing English flashback and arena casts."""

import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np


SCRIPTS = Path(__file__).resolve().parent
SFS = SCRIPTS.parent / 'demos/sarasa'
sys.path.insert(0, str(SFS))
from formation_395_voice_cast import cast_renderer  # noqa: E402


def load_mixer():
    spec = importlib.util.spec_from_file_location('arena_mixer', SCRIPTS / 'compose-hisoka-chrollo-kokoro.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def write_voice(path, samples, rate):
    with wave.open(str(path), 'wb') as voice:
        voice.setparams((1, 2, rate, 0, 'NONE', ''))
        voice.writeframes(np.rint(samples * 32767).astype('<i2').tobytes())


def render(folder):
    mixer = load_mixer()
    engine = mixer.load_kokoro()
    config = SCRIPTS.parent / 'demos/fighting-hisoka-chrollo/chapter351-dubbing.json'
    arena = json.loads(config.read_text())['speakers']
    commentator = mixer.speaker_profiles(engine, arena)['commentator']
    childhood = cast_renderer(engine, mixer, mixer.RATE)
    lines = (
        ('lead', 3.18, 'Two men have been found dead near Heavens Arena.'),
        ('names', 2.40, 'The victims are Shalnark and Kortopi.'),
    )
    for key, length, line in lines:
        cue = dict(start=0, end=length, text=line)
        if key == 'names':
            cue['pronunciation'] = 'The victims are Shahl-nark and Kor-toh-pee.'
        samples = mixer.render_take(engine, cue, (commentator, arena['commentator']))
        write_voice(folder / f'{key}.wav', samples, mixer.RATE)
    for key, role, length, laugh in (
        ('kuroro', 'Kuroro', 1.63, 'Ah! Ha, ha ha ha!'),
        ('shalnark', 'Sharl', 1.73, 'Ha-ha-ha! Ah, ha ha!'),
    ):
        cue = dict(role=role, start=0, end=length, text=laugh, speed=1.20)
        write_voice(folder / f'{key}.wav', childhood(cue), mixer.RATE)


if __name__ == '__main__':
    render(Path(sys.argv[1]))
