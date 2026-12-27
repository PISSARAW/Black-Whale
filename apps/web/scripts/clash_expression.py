"""Acting cues for the bilingual Clash recordings. Only synthesis sees the punctuation."""
import re

# Selection, call and combat intensity are independent of normal speaking pitch.
# A hushed character can still call for help, a loud one can still grieve.
ROLES = {
    "kurapika": ("resolve", 0.62, 0.79),
    "hisoka": ("tease", 0.80, 0.66),
    "chrollo": ("cold", 0.38, 0.58),
    "benjamin": ("order", 0.91, 0.94),
    "tserriednich": ("taunt", 0.45, 0.59),
    "feitan": ("threat", 0.72, 0.92),
    "saiyu": ("tease", 0.86, 0.82),
    "theta": ("guard", 0.77, 0.72),
    "biscuit": ("bright", 0.84, 0.91),
    "phinks": ("challenge", 0.96, 1.0),
    "franklin": ("resolve", 0.57, 0.85),
    "machi": ("threat", 0.65, 0.76),
    "illumi": ("flat", 0.24, 0.45),
    "kalluto": ("quiet", 0.33, 0.48),
    "bonolenov": ("solemn", 0.62, 0.87),
    "shizuku": ("curious", 0.46, 0.55),
    "hinrigh": ("resolve", 0.61, 0.72),
    "mizaistom": ("order", 0.69, 0.74),
    "leorio": ("guard", 0.93, 0.92),
    "hanzo": ("tease", 0.75, 0.86),
    "rihan": ("cold", 0.37, 0.52),
    "zakuro": ("alert", 0.83, 0.74),
    "melody": ("warm", 0.39, 0.47),
    "basho": ("solemn", 0.68, 0.81),
    "camilla": ("order", 0.88, 0.74),
    "halkenburg": ("resolve", 0.78, 0.81),
    "gel": ("cold", 0.57, 0.60),
    "lynch": ("challenge", 0.88, 0.95),
    "luini": ("bright", 0.96, 0.92),
    "bill": ("guard", 0.72, 0.80),
    "furykov": ("order", 0.86, 0.83),
    "cluck": ("alert", 0.87, 0.68),
    "beyond": ("bright", 0.95, 0.98),
    "longhi": ("solemn", 0.48, 0.56),
    "musse": ("quiet", 0.29, 0.53),
    "padaille": ("challenge", 0.94, 0.97),
    "sayird": ("alert", 0.74, 0.76),
    "terebellum": ("cold", 0.46, 0.78),
    "voconte": ("taunt", 0.54, 0.61),
    "yokotani": ("taunt", 0.52, 0.55),
}


def alternate(fighter, key, text, locale):
    style, call, force = ROLES[fighter]
    if key.startswith(("effort-", "pain-")):
        if key.startswith("effort-"):
            sounds = ("Hah!", "Hyah!", "Huh!") if force >= .75 else ("Hmp!", "Hah!", "Tch!")
        else:
            sounds = ("Ouf !" if locale == "fr" else "Oof!", "Ahh!", "Ngh!")
        return sounds[int(key[-1])]
    if key.startswith("call-"):
        if "?" in text:
            return text
        if call >= .62:
            return text.rstrip(". !") + (" !" if locale == "fr" else "!")
        return text.replace(", ", "… ") if call < .4 else text
    if key == "selection":
        if style in {"bright", "challenge", "order", "alert"}:
            return text.rstrip(". !") + (" !" if locale == "fr" else "!")
        if style in {"tease", "taunt", "threat"}:
            return re.sub(r"[.,] ", "… ", text, count=1)
    return text


# Desired pitch span and final movement in semitones, relative to the speaker.
# These are soft targets, not pitches to impose on individual syllables.
CONTOURS = {
    "flat": (2.6, -0.5), "cold": (3.4, -1.6), "quiet": (3.8, -0.8),
    "resolve": (4.8, -2.0), "solemn": (4.1, -1.7), "threat": (4.6, -2.7),
    "guard": (5.5, -1.8), "order": (5.4, -2.8), "alert": (6.6, -1.2),
    "warm": (5.1, -1.3), "challenge": (7.4, -2.3), "tease": (7.5, 0.6),
    "taunt": (5.9, -1.2), "bright": (8.0, -0.7), "curious": (5.6, 2.4),
}


