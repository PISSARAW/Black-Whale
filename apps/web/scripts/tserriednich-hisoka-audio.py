"""Design the sound of the casino and its two flashbacks against the film clock."""

import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np


RATE = 48_000
OPENING = '--opening' in sys.argv[2:]
CONTINUATION = '--continuation' in sys.argv[2:]
DIVERGENCE = '--divergence' in sys.argv[2:]
ESCAPE = '--escape' in sys.argv[2:]
SEGMENT = 0 if OPENING else 20 if CONTINUATION else 40 if DIVERGENCE else 60 if ESCAPE else None
REVISED = '--revised' in sys.argv[2:] or SEGMENT is not None
CUE_DIR = Path(__file__).resolve().parents[1] / 'demos/fighting-tserriednich-hisoka'
CUES = json.loads((CUE_DIR / 'continuationCues.json').read_text())
SCENE = json.loads((CUE_DIR / 'divergenceCues.json').read_text())
EXIT = json.loads((CUE_DIR / 'escapeCues.json').read_text())
PERFORMANCE = json.loads((CUE_DIR / 'filmDialogue.json').read_text())
DURATION = 80 if REVISED else 27

RNG = np.random.default_rng(420)
AUDIO = np.zeros((RATE * DURATION, 2))


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def place(start, samples, pan=0):
    index = round(start * RATE)
    count = min(len(samples), len(AUDIO) - index)
    if count <= 0:
        return
    stereo = np.sqrt([(1 - pan) / 2, (1 + pan) / 2])
    AUDIO[index:index + count] += samples[:count, None] * stereo


def band(seconds, window):
    t = time(seconds)
    white = RNG.standard_normal(len(t))
    kernel = np.hanning(window + 2)[1:-1]
    smooth = np.convolve(white, kernel / kernel.sum(), mode='same')
    return t, smooth / max(np.std(smooth), 1e-6)


def ring(start, volume, pitch, pan):
    t = time(.24)
    partials = np.sin(2 * np.pi * pitch * t) + .46 * np.sin(2 * np.pi * pitch * 2.64 * t)
    place(start, volume * partials * np.exp(-22 * t), pan)


def thump(start, gain, pan=0):
    t, noise = band(.32, 60)
    pressure = np.sin(2 * np.pi * (80 * t - 43 * t ** 2))
    place(start, gain * (pressure * .69 + noise * .31) * np.exp(-21 * t), pan)


def room_shot(start, pan):
    t, noise = band(.32, 8)
    body = np.sin(2 * np.pi * 95 * t) * np.exp(-27 * t)
    starts = start if isinstance(start, tuple) else (start,)
    for instant in starts:
        place(instant, .62 * noise * np.exp(-75 * t) + .24 * body, pan)
        place(instant + .067, .098 * noise * np.exp(-25 * t), -pan)
        place(instant + .114, .050 * noise * np.exp(-16 * t), pan * .40)


def card_pass(start):
    t, noise = band(.29, 14)
    envelope = np.sin(np.pi * np.minimum(1, t / .21)) ** 2
    tone = np.sin(2 * np.pi * (580 * t - 680 * t ** 2))
    place(start, envelope * (.125 * noise + .035 * tone), -.28)
    ring(start + .13, .092, 1740, .16)


def fade_envelope(t, start, end, attack=.15, release=.26):
    return np.clip((t - start) / attack, 0, 1) * np.clip((end - t) / release, 0, 1)


def spoken(directory, cue):
    name, voice, line = cue
    file = Path(directory) / (name + '.aiff')
    subprocess.run(['say', '-v', voice, '-r', '170', '-o', str(file), line], check=True)
    pcm = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(file), '-f', 'f32le',
        '-af', 'highpass=f=125,lowpass=f=6200', '-ac', '1', '-ar', str(RATE), '-',
    ])
    raw = np.frombuffer(pcm, dtype='<f4')
    active = np.flatnonzero(np.abs(raw) > np.max(np.abs(raw)) * .022)
    clip = raw[max(0, active[0] - 240):min(len(raw), active[-1] + 1000)]
    return clip * (.35 / max(np.max(np.abs(clip)), 1e-6))


