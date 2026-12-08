"""English Kokoro dialogue and sound effects for the opening of Meteor City."""
from importlib import import_module
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

from formation_395_tour_sound import DURATION, FPS, RATE, put, timestamp
from formation_395_voice_cast import cast_renderer
from formation_395_live_dub_sound import LIVE_STEM, LIVE_LINES, live_dub_sound
from formation_395_resumption_sound import RESUMPTION_STEM, RESUMPTION_LINES, resumption_sound
from formation_395_mission_live_sound import MISSION_LIVE_STEM, MISSION_LIVE_LINES, mission_live_sound
from formation_395_mission_finale_sound import MISSION_FINALE_STEM, MISSION_FINALE_LINES, mission_finale_sound
from formation_395_after_screening_sound import AFTER_SCREENING_STEM, AFTER_SCREENING_LINES, after_screening_sound
from formation_395_ranger_sound import bandpass
from formation_395_founding_sound import FOUNDING_LINES, FOUNDING_STEM, founding_sound
from formation_395_leadership_sound import LEADERSHIP_LINES, LEADERSHIP_STEM, leadership_sound
from formation_395_troupe_decision_sound import DECISION_LINES, DECISION_STEM, troupe_decision_sound
from formation_395_three_years_sound import THREE_YEARS_STEM, THREE_YEARS_LINES, three_years_sound
from formation_395_vigil_sound import VIGIL_STEM, VIGIL_LINES, vigil_sound
from formation_395_discovery_sound import DISCOVERY_STEM, DISCOVERY_LINES, discovery_sound
from formation_395_forest_search_sound import FOREST_SEARCH_STEM, FOREST_SEARCH_LINES, forest_search_sound
from formation_395_search_call_sound import SEARCH_CALL_STEM, SEARCH_CALL_LINES, search_call_sound
from formation_395_salassa_absence_sound import ABSENCE_STEM, ABSENCE_LINES, absence_sound
from formation_395_troupe_dream_sound import DREAM_STEM, DREAM_LINES, dream_sound
from formation_395_troupe_beginnings_sound import BEGINNINGS_STEM, BEGINNINGS_LINES, beginnings_sound
from formation_395_breakdown_sound import BREAKDOWN_STEM, BREAKDOWN_LINES, breakdown_sound
from formation_395_projection_sound import PROJECTION_STEM, PROJECTION_LINES, projection_sound
from formation_395_intervention_sound import INTERVENTION_STEM, INTERVENTION_LINES, intervention_sound
from formation_395_screening_sound import SCREENING_STEM, SCREENING_LINES, screening_sound
from formation_395_recording_sound import RECORDING_STEM, RECORDING_LINES, recording_sound
from formation_395_comet_return_sound import COMET_RETURN_STEM, COMET_RETURN_LINES, comet_return_sound
from formation_395_first_script_sound import FIRST_SCRIPT_STEM, FIRST_SCRIPT_LINES, first_script_sound
from formation_395_invitation_sound import INVITATION_STEM, INVITATION_LINES, invitation_sound
from formation_395_ranger_sound import RANGER_STEM, RANGER_LINES, ranger_sound, television_voice

STEM = "Meteor-City-La-Trouvaille-20s-Survol-Kokoro-EN"
LINES = [
    dict(role="Nobunaga", start=.04, end=2.74, text="I knew that anger.", speed=.95),
    dict(role="Sharl", start=10.63, end=12.40, text="Hey, look what we found!", speed=1.09),
    dict(role="Franklin", start=14.00, end=18.94, text="Hope it's a cartoon. We can follow it even without the words.", speed=1.04),
    dict(role="Sharl", start=19.14, end=20.00, text="Last time…", speed=1.14),
]

CONTINUATION_STEM = "Meteor-City-L-Arrivee-D-Uvo-20-40s-V5-Kokoro-EN"
CONTINUATION_LINES = [
    dict(role="Sharl", start=.06, end=6.55, text="We found twenty tapes. All for learning a language nobody here even speaks.", speed=1.02),
    dict(role="Kuroro", start=6.48, end=9.51, text="Machi saw us digging here.", speed=1.05),
    dict(role="Uvô", start=12.53, end=14.85, text="Back on my turf again?", speed=1.01),
    dict(role="Uvô", start=14.87, end=16.48, text="Give it back. One death each.", speed=1.18),
    dict(role="Uvô", start=16.48, end=18.76, text="Run, and I'll kill you ten times!", speed=1.12),
    dict(role="Sharl", start=18.89, end=19.98, text="What an idiot!", speed=1.13),
]


