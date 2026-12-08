"""Kokoro dub and per-frame mouth cues for the Tokyoland opening."""
import importlib.util
import json
from pathlib import Path
import sys
import wave

import numpy as np

SCRIPTS = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPTS.parent / 'demos/sarasa'))
from formation_395_ranger_sound import bandpass, cue_music
from formation_395_voice_cast import cast_renderer, retune

DURATION = 20
FPS = 24
LINES = (
    ('orange', 'Salassa', 2.45, 6.14, -.18, "It's called Tokyoland, but the park's actually in Chiba."),
    ('red', 'Kuroro', 6.35, 10.64, .18, "Those lines are long. Want to go on the rides together?"),
    ('pink', 'Paku', 11.46, 14.33, .28, "Stay away from the guy I like. Got it?"),
    ('purple', 'Sheera', 14.70, 19.35, -.28, "You only liked him when you heard what he makes. I just took a little longer!"),
)
TRAP_LINES = (
    ('purple', 'Sheera', 1.06, 3.80, -.24, "Fine. You two can go on the ride."),
    ('pink', 'Paku', 7.25, 9.81, .10, "Yellow? How did you get over there?"),
    ('graffino', 'Kuroro', 13.55, 16.17, .05, "Welcome to my painted playground, Pink!"),
    ('pink', 'Paku', 17.95, 18.89, .0, "Whoa!"),
)
CHASE_LINES = (
    ('purple', 'Sheera', 2.19, 3.50, -.20, "Pink? Pink!"),
    ('orange', 'Salassa', 5.18, 8.33, .22, "Look. That paint trail leads out of the park."),
    ('red', 'Kuroro', 10.01, 13.12, .23, "The hideout's this way. Come on, Green!"),
    ('green', 'Kuroro', 13.65, 17.76, -.22, "Hold on, Red! We should wait for Blue and Yellow!"),
)
CLIFF_LINES = (
    ('green', 'Kuroro', .54, 2.43, -.23, "Red! Slow down!"),
    ('purple', 'Sheera', 5.18, 7.61, -.24, "Pink got distracted by a handsome guy."),
    ('orange', 'Salassa', 7.83, 10.02, .24, "You were making eyes at him, too!"),
    ('red', 'Kuroro', 13.95, 16.24, .10, "There you are, Graffino!"),
    ('red', 'Kuroro', 17.10, 18.66, .10, "Let Pink go!"),
)
REVEAL_LINES = (
    ('graffino', 'Kuroro', 3.18, 5.94, .04, "Ha! Ha-ha-ha! Ha!"),
    ('graffino', 'Kuroro', 6.20, 8.23, .04, "Too bad, Cleaners!"),
    ('graffino', 'Kuroro', 12.64, 15.03, .04, "Pink is with us now."),
    ('graffino', 'Kuroro', 15.64, 19.03, .04, "Ganguro's makeup has her under our spell."),
)
RETURN_LINES = (
    ('graffino', 'Kuroro', 1.49, 5.87, .04, "Soon the whole world will wear the colors of darkness. For the King of the Makuro!"),
    ('red', 'Kuroro', 7.07, 11.04, -.11, "Paint her face all you want. You'll never stain her heart."),
    ('red', 'Kuroro', 11.49, 14.19, -.10, "Trust is stronger than any detergent."),
    ('blue', 'Kuroro', 17.78, 19.25, .20, "Red! She's back with us!"),
)
ASSEMBLE_LINES = (
    ('graffino', 'Kuroro', 1.44, 3.64, .02, "Go, my filthy crew! Get them!"),
    ('red', 'Kuroro', 6.54, 8.08, .08, "Go ahead. Get us dirty!"),
    ('pink', 'Paku', 8.23, 10.26, -.12, "We'll clean it up every time."),
    ('blue', 'Kuroro', 10.40, 12.43, .14, "Giving up makes it worse."),
    ('purple', 'Sheera', 12.57, 14.13, -.15, "Together we're stronger."),
    ('yellow', 'KuroroYellow', 14.27, 15.92, .09, "Fondue with friends!"),
    ('orange', 'Salassa', 16.02, 17.64, -.11, "We can clean anything!"),
    ('green', 'Kuroro', 17.75, 19.88, .09, "Even the toughest spots!"),
)
FUSION_CAST = (
    ('red', 'Kuroro', .0), ('pink', 'Paku', -.26), ('blue', 'Kuroro', .27),
    ('purple', 'Sheera', .38), ('yellow', 'KuroroYellow', -.13),
    ('orange', 'Salassa', .18), ('green', 'Kuroro', -.38),
)
FUSION_LINES = tuple(
    (character, role, start, end, pan, words)
    for start, end, words in ((1.38, 4.05, 'Combine our Clean Powers!'), (7.02, 8.53, 'Clean Sweep!'))
    for character, role, pan in FUSION_CAST
)
APPLAUSE_LINES = (
    ('child', 'AudienceChild', 7.76, 8.91, -.26, 'Clean Sweep!'),
    ('second_child', 'SecondSpectator', 9.02, 10.43, .23, 'My turn! Clean Sweep!'),
    ('rizole', 'Rizole', 12.75, 16.40, -.13, 'You made everyone so happy, Chrollo. You have real talent.'),
    ('kuroro', 'Kuroro', 16.85, 19.65, .16, "I couldn't have done it without the three of them."),
)
SCENES = {
    'opening': LINES, 'trap': TRAP_LINES, 'chase': CHASE_LINES, 'cliff': CLIFF_LINES,
    'reveal': REVEAL_LINES, 'return': RETURN_LINES, 'assemble': ASSEMBLE_LINES, 'fusion': FUSION_LINES,
    'applause': APPLAUSE_LINES,
}


