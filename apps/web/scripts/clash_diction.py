"""Diction pass for Clash dialogue. Preserve the sample rate and pitch of the voice."""
import re

import numpy as np

RATE = 24000
FRAME = RATE // 200


def pauses(signal):
    """Interior low-energy regions only, leaving consonants and edge fades alone."""
    frames = signal[:len(signal) // FRAME * FRAME].reshape(-1, FRAME)
    quiet = np.sqrt(np.mean(frames**2, axis=1)) < .010
    edges = np.flatnonzero(np.diff(np.r_[False, quiet, False])).reshape(-1, 2)
    return [(int(a), int(b)) for a, b in edges if a > 6 and b < len(quiet) - 6 and b - a >= 15]


def phrase(signal, text, key, *, measured=False):
    """Adjust only existing pauses, with a short crossfade inside the quiet region."""
    call = key.startswith("call-")
    maximum = 36 if call else 88 if measured else 74
    boundaries = [m.end() / len(text) for m in re.finditer(r"[.?!…;]\s+", text)]
    changes = []
    for a, b in pauses(signal):
        proportion = (a + b) * FRAME / (2 * len(signal))
        stop = any(abs(proportion - position) < .105 for position in boundaries)
        ceiling = maximum if call or stop else (64 if measured else 52)
        if b - a > ceiling + 5:
            changes.append((a, b, ceiling - (b - a)))
        elif stop and not call and 18 <= b - a < 28:
            changes.append((a, b, 34 - (b - a)))
    for a, b, delta in reversed(changes):
        n = delta * FRAME
        mid = (a + b) * FRAME // 2
        fade = FRAME
        ramp = np.linspace(0, 1, fade)
        if n < 0:
            left = mid + n // 2
            right = left - n
            blend = (1 - ramp) * signal[left:left + fade] + ramp * signal[right:right + fade]
            signal = np.concatenate((signal[:left], blend, signal[right + fade:]))
        else:
            signal = np.concatenate((signal[:mid], np.zeros(n), signal[mid:]))
            signal[mid - fade:mid] *= 1 - ramp
            signal[mid + n:mid + n + fade] *= ramp
    return signal


def adjust(signal, text, key, limit, plan, ffmpeg):
    if plan.get("pauses"):
        signal = phrase(signal, text, key, measured=plan.get("measured", False))
    tempo = max(plan.get("tempo", 1), len(signal) / (RATE * (limit - .035)))
    if abs(tempo - 1) > .005:
        adjusted = np.frombuffer(ffmpeg(signal, "-af", f"atempo={tempo:.6f}",
                                        "-f", "f32le", "pipe:1"), dtype="<f4").copy()
        if not RATE * .1 < len(adjusted) <= limit * RATE or not np.isfinite(adjusted).all():
            raise ValueError(f"{key}: invalid adjusted duration or audio")
        adjusted[-192:] *= np.linspace(1, 0, 192)
        signal = adjusted
    return signal * min(1, .89 / np.max(np.abs(signal)))


def variants(keys, spoken):
    """Retain the reviewed batch order and the full text, including name spellings."""
    texts = {}
    for key in keys:
        text = spoken[key]
        texts[key] = text
        if key.startswith("call-"):
            second = text.replace(". ", ", ").replace(", ", " — ")
        else:
            second = text.replace("…", "...").replace(". ", " ; ").replace("’", "'")
        texts[key + "#2"] = second
    return texts


def prepare(signal, text, key, limit, measured, ffmpeg):
    # Spend the available time on spoken syllables before speeding up a long take.
    signal = phrase(signal, text, key, measured=measured)
    if len(signal) > RATE * limit * 1.35:
        raise ValueError(f"{key}: choose a shorter Qwen take")
    if len(signal) > RATE * (limit - .045):
        signal = adjust(signal, text, key, limit, {}, ffmpeg)
    return signal