CONFRONTATION_STEM = "Meteor-City-Le-Face-A-Face-40-60s-V5-Kokoro-EN"
CONFRONTATION_LINES = [
    dict(role="Uvô", start=.94, end=1.98, text="Nine to go!", speed=1.14),
    dict(role="Uvô", start=2.10, end=3.95, text="You're all done for!", speed=1.06),
    dict(role="Franklin", start=4.14, end=5.75, text="Hold it.", speed=.97),
    dict(role="Franklin", start=6.01, end=9.49, text="Kuroro, go check the tape. I'll stay.", speed=1.02),
    dict(role="Uvô", start=9.60, end=11.47, text="This is my spot.", speed=.99),
    dict(role="Franklin", start=11.49, end=13.60, text="Discarded stuff is fair game.", speed=1.07),
    dict(role="Uvô", start=15.94, end=16.95, text="Stop, Kuroro!", speed=1.08),
    dict(role="Franklin", start=17.06, end=18.10, text="Keep going!", speed=1.14),
]


BIKE_STEM = "Meteor-City-La-Moto-De-Phinks-60-80s-V3-Kokoro-EN"
BIKE_LINES = [
    dict(role="Phinks", start=7.12, end=8.89, text="Hey, Kuroro. What's that?", speed=1.02),
    dict(role="Kuroro", start=9.02, end=10.51, text="A tape we dug up.", speed=1.01),
    dict(role="Phinks", start=10.62, end=11.81, text="Let me borrow it.", speed=1.01),
    dict(role="Kuroro", start=11.85, end=13.44, text="When do I get it back?", speed=1.04),
    dict(role="Phinks", start=13.67, end=15.32, text="Don't tell Uvo.", speed=1.04),
    dict(role="Phinks", start=15.43, end=17.45, text="In a hundred years!", speed=.98),
]


SECOND_TAPE_STEM = "Meteor-City-La-Seconde-Cassette-80-100s-V2-Kokoro-EN"
SECOND_TAPE_LINES = [
    dict(role="Kuroro", start=4.51, end=6.22, text="Lesson twenty.", speed=1.03),
]


RIZOLE_STEM = "Meteor-City-Le-Pere-Rizole-100-120s-Kokoro-EN"
RIZOLE_LINES = [
    dict(role="Rizole", start=1.52, end=3.31, text="Kuroro! Back already?", speed=1.02),
    dict(role="Rizole", start=3.48, end=5.96, text="Studying with a tape again?", speed=.98),
    dict(role="Kuroro", start=6.19, end=8.99, text="Yes. I saw more little graves outside.", speed=1.00),
    dict(role="Rizole", start=9.27, end=12.90, text="More children are being taken. Even from our streets.", speed=1.01),
    dict(role="Rizole", start=13.08, end=16.48, text="Stay where people can see you. Don't go alone.", speed=1.02),
    dict(role="Narrator", start=17.16, end=19.96, text="No official records said we existed.", speed=.97),
]


OATH_STEM = "Meteor-City-Le-Serment-120-140s-V2-Kokoro-EN"
OATH_LINES = [
    dict(role="Narrator", start=.12, end=2.32, text="Hundreds were taken each year.", speed=1.12),
    dict(role="Narrator", start=2.39, end=4.83, text="Seven in ten were under fifteen.", speed=1.09),
    dict(role="Narrator", start=4.89, end=7.20, text="The mafia gave us safety for recruits.", speed=1.16),
    dict(role="Narrator", start=7.26, end=9.81, text="As ties grew, the elders awakened to Nen.", speed=1.14),
    dict(role="Narrator", start=9.88, end=12.21, text="Take a life, and you pay with your own.", speed=1.13),
    dict(role="Narrator", start=12.27, end=14.88, text="We accept everything. Take nothing from us.", speed=1.10),
    dict(role="Narrator", start=14.95, end=17.36, text="The Phantom Troupe was born around then.", speed=1.13),
    dict(role="Rizole", start=17.42, end=19.67, text="Go ahead. You won't be alone.", speed=1.05),
]


PLAYBACK_STEM = "Meteor-City-La-Premiere-Lecture-140-160s-Kokoro-EN"
PLAYBACK_LINES = [
    dict(role="Kuroro", start=1.31, end=3.12, text="Paku! I knew it. Hi!", speed=1.08),
    dict(role="Paku", start=3.24, end=4.40, text="Hi, Kuroro!", speed=1.04),
    dict(role="Kuroro", start=4.64, end=6.48, text="Don't tell Uvo or Phinks.", speed=1.07),
    dict(role="Paku", start=6.62, end=8.83, text="Rizole says you study with tapes.", speed=1.06),
    dict(role="Kuroro", start=9.03, end=11.95, text="Guerma and Janna are related. I read both.", speed=1.04),
    dict(role="Paku", start=12.06, end=13.43, text="You taught yourself?", speed=1.07),
    dict(role="Rizole", start=14.20, end=18.20, text="He learns quickly. And he sees what other people miss.", speed=1.03),
    dict(role="Elder", start=18.33, end=19.96, text="Bring him to the council.", speed=1.12),
]