def place_dialogue():
    with tempfile.TemporaryDirectory(prefix='bw-casino-voice-') as directory:
        questions = spoken(directory, ('hisoka', 'Daniel', 'Who are you?'))
        warning = spoken(directory, ('theta', 'Samantha', 'Close your eyes.'))
    for start in [9.84, 17.34]:
        place(start, questions, -.27)
        place(start + .087, questions * .083, .44)
    place(7.33, warning, .29)


def opening_mix():
    t, noise = band(DURATION, 340)
    vent = .013 * noise + .012 * np.sin(2 * np.pi * 54 * t + .14 * np.sin(t * .88))
    place(0, vent)
    place(0, .006 * np.sin(2 * np.pi * 103 * t) * (.5 + .5 * np.cos(t * 1.17)), -.46)
    for index, step in enumerate([.91, 1.58, 2.08, 2.61, 3.40, 4.34, 7.57, 8.11, 8.47, 8.91,
                                  9.29, 9.64, 10.02, 10.47, 10.84, 11.23, 13.88, 14.42,
                                  14.81, 15.22, 15.61, 16.22]):
        thump(step, .083 + .025 * RNG.random(), -.29 + .11 * (index % 2))

    travel, steel = band(13.58, 16)
    pulse = .34 + .66 * np.sin(2 * np.pi * (7.2 * travel - .14 * travel ** 2)) ** 4
    close = .21 + .79 * np.clip((travel - 2.0) / 4, 0, 1)
    place(6.42, .038 * steel * pulse * close, .27)
    for i, start in enumerate([6.48, 6.81, 7.07, 7.71, 8.36, 9.03, 9.77, 10.47, 11.30, 12.19,
                              12.88, 13.67, 14.56, 15.46, 16.44, 17.46, 18.55, 19.65]):
        gain = .024 + .051 * min(1, i / 8)
        ring(start, gain, 1370 + 65 * np.sin(i * .85), .27)
    if REVISED:
        return
    with tempfile.TemporaryDirectory(prefix='bw-casino-opening-') as directory:
        thought = spoken(directory, ('prince', 'Reed', 'He cleared the room. Then he sat back down.'))
    place(13.55, thought)
    place(13.61, thought * .064, -.34)


def continuation_speech():
    with tempfile.TemporaryDirectory(prefix='bw-casino-continuation-') as directory:
        for index, line in enumerate(CUES['dialogue']):
            clip = spoken(directory, ('line-' + str(index), line['voice'], line['text']))
            window = round((line['end'] - line['start']) * RATE)
            if len(clip) > window:
                clip = np.interp(np.linspace(0, len(clip) - 1, window), np.arange(len(clip)), clip)
            pan = .22 if index == 0 else -.23
            place(line['start'], clip, pan)
            place(line['start'] + .073, clip * .065, -pan)