def audio_engine():
    spec = importlib.util.spec_from_file_location('arena_sound', SCRIPTS / 'compose-hisoka-chrollo-kokoro.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def chase_bed(bustle, time, rng, rate):
    bustle *= np.interp(time, [0, 1.40, 4, 9.8, 20], [0, .28, .58, .48, .48])
    score = cue_music('Power Cleaners', 9.25, DURATION)
    lift = np.interp(time[:len(score)], [0, 2, 8.85, 10.2, 12, 20], [0, .035, .045, .18, .24, .24])
    bustle[:len(score)] += lift * score
    steps = np.arange(10.27, 19.91, .21)
    foot_time = np.arange(round(.09 * rate)) / rate
    thud = np.sin(2 * np.pi * (110 * foot_time - 330 * foot_time ** 2))
    grain = bandpass(rng.normal(size=len(thud)), 250, 2250)
    for i, start in enumerate(steps):
        offset = round(start * rate)
        level = [.023, .033, .018, .027][i % 4]
        bustle[offset:offset + len(thud)] += level * (thud + .65 * grain) * np.exp(-foot_time * 38)


def cliff_bed(bustle, time, rng, rate):
    score = cue_music('Power Cleaners', 29.25, DURATION)
    arc = np.interp(time[:len(score)], [0, 3.5, 5, 10, 11.6, 14, 17.2, 20],
                    [.24, .24, .13, .11, .23, .11, .05, .09])
    bustle[:len(score)] += arc * score
    wind = bandpass(rng.normal(size=len(time)), 105, 870)
    air = np.interp(time, [0, 2.5, 5.5, 10.4, 12.2, 20], [0, .003, .026, .017, .051, .027])
    bustle += wind * air
    step_time = np.arange(round(.11 * rate)) / rate
    grit = bandpass(rng.normal(size=len(step_time)), 350, 3600)
    tread = (.5 * grit + np.sin(2 * np.pi * 91 * step_time)) * np.exp(-step_time * 42)
    for i, start in enumerate(np.arange(.12, 4.88, .22)):
        at = round(start * rate)
        bustle[at:at + len(tread)] += (.029 + .011 * (i % 3)) * tread


def reveal_bed(bustle, time, rng, rate):
    wind = bandpass(rng.normal(size=len(time)), 105, 870)
    air = np.interp(time, [0, 3, 5.6, 8.3, 10.5, 16.8, 20], [.024, .031, .025, .04, .016, .008, .016])
    score = cue_music('Power Cleaners', 12.8, DURATION)
    lift = np.interp(time[:len(score)], [0, 2.45, 3.30, 8.15, 11.76, 15.5, 20],
                     [.045, .18, .046, .075, .14, .041, .063])
    breath = .58 + .42 * np.sin(2 * np.pi * .66 * time) ** 2
    glow = np.interp(time, [0, 8.4, 10.7, 16.9, 20], [0, 0, .018, .027, .016])
    bustle[:] = .20 * bustle + wind * air + glow * breath * np.sin(2 * np.pi * (61 * time + .22 * time ** 2))
    bustle[:len(score)] += lift * score


def return_bed(bustle, time, rng, rate):
    wind = bandpass(rng.normal(size=len(time)), 92, 813)
    air = np.interp(time, [0, 3.2, 6.1, 10.1, 13.7, 17.45, 20], [.016, .024, .044, .017, .013, .008, .015])
    score = cue_music('Power Cleaners', 31.7, DURATION)
    lift = np.interp(time[:len(score)], [0, 2.7, 6.5, 9.0, 13.7, 17.14, 19.1, 20],
                     [.07, .065, .12, .07, .092, .19, .23, .23])
    release = np.exp(-((time - 16.63) / .37) ** 2)
    shimmer = sum(np.sin(2 * np.pi * freq * time) for freq in (388, 522, 782)) / 3
    bustle[:] = .20 * bustle + wind * air + .028 * release * shimmer
    bustle[:len(score)] += lift * score


def assemble_bed(bustle, time, rng, rate):
    score = cue_music('Power Cleaners', 12.12, DURATION)
    accents = np.interp(time[:len(score)], [0, 3.6, 4.9, 6.36, 10.54, 15.6, 18.5, 20],
                         [.04, .063, .24, .12, .13, .15, .16, .21])
    wind = bandpass(rng.normal(size=len(time)), 109, 1130)
    rolling = np.interp(time, [0, 2.78, 4.65, 6.53, 12.1, 20], [.01, .019, .064, .052, .017, .011])
    tread = np.sin(2 * np.pi * 83 * time) * (.42 + .58 * np.sin(2 * np.pi * 8.6 * time) ** 2)
    charge = np.interp(time, [0, 2.82, 4.14, 6.2, 8.2, 12.8, 20], [0, 0, .018, .035, .028, .003, 0])
    focus = np.interp(time, [0, 17.63, 18.78, 19.85, 20], [0, 0, .014, .030, 0])
    bustle[:] = .20 * bustle + rolling * wind + charge * tread + focus * np.sin(2 * np.pi * (282 * time + .19 * time ** 2))
    bustle[:len(score)] += accents * score


def fusion_bed(bustle, time, rng, rate):
    score = cue_music('Power Cleaners', 14.3, DURATION)
    mix = np.interp(time[:len(score)], [0, 1, 3.1, 4.0, 6.7, 7.5, 8.5, 12.9, 17.4, 20],
                    [.22, .20, .09, .31, .26, .12, .40, .37, .25, .16])
    lift = np.interp(time, [0, .56, 1.78, 3.22, 4.4, 7.70, 8.25, 10.1, 12.9, 20],
                     [.014, .025, .08, .036, .01, .11, .13, .08, .013, 0])
    air = bandpass(rng.normal(size=len(time)), 190, 3650)
    pulse = np.exp(-((time - 7.92) / .32) ** 2) * np.sin(2 * np.pi * (86 * time - 2 * time ** 2))
    ping = np.exp(-((time - 1.31) / .25) ** 2)
    glitter = .37 * np.sin(2 * np.pi * 827 * time) + .52 * np.sin(2 * np.pi * 1093 * time)
    bustle[:] = .30 * bustle + air * lift + .098 * pulse + .06 * ping * glitter
    bustle[:len(score)] += mix * score


def applause_bed(bustle, time, rng, rate):
    score = cue_music('Power Cleaners', 34.30, DURATION)
    stage_sound = np.interp(time[:len(score)], [0, .83, 1.24, 2.45, 3.25, 20], [.16, .15, .076, .056, 0, 0])
    bustle[:len(score)] += stage_sound * score
    buzz = bandpass(rng.normal(size=len(time)), 235, 1460)
    crowd = np.interp(time, [0, .58, 1.18, 2.42, 5.79, 7.26, 10.77, 11.55, 11.66, 20],
                      [0, 0, .021, .047, .057, .025, .015, .014, 0, 0])
    bustle += buzz * crowd * (1.14 + .41 * np.sin(time * 16.7) ** 2)
    width = round(.084 * rate)
    tail = time[:width]
    for seat in range(34):
        clap = bandpass(rng.normal(size=width), 380 + seat * 13, 3770 + seat * 23)
        clap *= np.exp(-tail * 83) * (.68 + .32 * np.sin(tail * 520) ** 2)
        interval = .28 + .16 * rng.random()
        start = .84 + .68 * rng.random()
        for beat in np.arange(start, 11.52, interval):
            at = round((beat + rng.uniform(-.041, .041)) * rate)
            gain = .084 + .117 * (seat % 9 == 0)
            bustle[at:at + width] += clap * gain * crowd[at] / .057
    outdoors = bandpass(rng.normal(size=len(time)), 85, 995)
    bustle += outdoors * .021 * np.interp(time, [0, 11.52, 11.86, 20], [0, 0, 1, 1])


def park_bed(rate, scene):
    time = np.arange(DURATION * rate) / rate
    rng = np.random.default_rng(396)
    air = bandpass(rng.normal(size=len(time)), 190, 1850)
    bustle = air * (.018 + .008 * np.sin(2.4 * time) ** 2 + .004 * np.sin(16 * time))
    if scene == 'applause':
        applause_bed(bustle, time, rng, rate)
    elif scene == 'fusion':
        fusion_bed(bustle, time, rng, rate)
    elif scene == 'assemble':
        assemble_bed(bustle, time, rng, rate)
    elif scene == 'return':
        return_bed(bustle, time, rng, rate)
    elif scene == 'reveal':
        reveal_bed(bustle, time, rng, rate)
    elif scene == 'cliff':
        cliff_bed(bustle, time, rng, rate)
    elif scene == 'chase':
        chase_bed(bustle, time, rng, rate)
    else:
        music = cue_music('Power Cleaners', 26.5 if scene == 'trap' else 6.5, DURATION)
        bustle[:len(music)] += .12 * music
    if scene == 'trap':
        bustle *= np.interp(time, [0, 5, 10.5, 12.5, 17.1, 19.9], [1, .9, .40, .24, .12, 0])
        for start, span, low, high, gain in (
            (4.72, .68, 570, 1010, .051), (10.91, .26, 245, 180, .071),
            (11.26, 1.65, 155, 74, .031), (16.88, 2.7, 385, 58, .080),
        ):
            tick = np.arange(round(span * rate)) / rate
            chirp = np.sin(2 * np.pi * (low * tick + (high - low) * tick ** 2 / (2 * span)))
            noise = bandpass(rng.normal(size=len(tick)), 205, 3800)
            offset = round(start * rate)
            bustle[offset:offset + len(tick)] += gain * (chirp + .42 * noise) * np.sin(np.pi * tick / span) ** 2
    return np.column_stack((bustle, bustle))


def write_mix(folder, scene):
    mixer = audio_engine()
    rate = mixer.RATE
    cast = cast_renderer(mixer.load_kokoro(), mixer, rate)
    mix = park_bed(rate, scene)
    lines = SCENES[scene]
    voices = {name: np.zeros(len(mix), dtype=np.float32) for name, *_ in lines}
    captions = []
    caption_keys = set()
    for index, (character, role, start, end, pan, words) in enumerate(lines):
        pace = 1.21 if scene == 'assemble' and character != 'graffino' else 1.08
        cue = dict(role=role, start=start, end=end, text=words, speed=pace)
        take = cast(cue)
        pitch = {'graffino': -3.4, 'green': -1.65, 'blue': .85}.get(character, 0)
        take = retune(take, pitch, rate)
        delay = .019 * (index % len(FUSION_CAST)) if scene == 'fusion' else 0
        volume = (.55 if character == 'red' else .31) if scene == 'fusion' else 1
        onset = round((start + delay) * rate)
        actual_end = start + delay + len(take) / rate
        echo = .09 if scene in ('reveal', 'return') or (scene == 'cliff' and start >= 13) else .035
        mixer.add_voice(mix, take * volume, (onset, pan, echo))
        voices[character][onset:onset + len(take)] = take
        key = (start, words)
        if key not in caption_keys:
            caption_keys.add(key)
            caption_end = end if scene == 'fusion' else min(end, actual_end + .22)
            captions += [f'{len(captions) + 1}\n{stamp(start)} --> {stamp(caption_end)}\n{words}\n']
        print(f'{character}: {role}, {start:.2f}–{actual_end:.2f} s', flush=True)
    mix[-rate // 12:] *= np.linspace(1., 0., rate // 12)[:, None]
    mouths = {}
    for character, track in voices.items():
        rms = np.sqrt(np.mean(track.reshape(DURATION * FPS, rate // FPS) ** 2, axis=1))
        mouths[character] = np.round(np.clip((rms - .012) * 5.2, 0, 1), 3).tolist()
    with wave.open(str(folder / 'sound.wav'), 'wb') as output:
        output.setparams((2, 2, rate, 0, 'NONE', ''))
        output.writeframes(np.rint(np.clip(mix, -.98, .98) * 32767).astype('<i2').tobytes())
    (folder / 'mouths.json').write_text(json.dumps(mouths))
    (folder / 'captions.srt').write_text('\n'.join(captions))


def stamp(seconds):
    millis = round(seconds * 1000)
    return f'00:00:{millis // 1000:02d},{millis % 1000:03d}'


if __name__ == '__main__':
    scene = next((name for name in SCENES if f'--{name}' in sys.argv[2:]), 'opening')
    write_mix(Path(sys.argv[1]), scene)