def direction(fighter, key, text, duels):
    style, call, force = ROLES[fighter]
    if key.startswith("effort-"):
        return "effort", 3.5 + 4 * force, -1.8, force
    if key.startswith("pain-"):
        return "pain", 4 + 4 * force, -3.2, force
    if key.startswith("call-"):
        return "call", 3 + 4.5 * call, 2.2 if text.endswith("?") else -2.4 * call, call
    if key in duels:
        style = duels[key][fighter]
    span, end = CONTOURS[style]
    if text.endswith("?"):
        end = 1.1 if style in {"threat", "taunt", "flat"} else 2.4
    if text.endswith("…"):
        end = 0.25
    return style, span, end, (span - 2) / 6


def contour(signal):
    import numpy as np
    import parselmouth as pm

    sound = pm.Sound(signal, 24000)
    pitch = sound.to_pitch(time_step=.01, pitch_floor=68, pitch_ceiling=500)
    hz = pitch.selected_array["frequency"]
    voiced = hz > 0
    if voiced.sum() < 7:
        return None
    t = pitch.xs()[voiced]
    hz = hz[voiced]
    median = np.median(hz)
    st = 12 * np.log2(hz / median)
    n = max(3, len(st) // 5)
    span = np.percentile(st, 90) - np.percentile(st, 10)
    end = np.median(st[-n:]) - np.median(st[-2*n:-n])
    return t, st, float(median), float(span), float(end)


def perform(signal, cue):
    """Emphasize a beat and gently adjust a flat or exaggerated voiced contour."""
    import numpy as np
    import parselmouth as pm
    from parselmouth.praat import call

    style, target, ending, intensity = cue
    reaction = style in {"effort", "pain"}
    measured = contour(signal)
    if measured is not None and not reaction:
        times, st, median, span, end = measured
        # Keep consonants, breathing, pauses and the actor's pitch centre intact.
        scale = np.clip((target - span) * .047, -.13, .20)
        bend = np.clip((ending - end) * .5, -1.6, 1.6)
        if span < 13 and (abs(scale) > .055 or abs(bend) > .65):
            sound = pm.Sound(signal, 24000)
            manipulation = call(sound, "To Manipulation", .01, 68, 500)
            tier = call(manipulation, "Extract pitch tier")
            count = call(tier, "Get number of points")
            points = []
            for i in range(1, count + 1):
                t = call(tier, "Get time from index", i)
                hz = call(tier, "Get value at index", i)
                tail = np.clip(1 - (times[-1] - t) / .20, 0, 1)
                shift = scale * np.clip(12 * np.log2(hz / median), -5, 5) + bend * tail
                points.append((t, hz * 2 ** (np.clip(shift, -1.8, 1.8) / 12)))
            if points:
                call(tier, "Remove points between", 0, sound.duration)
                for t, hz in points:
                    call(tier, "Add point", t, hz)
                call([tier, manipulation], "Replace pitch tier")
                y = call(manipulation, "Get resynthesis (overlap-add)").values[0]
                if len(y) == len(signal) and np.isfinite(y).all():
                    signal = y.copy()
    # Strike hard at the onset. Pain peaks a little later and loses breath.
    # A call must cut through the fight. Quiet dialogue stays close and even.
    beats = {
        "effort": (1.05, 1.32, 1.05, .72),
        "pain": (.93, 1.13, 1.18, .64),
        "call": (1.07, 1.18, 1.03, 1.10),
        "order": (1.08, 1.16, 1.02, 1.06),
        "threat": (.94, 1.00, 1.09, .92),
        "warm": (.97, 1.04, 1.02, .87),
        "solemn": (1.00, 1.04, .98, .86),
        "tease": (.97, 1.05, .95, 1.13),
        "taunt": (.95, 1.03, .97, 1.10),
    }
    beat = beats.get(style, (1, 1.10, 1.02, .97))
    gain = np.interp(np.linspace(0, 1, len(signal)), [0, .18, .65, 1], beat)
    y = signal * (1 + intensity * (gain - 1))
    return y * min(1, .89 / np.max(np.abs(y)))