def continuation_mix():
    t, noise = band(DURATION, 340)
    global_time = t + 20
    vent = .013 * noise + .012 * np.sin(2 * np.pi * 54 * global_time + .14 * np.sin(global_time * .88))
    memory = fade_envelope(t, CUES['theta'] - .09, CUES['forecast'], .18, .14)
    place(0, vent * (1 - .72 * memory))

    travel, steel = band(5.6, 16)
    orbit = travel + 13.58
    pulse = .34 + .66 * np.sin(2 * np.pi * (7.2 * orbit - .14 * orbit ** 2)) ** 4
    place(0, .038 * steel * pulse * (1 - np.clip((travel - 4.91) / .59, 0, 1)), .27)
    for i, start in enumerate([.69, 1.76, 2.81, 3.86, 4.89]):
        ring(start, .068, 1400 + 48 * np.sin(i + 1.7), .27)

    friction, metal = band(.31, 8)
    scuff = np.sin(np.pi * np.minimum(1, friction / .27)) ** 2 * np.exp(-7 * friction)
    place(CUES['shoe'], .105 * metal * scuff, -.57)
    ring(CUES['shoe'] + .094, .047, 810, -.56)
    thump(CUES['shoe'] + .08, .10, -.55)

    for start in [CUES['theta'] - .145, CUES['forecast'] - .155]:
        age, air = band(.24, 35)
        hush = np.sin(np.pi * age / .24) ** 2
        place(start, (.076 * air * np.exp(-3 * age)) * hush)
    room_shot((CUES['thetaShot'], CUES['thetaReplayShot']), .37)
    thump(CUES['thetaShot'] + .42, .18, -.22)
    thump(CUES['thetaReplayShot'] + .28, .087, -.4)

    impact = CUES['strike']
    if not REVISED:
        thump(13.05, .10, -.5)
    if REVISED:
        snap, rustle = band(.12, 13)
        place(impact - .052, .092 * rustle * np.sin(np.pi * snap / .12) ** 2, -.41)
    else:
        card_pass(impact - .14)
    thump(impact + .03, .19, -.23)
    thump(impact + .69, .17, -.27)
    thump(impact + 1.45, .21, -.22)
    cloth_time, cloth = band(.62, 54)
    place(CUES['hood'] - .43, .049 * cloth * np.sin(np.pi * cloth_time / .62) ** 2, -.26)
    if not REVISED:
        continuation_speech()


def previous_ambiance():
    global AUDIO, RNG
    path = Path(sys.argv[1]).resolve().parent.parent / 'continuation' / 'ambiance.wav'
    if not REVISED and path.is_file():
        with wave.open(str(path), 'rb') as source:
            if (source.getnchannels(), source.getsampwidth(), source.getframerate(),
                    source.getnframes()) == (2, 2, RATE, CUES['duration'] * RATE):
                pcm = source.readframes(source.getnframes())
                return np.frombuffer(pcm, dtype='<i2').reshape(-1, 2) / 32767

    target, rng = AUDIO, RNG
    AUDIO, RNG = np.zeros((RATE * CUES['duration'], 2)), np.random.default_rng(420)
    try:
        continuation_mix()
        return AUDIO
    finally:
        AUDIO, RNG = target, rng


def divergence_mix():
    replay = SCENE['replay']
    t, air = band(replay, 320)
    memory = fade_envelope(t, SCENE['benjamin'] - .05, replay, .09, .04)
    casino = .013 * air + .012 * np.sin(2 * np.pi * 54 * (t + 40) + .14 * np.sin((t + 40) * .88))
    quarters = .008 * air + .006 * np.sin(2 * np.pi * 116 * t + .1 * np.sin(t))
    place(0, casino * (1 - memory) + quarters * memory)

    lift, fabric = band(.62, 55)
    place(SCENE['shot'] - .72, .052 * fabric * np.sin(np.pi * lift / .62) ** 2, -.3)
    shots = (SCENE['shot'], SCENE['shot'] + .075, SCENE['shot'] + .149) if REVISED else SCENE['shot']
    room_shot(shots, -.29)
    thump(4.56, .072, .11)
    thump(5.19, .193, .07)

    if not REVISED:
        line = SCENE['voice']
        with tempfile.TemporaryDirectory(prefix='bw-casino-divergence-') as directory:
            thought = spoken(directory, ('prince', line['actor'], line['text']))
        window = round((line['end'] - line['start']) * RATE)
        if len(thought) > window:
            thought = np.interp(np.linspace(0, len(thought) - 1, window), np.arange(len(thought)), thought)
        place(line['start'], thought)
        place(line['start'] + .056, .07 * thought, .29)

    at = round(replay * RATE)
    forecast = round(CUES['forecast'] * RATE)
    AUDIO[at:] = previous_ambiance()[forecast:forecast + len(AUDIO) - at]
    heel, floor = band(.29, 26)
    place(replay + CUES['strike'] - CUES['forecast'] + .22,
          .064 * floor * np.sin(np.pi * heel / .29) ** 2, .48)