def kokoro_renderer():
    scripts = Path(__file__).resolve().parents[2] / "scripts"
    sys.path.insert(0, str(scripts))
    mixer = import_module("compose-hisoka-chrollo-kokoro")
    return cast_renderer(mixer.load_kokoro(), mixer, RATE)


def filtered(rng, time, band):
    source = rng.normal(0, 1, len(time))
    freq = np.fft.rfftfreq(len(time), 1 / RATE)
    weight = (1 - np.exp(-(freq / band[0]) ** 2)) * np.exp(-(freq / band[1]) ** 2)
    result = np.fft.irfft(np.fft.rfft(source) * weight, len(time))
    return result / result.std()


def wind(rng, t):
    bass = filtered(rng, t, (32, 490))
    steam = filtered(rng, t, (320, 1880))
    swell = .7 + .29 * np.sin(2 * np.pi * .18 * t) + .32 * np.sin(2 * np.pi * .31 * t)
    near = .34 + .66 * np.clip((10.42 - t) / .95, 0, 1)
    return near * swell * (bass * .037 + steam * .010)


def scrap(rng, t):
    bed = np.zeros_like(t)
    attack = (1 - np.exp(-t * 420))
    for at in (0.92, 3.28, 5.79, 7.67, 9.16):
        plate = sum(np.sin(t[:8400] * 2 * np.pi * f) for f in (196, 391, 733, 1253))
        hit = plate * attack[:8400] * np.exp(-t[:8400] * 19) * rng.uniform(.013, .023)
        put(bed, at, hit)
    for at in (4.11, 5.16, 6.63, 7.23, 12.44, 13.02, 13.50, 19.30):
        close = .026 if at < 10 else .056
        grind = filtered(rng, t[:7680], (540, 4300)) * attack[:7680] * np.exp(-t[:7680] * 28)
        put(bed, at, grind * close)
    hiss = filtered(rng, t, (340, 2220))
    mist = np.interp(t, [0, 7.55, 8.02, 9.81, 10.45, 20], [0, 0, .027, .031, 0, 0])
    bed += hiss * mist
    for at, pitch, volume in ((10.46, 630, .043), (12.42, 460, .049), (13.55, 630, .037)):
        tap = np.sin(t[:3600] * 2 * np.pi * pitch) * np.exp(-t[:3600] * 77)
        put(bed, at, volume * tap)
    breath = filtered(rng, t[:RATE // 2], (410, 3400)) * np.sin(np.pi * t[:RATE // 2] / .5) ** 2
    put(bed, 13.36, breath * .028)
    return bed


def source_lines(segment):
    return (LINES, CONTINUATION_LINES, CONFRONTATION_LINES, BIKE_LINES, SECOND_TAPE_LINES, RIZOLE_LINES, OATH_LINES, PLAYBACK_LINES, RANGER_LINES, INVITATION_LINES, FIRST_SCRIPT_LINES, COMET_RETURN_LINES, RECORDING_LINES, SCREENING_LINES, INTERVENTION_LINES, PROJECTION_LINES, BREAKDOWN_LINES, LIVE_LINES, RESUMPTION_LINES, MISSION_LIVE_LINES, MISSION_FINALE_LINES, AFTER_SCREENING_LINES, BEGINNINGS_LINES, DREAM_LINES, ABSENCE_LINES, SEARCH_CALL_LINES, FOREST_SEARCH_LINES, DISCOVERY_LINES, VIGIL_LINES, THREE_YEARS_LINES, DECISION_LINES, LEADERSHIP_LINES, FOUNDING_LINES)[segment]


def guide_track(segment):
    duration = 50 if segment >= 21 else DURATION
    dialogue = np.zeros((2, duration * RATE))
    roles = ("Franklin", "Sharl", "Kuroro", "Uvô") if segment else ("Franklin", "Sharl")
    if segment == 3:
        roles += ("Phinks",)
    if segment == 5:
        roles += ("Phinks", "Rizole")
    if segment >= 6:
        roles += ("Phinks", "Rizole", "Paku")
    if segment == 7:
        roles += ("Elder",)
    if segment >= 9:
        roles += ("Elder", "Sheera", "Salassa")
    if segment >= 16:
        roles += ("AudienceChild", "SecondSpectator")
    if segment >= 17:
        roles += ("Machi", "KuroroYellow")
    if segment >= 18:
        roles += ("KuroroBlue",)
    if segment == 19:
        roles += ("KuroroGraffino",)
    if segment >= 21:
        roles += ("Nobunaga", "Feitan", "SalassaUvo")
    if segment == 24:
        roles += ("Driver", "Companion", "Guardian")
    if segment in (28, 32):
        roles += ("Renkon",)
    mouths = {role: np.zeros(duration * RATE) for role in roles}
    subtitles = []
    synthesize = kokoro_renderer()
    lines = source_lines(segment)
    for index, cue in enumerate(lines, start=1):
        start = cue["start"]
        projected = cue.get("projected", False)
        synthesis = {**cue, "end": 11.6} if "caption" in cue else cue
        line = synthesize(synthesis)
        if projected:
            line = television_voice(line[:round((cue["end"] - start) * RATE)]).copy()
            line[-min(240, len(line)):] *= np.linspace(1, 0, min(240, len(line)))

        pan, gain = (-.32, .78) if cue["role"] == "Uvô" and segment == 1 and start < 15 else (0, 1)
        if segment and cue["role"] == "Sharl":
            pan = -.16
        if segment and cue["role"] == "Kuroro":
            pan = .17
        if segment == 3 and cue["role"] == "Phinks":
            pan, gain = (-.13, .80) if start >= 15.4 else (-.17, .99)
        if segment == 4:
            gain = .78
        if segment in (5, 6):
            pan = .11 if cue["role"] == "Rizole" else -.04
            gain = .94 if cue["role"] == "Narrator" else .89
            if segment == 6 and cue["role"] == "Narrator" and 3.0 <= start <= 12.5:
                gain = .81
        if segment >= 7:
            pan, gain = (.10 if cue["role"] in ("Rizole", "Kuroro") else -.09), .91
        broadcast = cue["role"].startswith("Clean ")
        if broadcast:
            line = television_voice(line)
            pan, gain = .24, .69
        if projected:
            pan, gain = 0.06, .89
        if cue.get("group"):
            for side in range(2):
                for lag, loudness in ((.035, .28), (.061, .31), (.088, .24), (.113, .16)):
                    put(dialogue[side], start + lag + .009 * side, line * loudness)
        if cue.get("amplified"):
            line = .68 * line + .32 * television_voice(line)
            pan, gain = -.11, 1.01
            put(dialogue[0], start + .082, line * .13)
            put(dialogue[1], start + .109, line * .15)
        if segment == 27 and 24 <= start < 37:
            distance = np.interp(start, [24, 27.3, 29.4, 33.25, 37], [.73, .67, .52, .23, .13])
            line = (1 - distance) * line + distance * bandpass(line, 160, 1900)
            gain *= 1 - .35 * distance
        if segment == 17 and cue["role"] == "Uvô":
            pan, gain = .22, .93
        put(dialogue[0], start, line * gain * np.sqrt(1 - pan))
        put(dialogue[1], start, line * gain * np.sqrt(1 + pan))
        outside = (segment == 21 or segment == 22 and start >= 8) or segment in (23, 26, 27, 29, 30, 31, 32) or (segment == 28 and (start < 11 or start >= 32)) or (segment == 24 and start < 22) or (segment == 9 and start >= 5.95) or (segment == 10 and start < 8.29) or (segment == 13 and start >= 2.21) or segment == 14 or (segment == 15 and start < 5.36)
        if segment == 13 and start < 2.21:
            put(dialogue[0], start + .024, line * .076)
            put(dialogue[1], start + .039, line * .053)
        if segment >= 5 and cue["role"] != "Narrator" and not outside:
            put(dialogue[0], start + .059, line * .071)
            put(dialogue[1], start + .088, line * .053)
            put(dialogue[0], start + .146, line * .024)
            put(dialogue[1], start + .129, line * .027)
        if cue["role"] in mouths and not (projected or cue.get("thought")):
            put(mouths[cue["role"]], start, line)
        stop = min(start + len(line) / RATE + .12, cue["end"])
        caption = "[Speaking an unfamiliar language]" if broadcast else cue.get("caption", cue["text"])
        subtitles.append(f"{index}\n{timestamp(start)} --> {timestamp(stop)}\n{caption}\n")
        print(f"Kokoro · {cue['role']} · {len(line) / RATE:.2f} s", flush=True)
    return dialogue, mouths, subtitles


def lips(mouths):
    envelopes = []
    for mouth in mouths.values():
        rms = np.sqrt(np.mean(mouth.reshape(-1, RATE // FPS) ** 2, axis=1))
        envelopes.append(np.convolve(np.clip((rms - .012) * 5.2, 0, .66), [.12, .76, .12], mode="same"))
    return np.column_stack(envelopes).round(4).tolist()


def rock_and_rubble(rng, time):
    bed = np.zeros_like(time)
    for at, pitch, volume in ((10.07, 430, .061), (10.33, 263, .084), (10.58, 356, .068),
                              (10.84, 242, .078), (11.08, 186, .054), (11.58, 194, .035)):
        tail = time[:RATE // 6]
        tick = filtered(rng, tail, (430, 5600)) * .36 + np.sin(2 * np.pi * pitch * tail) * .63
        put(bed, at, volume * tick * np.exp(-tail * 48))
    for at in (0.32, 2.47, 4.65, 8.76, 11.96, 12.77, 13.11, 13.35, 15.17, 15.42, 15.68, 15.89, 18.93, 19.57):
        tail = time[:RATE // 5]
        rub = filtered(rng, tail, (330, 2900)) * np.exp(-tail * 22)
        gain = .045 if 12.6 < at < 13.5 else .024
        put(bed, at, gain * rub)
    tail = time[:RATE // 2]
    impact = np.sin(2 * np.pi * (79 * tail - 29 * tail ** 2)) * .205 * np.exp(-tail * 17)
    metal = sum(np.sin(2 * np.pi * frequency * tail) for frequency in (186, 413, 727, 993))
    metal *= .053 * np.exp(-tail * 27)
    gravel = filtered(rng, tail, (360, 5000)) * .064 * np.exp(-tail * 21)
    put(bed, 16.46, (impact + metal + gravel) * (1 - np.exp(-tail * 540)))
    put(bed, 16.63, .035 * gravel)
    return bed


def confrontation_sounds(rng, time):
    bed = np.zeros_like(time)
    for at, level in ((1.38, .034), (1.55, .077), (2.96, .13), (3.08, .046), (3.53, .028),
                      (6.72, .033), (7.02, .036), (7.30, .044), (7.572, .042), (7.83, .049),
                      (8.09, .044), (8.34, .045), (8.61, .039), (8.903, .037), (9.22, .034),
                      (9.61, .032), (10.10, .027), (10.58, .024),
                      (13.99, .056), (14.30, .047), (14.76, .033), (14.81, .063), (15.19, .035),
                      (15.59, .050), (15.67, .065), (15.81, .052), (16.32, .071), (16.40, .061),
                      (16.78, .032), (17.12, .043), (17.46, .037), (17.80, .046),
                      (18.14, .035), (18.48, .034), (18.83, .031), (19.23, .025), (19.68, .019)):
        tail = time[:RATE // 4]
        grit = filtered(rng, tail, (115, 3700))
        put(bed, at, level * grit * (1 - np.exp(-tail * 210)) * np.exp(-tail * 22))
    tail = time[:RATE // 2]
    impact = np.sin(2 * np.pi * (68 * tail - 29 * tail ** 2))
    put(bed, 2.96, .26 * impact * np.exp(-tail * 14) * (1 - np.exp(-tail * 210)))
    landing = filtered(rng, tail, (100, 1450))
    put(bed, .36, .14 * impact * np.exp(-tail * 26) * (1 - np.exp(-tail * 350)))
    put(bed, .77, .09 * landing * np.exp(-tail * 22) * (1 - np.exp(-tail * 210)))
    for at, level in ((14.04, .20), (14.88, .25), (15.72, .35), (15.76, .19),
                      (17.30, .061), (18.03, .043)):
        scrape = filtered(rng, tail, (280, 2900))
        transient = (impact + .58 * scrape) * (1 - np.exp(-tail * 370)) * np.exp(-tail * 33)
        put(bed, at, level * transient)
    lash = filtered(rng, time[:RATE // 6], (475, 2800))
    lash *= np.sin(np.linspace(0, np.pi, len(lash))) ** 2
    for at, level in ((13.83, .036), (14.68, .047), (15.54, .061)):
        put(bed, at, level * lash)
    plastic = np.sin(2 * np.pi * 710 * tail) + .43 * np.sin(2 * np.pi * 1150 * tail)
    put(bed, 6.17, .047 * plastic * (1 - np.exp(-tail * 400)) * np.exp(-tail * 70))
    air = time[:int(1.42 * RATE)]
    swish = filtered(rng, air, (120, 1770))
    put(bed, 1.54, .055 * swish * np.sin(np.pi * air / 1.42) ** 2)
    engine_start = 19.70
    engine = time[time >= engine_start] - engine_start
    phase = 2 * np.pi * (23 * engine + 1.6 * engine ** 2 + .58 * np.sin(5.2 * engine))
    rev = np.sin(phase) + .68 * np.sin(2 * phase) + .35 * np.sin(4 * phase)
    rev *= np.minimum(1, engine / .30) * .067
    put(bed, engine_start, rev)
    return bed


def bike_sound(rng, time):
    elapsed = time + .30
    approaching = 23 + 3.2 * elapsed + 2.9 * np.cos(5.2 * elapsed)
    throttle = np.interp(time, [0, 1.35, 3.44, 4.70, 5.90, 15.45, 16.87, 18.1, 20],
                         [31, 35, 46, 39, 22, 21, 49, 54, 48])
    throttle += 11 * np.exp(-((time - 3.76) / .34) ** 2)
    frequency = approaching * np.maximum(0, 1 - time / 1.45) + throttle * np.minimum(1, time / 1.45)
    phase0 = 2 * np.pi * (23 * .30 + 1.6 * .30 ** 2 + .58 * np.sin(5.2 * .30))
    phase = phase0 + 2 * np.pi * (np.cumsum(frequency) - frequency[0]) / RATE
    level = np.interp(time, [0, 2.17, 3.6, 4.81, 5.85, 6.32, 7.12, 15.55, 16.45, 17.60, 19.99],
                     [.067, .126, .145, .128, .022, .010, .013, .020, .123, .064, .010])
    rev = np.sin(phase) + .68 * np.sin(2 * phase) + .35 * np.sin(4 * phase)
    rev *= level * (1 + .11 * np.sin(phase * .49))
    air = filtered(rng, time, (125, 1900))
    bed = rev + air * level * .1
    # A muted bass pickup carries Kuroro's look into the wheel and rider cuts.
    for at, note, volume in ((2.78, 82.4, .037), (3.53, 82.4, .057), (3.86, 110, .040),
                             (4.22, 123.47, .049), (4.68, 98, .032), (15.82, 82.4, .034)):
        tail = time[:round(RATE * .6)]
        pluck = np.sin(2 * np.pi * note * tail) + .47 * np.sin(4 * np.pi * note * tail)
        put(bed, at, volume * pluck * np.exp(-tail * 9.5) * (1 - np.exp(-tail * 375)))
    for at, duration, level in ((3.28, 1.34, .024), (4.72, 1.21, .044), (15.81, 1.13, .051)):
        tail = time[:round(RATE * duration)]
        gravel = filtered(rng, tail, (430, 4700))
        put(bed, at, level * gravel * np.sin(np.pi * tail / duration) ** 2)
    slide = time[:round(RATE * 1.15)]
    scrape = filtered(rng, slide, (650, 5400))
    chatter = (.53 + .47 * np.sin(2 * np.pi * (36 * slide - 9 * slide ** 2)) ** 2)
    put(bed, 4.81, .105 * scrape * chatter * np.sin(np.pi * slide / 1.15) ** .68)
    for at, pitch, level in ((5.83, 265, .053), (6.14, 304, .023), (12.52, 690, .047), (15.72, 475, .034)):
        tail = time[:RATE // 4]
        tap = np.sin(2 * np.pi * pitch * tail) + .53 * np.sin(2 * np.pi * pitch * 1.7 * tail)
        put(bed, at, level * tap * (1 - np.exp(-tail * 350)) * np.exp(-tail * 31))
    return bed


def second_tape_sound(rng, time):
    bed = np.zeros_like(time)
    motor = time[:round(RATE * 2.15)]
    old_phase = 2 * np.pi * (47.6 * motor - 1.57 * motor ** 2)
    put(bed, 0, .013 * (np.sin(old_phase) + .36 * np.sin(2 * old_phase)) * np.exp(-motor * 1.58))
    for at, level in ((1.85, .013), (2.43, .038), (2.91, .023), (3.44, .021), (6.93, .020), (13.73, .013)):
        tail = time[:RATE // 3]
        cloth = filtered(rng, tail, (430, 3400)) * (1 - np.exp(-tail * 145)) * np.exp(-tail * 15)
        put(bed, at, level * cloth)
    for at, pitch, level in ((3.52, 565, .025), (4.28, 722, .041), (5.53, 554, .036)):
        tail = time[:RATE // 4]
        tap = np.sin(2 * np.pi * pitch * tail) + .47 * np.sin(2 * np.pi * pitch * 1.93 * tail)
        put(bed, at, level * tap * (1 - np.exp(-tail * 410)) * np.exp(-tail * 63))
    for at, volume in ((7.29, .046), (9.94, .012)):
        tail = time[:round(RATE * 3.8)]
        bell = sum(np.sin(2 * np.pi * pitch * tail) * gain * np.exp(-decay * tail)
                   for pitch, gain, decay in ((147, .63, .72), (294, 1, 1.27), (415, .37, 1.72), (734, .13, 3.85)))
        put(bed, at, volume * bell * (1 - np.exp(-tail * 120)))
    for at in (7.53, 7.88, 8.24, 8.59, 8.94, 9.29, 9.64, 9.99, 10.34, 10.68, 11.03,
               11.38, 11.73, 12.10, 12.48, 12.84, 13.06, 14.11, 14.45, 14.81, 15.15, 15.49,
               15.84, 16.19, 16.54, 16.89, 17.24, 17.59, 17.95, 18.29, 18.65, 18.99, 19.34, 19.69):
        tail = time[:RATE // 4]
        tread = filtered(rng, tail, (130, 2800)) * (1 - np.exp(-tail * 190)) * np.exp(-tail * 26)
        put(bed, at, tread * rng.uniform(.013, .023) * (1.1 if 10.24 < at < 12.9 else .72))
        if at >= 18.65:
            put(bed, at + .049, .004 * tread)
            put(bed, at + .096, .0017 * tread)
    leaf = time[:round(RATE * .78)]
    put(bed, 13.35, .0057 * filtered(rng, leaf, (700, 5400)) * np.sin(np.pi * leaf / .78) ** 2)
    return bed


def rizole_sound(rng, time):
    bed = np.zeros_like(time)
    for at, level in ((.04, .020), (.39, .023), (.74, .022), (1.09, .021), (1.43, .021), (1.79, .019),
                      (2.16, .017), (2.52, .017), (2.93, .013), (3.23, .011)):
        tail = time[:RATE // 4]
        strike = filtered(rng, tail, (174, 2800)) * (1 - np.exp(-tail * 210)) * np.exp(-tail * 26)
        put(bed, at, level * strike)
        put(bed, at + .07, level * .26 * strike)
        put(bed, at + .15, level * .12 * strike)
    for at, duration, level in ((1.64, .29, .017), (2.12, .43, .014), (6.14, .44, .009),
                                (11.57, .33, .009)):
        tail = time[:round(RATE * duration)]
        paper = filtered(rng, tail, (740, 4100)) * np.sin(np.pi * tail / duration) ** 2
        put(bed, at, level * paper)
    exterior = filtered(rng, time, (90, 690)) * .011
    exterior *= np.interp(time, [0, .66, 2.00, 13.29, 13.87, 17.15, 20], [.5, .47, .12, .12, .68, 1, 1])
    return bed + exterior


def oath_sound(rng, time):
    bed = np.zeros_like(time)
    interior = filtered(rng, time, (118, 1000))
    wind = filtered(rng, time, (90, 690))
    bed += wind * np.interp(time, [0, 7.12, 7.40, 20], [.011, .011, 0, 0])
    bed += interior * np.interp(time, [0, 8.39, 8.74, 12.51, 12.62, 14.87, 18.10, 20],
                                [0, 0, .0057, .0057, .0038, .0045, .006, .004])
    for at, duration, level in ((9.13, .47, .012), (13.94, .98, .021)):
        tail = time[:round(RATE * duration)]
        foley = filtered(rng, tail, (430, 3300)) * np.sin(np.pi * tail / duration) ** 2
        put(bed, at, level * foley)
    for at, level in ((19.48, .018), (19.68, .017), (19.87, .015)):
        tail = time[:RATE // 4]
        strike = filtered(rng, tail, (140, 2800)) * (1 - np.exp(-tail * 190)) * np.exp(-tail * 23)
        put(bed, at, level * strike)
        put(bed, at + .07, level * .09 * strike)
    for at, pitch, volume in ((15.60, 187, .039),):
        tail = time[:RATE // 4]
        tap = np.sin(2 * np.pi * pitch * tail) + .21 * np.sin(4 * np.pi * pitch * tail)
        put(bed, at, volume * tap * (1 - np.exp(-tail * 300)) * np.exp(-tail * 39))
    secret = np.interp(time, [0, 7.25, 8.10, 16.83, 17.36, 20], [0, 0, .81, .83, 0, 0])
    bed += secret * (.008 * np.sin(2 * np.pi * 59 * time) + .004 * np.sin(2 * np.pi * 88.5 * time))
    return bed


def playback_sound(rng, time):
    room = filtered(rng, time, (90, 970))
    bed = room * np.interp(time, [0, .57, 7.7, 13.41, 13.52, 20], [.004, .005, .006, .005, .008, .006])
    for at in (.06, .25, .48, .90, 1.16, 4.59, 4.85, 5.14, 5.40, 5.67, 5.95, 6.25, 6.52, 6.79, 7.06, 7.32, 7.61):
        tail = time[:RATE // 6]
        strike = filtered(rng, tail, (158, 2640)) * (1 - np.exp(-tail * 190)) * np.exp(-tail * 29)
        put(bed, at, strike * .025)
    for at, pitch, volume in ((.42, 650, .028), (1.04, 275, .017), (6.54, 242, .030),
                              (8.81, 460, .032), (9.13, 652, .047), (9.24, 389, .029)):
        tail = time[:RATE // 4]
        tap = np.sin(2 * np.pi * pitch * tail) + .21 * np.sin(4 * np.pi * pitch * tail)
        put(bed, at, volume * tap * (1 - np.exp(-tail * 390)) * np.exp(-tail * 55))
    static = np.interp(time, [0, 9.20, 9.41, 9.60, 10.77, 13.42, 13.50, 20],
                       [0, 0, .035, .013, .011, .008, 0, 0])
    bed += static * (filtered(rng, time, (670, 4520)) + .62 * np.sin(2 * np.pi * 87 * time))
    return bed


def original_bed(segment):
    rng = np.random.default_rng(970395 + segment)
    duration = 50 if segment >= 21 else DURATION
    t = np.arange(duration * RATE) / RATE
    weather = wind(rng, t + 20 * segment)
    objects = (scrap, rock_and_rubble, confrontation_sounds, bike_sound, second_tape_sound, rizole_sound, oath_sound, playback_sound, ranger_sound, invitation_sound, first_script_sound, comet_return_sound, recording_sound, screening_sound, intervention_sound, projection_sound, breakdown_sound, live_dub_sound, resumption_sound, mission_live_sound, mission_finale_sound, after_screening_sound, beginnings_sound, dream_sound, absence_sound, search_call_sound, forest_search_sound, discovery_sound, vigil_sound, three_years_sound, troupe_decision_sound, leadership_sound, founding_sound)[segment](rng, t)
    if segment == 1:
        weather *= np.interp(t, [0, 9.65, 10.04, 12.22, 14.72, 15.16, 20], [1, 1, .41, .40, .52, .9, .92])
    if segment == 4:
        weather *= np.interp(t, [0, 6.98, 7.65, 17.72, 19.22, 20], [.92, .91, .68, .68, .11, .065])
    if segment == 5:
        weather *= np.interp(t, [0, .82, 16.48, 17.32, 20], [.065, .035, .035, .58, .62])
    if segment == 6:
        weather *= np.interp(t, [0, 2.52, 2.84, 12.62, 20], [.62, .60, .12, .06, .035])
    if segment >= 7:
        weather *= .027
    return weather, objects


def main(output, segment):
    duration = 50 if segment >= 21 else DURATION
    t = np.arange(duration * RATE) / RATE
    dialogue, mouths, subtitles = guide_track(segment)
    stem = (STEM, CONTINUATION_STEM, CONFRONTATION_STEM, BIKE_STEM, SECOND_TAPE_STEM, RIZOLE_STEM, OATH_STEM, PLAYBACK_STEM, RANGER_STEM, INVITATION_STEM, FIRST_SCRIPT_STEM, COMET_RETURN_STEM, RECORDING_STEM, SCREENING_STEM, INTERVENTION_STEM, PROJECTION_STEM, BREAKDOWN_STEM, LIVE_STEM, RESUMPTION_STEM, MISSION_LIVE_STEM, MISSION_FINALE_STEM, AFTER_SCREENING_STEM, BEGINNINGS_STEM, DREAM_STEM, ABSENCE_STEM, SEARCH_CALL_STEM, FOREST_SEARCH_STEM, DISCOVERY_STEM, VIGIL_STEM, THREE_YEARS_STEM, DECISION_STEM, LEADERSHIP_STEM, FOUNDING_STEM)[segment]
    (output / "mouth.json").write_text(json.dumps(lips(mouths)))
    (output / f"{stem}.en.srt").write_text("\n".join(subtitles), encoding="utf-8")
    weather, objects = original_bed(segment)
    stereo = np.column_stack((
        dialogue[0] + weather + .91 * objects,
        dialogue[1] + .87 * weather + objects,
    ))
    stereo = np.clip(stereo * np.minimum(1, (duration - t[:, None]) * 35), -.95, .95)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
        "-i", "pipe:0", "-c:a", "pcm_s16le", str(output / "sound.wav"),
    ], input=stereo.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    mode = 32 if "--founding" in sys.argv[2:] else 31 if "--leadership" in sys.argv[2:] else 30 if "--troupe-decision" in sys.argv[2:] else 29 if "--three-years" in sys.argv[2:] else 28 if "--vigil" in sys.argv[2:] else 27 if "--discovery" in sys.argv[2:] else 26 if "--forest-search" in sys.argv[2:] else 25 if "--search-call" in sys.argv[2:] else 24 if "--salassa-absence" in sys.argv[2:] else 23 if "--troupe-dream" in sys.argv[2:] else 22 if "--troupe-beginnings" in sys.argv[2:] else 21 if "--after-screening" in sys.argv[2:] else 20 if "--mission-finale" in sys.argv[2:] else 19 if "--mission-live" in sys.argv[2:] else 18 if "--mission-resumption" in sys.argv[2:] else 17 if "--live-dub-start" in sys.argv[2:] else 16 if "--projection-breakdown" in sys.argv[2:] else 15 if "--projector-start" in sys.argv[2:] else 14 if "--salassa-intervenes" in sys.argv[2:] else 13 if "--screening-day" in sys.argv[2:] else 12 if "--before-recording" in sys.argv[2:] else 11 if "--comet-return" in sys.argv[2:] else 10 if "--first-script" in sys.argv[2:] else 9 if "--sunday-invitation" in sys.argv[2:] else 8 if "--clean-rangers" in sys.argv[2:] else 7 if "--first-playback" in sys.argv[2:] else 6 if "--meteor-oath" in sys.argv[2:] else 5 if "--rizole" in sys.argv[2:] else 4 if "--second-tape" in sys.argv[2:] else 3 if "--bike-arrival" in sys.argv[2:] else 2 if "--confrontation" in sys.argv[2:] else int("--continuation" in sys.argv[2:])
    main(Path(sys.argv[1]), mode)
