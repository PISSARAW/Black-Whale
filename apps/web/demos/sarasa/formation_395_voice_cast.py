"""Kokoro casting for the childhood flashback and its adult narration."""

from functools import lru_cache
import subprocess

import numpy as np


# Embedding weights, pitch adjustment in semitones, and delivery speed multiplier.
# Franklin and Uvô are voiced as older boys. The other children use lighter registers.
CAST = {
    "Kuroro": ({"af_nova": .64, "am_liam": .36}, 2.45, .98),
    "Paku": ({"af_bella": .58, "af_heart": .42}, 2.25, 1.01),
    "Sharl": ({"af_sky": .68, "am_puck": .32}, 3.50, 1.04),
    "Franklin": ({"am_echo": .53, "am_eric": .20, "am_puck": .27}, 3.65, .99),
    "Uvô": ({"am_fenrir": .52, "am_puck": .48}, 4.05, 1.03),
    "Phinks": ({"am_puck": .59, "am_liam": .41}, 4.10, 1.03),
    "Sheera": ({"af_sarah": .62, "af_heart": .38}, 1.65, 1.0),
    "Salassa": ({"af_sky": .68, "af_river": .32}, 3.10, 1.03),
    "Machi": ({"af_kore": .66, "af_bella": .34}, 2.38, 1.04),
    "KuroroYellow": ({"af_nova": .52, "am_fenrir": .32, "am_liam": .16}, 1.05, 1.00),
    "KuroroGraffino": ({"am_fenrir": .52, "am_echo": .29, "af_nova": .19}, -1.6, 1.01),
    "KuroroBlue": ({"af_nova": .42, "am_echo": .58}, 2.0, .99),
    "AudienceChild": ({"af_heart": .77, "af_river": .23}, 3.65, 1.06),
    "SecondSpectator": ({"af_aoede": .67, "am_puck": .33}, 2.9, 1.05),
    "Clean Red": ({"am_fenrir": .43, "am_adam": .57}, .15, 1.04),
    "Clean Pink": ({"af_jessica": .64, "af_bella": .36}, .40, 1.02),
    "SalassaUvo": ({"af_sky": .47, "am_fenrir": .40, "af_river": .13}, .45, .97),
    "Feitan": ({"af_aoede": .58, "am_puck": .42}, 2.95, 1.01),
    "Nobunaga": ({"am_onyx": 1.0}, 0, 1.0),
    "Driver": ({"am_michael": .60, "am_fenrir": .40}, -1.15, 1.00),
    "Companion": ({"am_adam": .65, "am_echo": .35}, -.50, .98),
    "Guardian": ({"af_sarah": .55, "af_nicole": .45}, -.50, .98),
    "Renkon": ({"af_nicole": .53, "af_sarah": .47}, -.65, .95),
    "Narrator": ({"am_onyx": 1.0}, 0, 1.0),
    "Rizole": ({"am_michael": .72, "am_echo": .28}, -.38, 1.0),
    "Elder": ({"am_onyx": .63, "am_santa": .37}, -.80, 1.04),
}
PRONUNCIATIONS = {"Kuroro": "Kuro-ro", "Guerma": "Gair-ma"}


def retune(take, pitch, rate):
    if not pitch:
        return take
    tuned_rate = round(rate * 2 ** (pitch / 12))
    inverse = rate / tuned_rate
    filters = (f"asetrate={tuned_rate},aresample={rate},atempo={inverse:.8f},"
               f"apad=whole_len={len(take)},atrim=end_sample={len(take)}")
    output = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1",
         "-i", "pipe:0", "-af", filters, "-f", "f32le", "pipe:1"],
        input=take.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True,
    )
    tuned = np.frombuffer(output.stdout, dtype="<f4").copy()
    assert len(tuned) == len(take)
    fade = round(.008 * rate)
    tuned[:fade] *= np.linspace(0, 1, fade)
    tuned[-fade:] *= np.linspace(1, 0, fade)
    return tuned


def cast_renderer(engine, mixer, rate):
    @lru_cache(maxsize=None)
    def embedding(role):
        blend, _, _ = CAST[role]
        return sum(weight * engine.get_voice_style(voice) for voice, weight in blend.items())

    def render_phrase(cue):
        role = cue["role"]
        _, pitch, pace = CAST[role]
        spoken = cue["text"]
        for name, pronunciation in PRONUNCIATIONS.items():
            spoken = spoken.replace(name, pronunciation)
        line = {**cue, "pronunciation": spoken}
        profile = (embedding(role), {"speed": cue["speed"] * pace})
        return retune(mixer.render_take(engine, line, profile), pitch, rate) * cue.get("take_gain", 1.0)

    def render(cue):
        parts = cue.get("parts")
        if not parts:
            return render_phrase(cue)
        start = cue["start"]
        take = np.zeros(round((cue["end"] - start) * rate), dtype=np.float32)
        last = 0
        for offset, stop, words, speed, level in parts:
            phrase = dict(cue, start=start + offset, end=start + stop, text=words, speed=speed, take_gain=level)
            samples = render_phrase(phrase)
            index = round(offset * rate)
            last = index + len(samples)
            take[index:last] = samples
        return take[:last]

    return render