def staircase_steps():
    start = EXIT['spiral']
    for i, instant in enumerate(np.arange(start + .08, EXIT['black'], .303)):
        pan = .32 * np.sin(i * .66)
        age, grit = band(.23, 30)
        foot = (.086 * grit + .071 * np.sin(2 * np.pi * 90 * age)) * np.exp(-23 * age)
        place(instant, foot, pan)
        place(instant + .078, foot * .30, -pan)
        place(instant + .163, foot * .15, .18)
        place(instant + .267, foot * .076, -.21)


def escape_mix():
    t, air = band(DURATION, 360)
    passage = np.clip((t - EXIT['crossing'] + .13) / .78, 0, 1)
    bed = (.011 * air + .012 * np.sin(2 * np.pi * 54 * (t + 60)))
    shaft = (.014 * air + .010 * np.sin(2 * np.pi * 76 * t)) * passage
    place(0, (bed * (1 - passage) + shaft) * fade_envelope(t, 1.30, 20, .64, .22))

    at = round((CUES['forecast'] + SCENE['duration'] - SCENE['replay']) * RATE)
    clip = previous_ambiance()[at:]
    fade = np.clip((len(clip) / RATE - time(len(clip) / RATE)) / .19, 0, 1)
    AUDIO[:len(clip)] += clip * fade[:, None]

    ring(4.44, .044, 1512, .63)
    ring(4.63, .019, 1073, .38)
    footsteps = ([7.12, 7.41, 7.72, 7.98, 8.25, 8.51, 8.80]
                 + list(np.arange(8.98, 10.73, .243))
                 + [11.46, 11.82, 12.14, 12.52, 12.93, 13.27, 13.58]) if REVISED else [
                     7.08, 7.45, 7.78, 8.16, 8.55, 9.16, 9.48, 9.77, 10.13, 10.53, 11.46,
                     11.82, 12.14, 12.52, 12.93, 13.27, 13.58]
    for start in footsteps:
        thump(start, .066 + .024 * RNG.random(), .13 * np.sin(start))
    age, hinge = band(.62, 36)
    hinge_wave = np.sin(2 * np.pi * (296 * age - 104 * age ** 2))
    place(EXIT['door'] + .05, (.067 * hinge + .052 * hinge_wave) * np.sin(np.pi * age / .62) ** 2, .32)
    shuts = EXIT['spiral'] - .03
    thump(shuts, .146, -.38)
    ring(shuts + .04, .049, 623, -.34)
    staircase_steps()


def fit_voice(clip, line):
    length = round((line['end'] - line['start']) * RATE)
    if len(clip) > length:
        return np.interp(np.linspace(0, len(clip) - 1, length), np.arange(len(clip)), clip)
    return clip


def perform(directory, lines, marks):
    for index, line in enumerate(lines):
        clip = fit_voice(spoken(directory, (f"{line['role']}-{marks[0]}-{index}",
                                            line['voice'], line['text'])), line)
        if line['role'] == 'pa':
            clip = .60 * np.diff(clip, prepend=clip[0]) + .69 * clip
        pan = {'pa': .23, 'salkov': .28, 'theta': .30, 'hisoka': -.24}.get(line['role'], 0)
        for offset, end in marks:
            if offset + line['start'] >= end:
                continue
            bounded = clip[:round((end - offset - line['start']) * RATE)]
            place(offset + line['start'], bounded, pan)
            room = .25 if line['role'] == 'pa' else .075
            place(offset + line['start'] + .057, bounded * room, -pan)


def revised_speech():
    carry = 40 + SCENE['replay'] - CUES['forecast']
    replay_lines = [line for line in PERFORMANCE['continuation'] if line['start'] >= CUES['forecast']]
    with tempfile.TemporaryDirectory(prefix='bw-casino-revised-') as directory:
        perform(directory, PERFORMANCE['opening'], [(0, 20)])
        perform(directory, PERFORMANCE['continuation'], [(20, 40 + SCENE['benjamin'])])
        perform(directory, replay_lines, [(carry, 64.0)])
        perform(directory, PERFORMANCE['benjamin'], [(40, 40 + SCENE['replay'])])
        perform(directory, PERFORMANCE['escape'], [(60, 80)])


def revised_mix():
    global AUDIO, DURATION
    full = AUDIO
    DURATION = 20
    for index, mix in enumerate([opening_mix, continuation_mix, divergence_mix, escape_mix]):
        AUDIO = np.zeros((RATE * DURATION, 2))
        mix()
        start = RATE * DURATION * index
        full[start:start + RATE * DURATION] = AUDIO
    AUDIO, DURATION = full, 80
    revised_speech()
    for start in [25.53, 28.39, 30.95, 52.95]:
        age, static = band(.15, 9)
        place(start, .11 * static * np.sin(np.pi * age / .15) ** 2)



def short_mix():
    t, wind = band(DURATION, 250)
    room = sum(fade_envelope(t, start, end) for start, end in [(0, 7.3), (9.8, 14.3), (17.3, 27)])
    vent = .013 * wind + .015 * np.sin(2 * np.pi * 54 * t + .11 * np.sin(t * 1.22))
    place(0, vent * room)
    place(0, .013 * np.sin(2 * np.pi * 102 * t) * room * (.6 + .4 * np.cos(t * .93)), .52)

    rolling_time, rolling = band(4.67, 19)
    cadence = .36 + .64 * np.sin(2 * np.pi * (11.3 * rolling_time - 0.71 * rolling_time ** 2)) ** 4
    place(0, .036 * rolling * cadence * fade_envelope(rolling_time, 0, 4.67, .2, .15), .21)
    for i, start in enumerate([.12, .26, .44, .70, 1.07, 1.53, 2.06, 2.62, 3.26, 3.93]):
        ring(start, .062 - i * .002, 1530 + i * 27, .24 * np.sin(i))
    ring(4.55, .18, 1350, .1)
    thump(4.55, .09, .12)

    for start in [1.95, 2.49, 2.94, 3.36, 3.85, 24.78, 25.15, 25.61, 26.11]:
        thump(start, .079 + .035 * RNG.random(), -.49)

    for start in [7.15, 9.67, 17.15]:
        age, air = band(.24, 23)
        sweep = np.sin(2 * np.pi * (735 * age - 1260 * age ** 2))
        place(start, (.11 * air + .051 * sweep) * np.sin(np.pi * age / .24) ** 2)

    for start in [8.01, 8.94, 15.01]:
        room_shot(start, .35)

    for passage in [9.75, 17.25]:
        thump(passage + .32, .058, -.53)
        card_pass(passage + .96)
        thump(passage + 1.07, .22, -.37)
        thump(passage + 2.25, .18, -.32)

    thump(18.70, .12, .55)
    thump(15.92, .161, .27)
    thump(16.61, .09, -.32)
    thump(24.18, .085, -.57)
    place_dialogue()


if REVISED:
    revised_mix()
else:
    short_mix()

if SEGMENT is not None and '--revised' not in sys.argv[2:]:
    DURATION = 20
    first_sample = SEGMENT * RATE
    AUDIO = AUDIO[first_sample:first_sample + DURATION * RATE]

clock = time(DURATION)
attack = .0 if ESCAPE else .012 if DIVERGENCE or CONTINUATION else .035
release = .26 if ESCAPE or REVISED else .012 if DIVERGENCE else .04 if OPENING or CONTINUATION else .65
AUDIO *= fade_envelope(clock, -1 / RATE if ESCAPE else 0, DURATION, attack or 1 / RATE, release)[:, None]

with wave.open(sys.argv[1], 'wb') as output:
    output.setparams((2, 2, RATE, 0, 'NONE', ''))
    output.writeframes(np.rint(np.clip(AUDIO, -.94, .94) * 32767).astype('<i2').tobytes())
