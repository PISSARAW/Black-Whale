"""Render the Tokyoland V2 voices, mouth cues, subtitles, and continuous sound mix."""
import json
from pathlib import Path
import runpy
import sys

import numpy as np

legacy = runpy.run_path(str(Path(__file__).with_name('power-cleaners-tokyoland-sound.py')))
mixer = legacy['audio_engine']()
rate = mixer.RATE
duration = 220
fps = 24
cast_module = sys.modules['formation_395_voice_cast']
cast_module.CAST['Feitan'] = ({'am_fenrir': .52, 'am_puck': .32, 'am_echo': .16}, 1.35, 1.03)
cast = cast_module.cast_renderer(mixer.load_kokoro(), mixer, rate)
roles = dict(red='Kuroro', graffino='Kuroro', pink='Paku', green='Nobunaga',
             blue='Phinks', yellow='Feitan', orange='Salassa', purple='Sheera')
pan = dict(red=0, graffino=.12, pink=-.21, green=-.33, blue=.24, yellow=-.15, orange=.31, purple=.15)
colors = ('pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red')

lines = [
    (2.70, 6.78, 'orange', "It's called Tokyoland, but the park's actually in Chiba."),
    (7.00, 11.30, 'red', "Those lines are long. Want to go on the rides together?"),
    (12.52, 15.72, 'pink', 'Stay away from the guy I like. Got it?'),
    (16.15, 20.80, 'purple', 'You only liked him when you heard what he makes. I just took a little longer!'),
    (23.17, 26.20, 'purple', 'Fine. You two can go on the ride.'),
    (29.97, 32.65, 'pink', 'Yellow? How did you get over there?'),
    (36.91, 39.80, 'graffino', 'Welcome to my painted playground, Pink!'),
    (41.75, 43.00, 'pink', 'Whoa!'),
    (46.50, 48.16, 'purple', 'Pink? Pink!'),
    (50.09, 53.55, 'orange', 'Look. That paint trail leads out of the park.'),
    (55.30, 58.30, 'red', 'The hideout is this way. Come on, Green!'),
    (59.00, 63.18, 'green', 'Wait! Blue and Yellow can take the service road.'),
    (68.61, 70.90, 'green', 'Red! Slow down!'),
    (73.89, 76.72, 'purple', 'Pink got distracted by a handsome guy.'),
    (77.00, 79.69, 'orange', 'You were making eyes at him, too!'),
    (83.96, 86.47, 'red', 'There you are, Graffino!'),
    (87.64, 90.00, 'red', 'Let Pink go!'),
    (94.50, 97.08, 'graffino', 'Ha! Ha-ha-ha! Ha!'),
    (98.18, 100.81, 'graffino', 'Too bad, Cleaners!'),
    (106.05, 109.20, 'graffino', 'Pink is with us now.'),
    (109.76, 113.94, 'graffino', "Ganguro's makeup has her under our spell."),
    (116.15, 120.45, 'graffino', 'Soon the whole world will wear the colors of darkness. For the King of the Makuro!'),
    (121.11, 125.34, 'red', "Paint her face all you want. You'll never stain her heart."),
    (125.60, 127.90, 'red', 'Pink. We trust you.'),
    (130.55, 132.70, 'graffino', 'Go, my filthy crew! Get them!'),
    (134.75, 136.09, 'pink', 'I saw where it goes.'),
    (136.13, 137.25, 'blue', "She's back!"),
    *((157.00 + i * .52, 157.52 + i * .52, name, name.title() + '!') for i, name in enumerate(colors)),
    (160.68, 162.11, 'red', "Mighty Sweepin'!"),
    (162.14, 163.64, 'crew', 'Power Cleaners!'),
    (169.95, 171.42, 'green', 'Mind the mop line.'),
    (175.13, 176.80, 'blue', 'Time for the spin cycle.'),
    (179.39, 180.78, 'yellow', 'Dry clean only.'),
    (182.39, 183.80, 'purple', 'Wrong bin.'),
    (185.55, 187.02, 'orange', 'Litter luck next time!'),
    (188.68, 190.03, 'pink', 'You missed a spot.'),
    (190.20, 191.86, 'red', "Let's take out the trash."),
    (192.90, 195.55, 'crew', 'Combine our Clean Powers!'),
    (203.62, 205.27, 'crew', 'Clean Sweep!'),
    (214.03, 215.23, 'orange', 'Recycling?'),
    (216.07, 217.25, 'pink', 'Obviously.'),
]

def stamp(seconds):
    millis = round(seconds * 1000)
    minutes, millis = divmod(millis, 60_000)
    return f'00:{minutes:02d}:{millis // 1000:02d},{millis % 1000:03d}'

def place_cue(stems, cue):
    voice, voices, ducking = stems
    start, end, speaker, words = cue
    chorus = speaker == 'crew'
    last_end = start
    for index, character in enumerate(colors if chorus else (speaker,)):
        onset = start + index * .014
        profile = roles[character]
        roll_call = end - start < .7
        pace = 1.37 if roll_call else 1.12
        maximum = end + .30 if roll_call else end
        request = dict(role=profile, start=onset, end=maximum, text=words, speed=pace)
        try:
            take = cast(request)
        except ValueError as error:
            if 'exceeds the allotted time' not in str(error):
                raise
            take = cast({**request, 'speed': pace * 1.18})
        if character == 'graffino':
            take = cast_module.retune(take, -3.4, rate)
        offset = round(onset * rate)
        stop = offset + len(take)
        level = (.54 if character == 'red' else .28) if chorus else 1.
        mixer.add_voice(voice, level * take, (offset, pan[character], .075 if onset >= 68 else .032))
        mixer.duck(ducking, offset, stop)
        for frame in range(offset // 2000, (stop - 1) // 2000 + 1):
            audio = take[max(0, frame * 2000 - offset):(frame + 1) * 2000 - offset]
            voices[character][frame] = min(1., np.sqrt(np.mean(audio ** 2)) * 5.2)
        last_end = max(last_end, stop / rate)
        print(f'{onset:06.2f} {character:8s} {profile:10s} {words}', flush=True)
    return f'{stamp(start)} --> {stamp(min(end, last_end + .18))}\n{words}\n'

def gesture_fx(mix, rng, cue):
    start, length, pitch, fall, level, noise, spread = cue
    t = np.arange(round(length * rate)) / rate
    sample = (np.sin(2 * np.pi * (pitch * t - fall * t ** 2 / 2)) + noise * rng.standard_normal(len(t)))
    sample *= np.minimum(1, t * 170) * np.exp(-5 * t / length) * level
    start = round(start * rate)
    mix[start:start + len(t)] += sample[:, None] * [1. - spread, 1. + spread]

def transform_fx(mix, rng):
    starts = (137, 139.5, 142, 145.75, 148.25, 150.75, 153.25)
    timbres = (660, 174, 245, 390, 520, 285, 328)
    for i, (start, pitch) in enumerate(zip(starts, timbres)):
        for beat, step in enumerate((1, 1.25, 1.5, 2)):
            gesture_fx(mix, rng, (start + beat * 5 / 12, .40, pitch * step, -pitch * .14, .035, .12 + i * .045, (i - 3) * .045))
        gesture_fx(mix, rng, (start + 1.875, .21, 810, 410, .105, .52, 0))

def bed(mix, ducking):
    rng = np.random.default_rng(1284)
    t = np.arange(len(mix)) / rate
    stages = [
        (0, 22, 6.5, .15), (22, 44, 26.5, .125), (44, 68, 9.25, .15),
        (68, 91, 29.25, .15), (91, 115, 12.8, .13), (115, 137, 31.7, .115),
        (137, 166, 12.12, .18), (166, 192, 8.5, .20), (192, 220, 14.3, .24),
    ]
    silence = np.interp(t, [0, 37, 39, 41, 44, 89.5, 90.5, 91, 110, 112.9, 114, 125, 127.85,
                            129.08, 132, 157, 162, 163.80, 164.10, 165, 190.8, 193.0, 193.50,
                            196.2, 202.75, 204.4, 206, 214, 219.7, 220],
                        [1, .9, .06, 0, .85, .80, .02, .24, .80, .09, .24, .44, .06, .02, .8,
                         1, .51, .1, .05, .6, .9, .05, .04, 1, 1, .50, 1.2, .30, .08, 0])
    for start, end, source, level in stages:
        clip = legacy['cue_music']('Power Cleaners', source, end - start).copy()
        n = len(clip)
        fade = min(rate // 3, n // 2)
        clip[:fade] *= np.linspace(0, 1, fade)
        clip[-fade:] *= np.linspace(1, 0, fade)
        lo = start * rate
        clip *= level * silence[lo:lo + n] * ducking[lo:lo + n]
        mix[lo:lo + n] += clip[:, None]
    wind = rng.standard_normal(len(mix), dtype=np.float32)
    wind = .004 * (wind + np.roll(wind, 1) * .7 + np.roll(wind, 2) * .65)
    mix += wind[:, None]
    events = [
        (7.00,.15,520,260,.07,.07,-.15), (7.25,.13,640,230,.055,.07,-.15),
        (30.10,.14,520,270,.07,.07,.18), (41.18,1.3,110,-130,.21,.9,0),
        (44.14,.20,460,800,.07,.10,.08), (88.03,.22,132,90,.085,.8,0),
        (94.35,.20,420,210,.08,.23,.06), (94.54,.18,510,190,.065,.3,.03),
        (94.74,.19,620,220,.065,.3,-.05), (128.15,.17,520,260,.095,.06,-.18),
        (128.40,.17,640,260,.095,.06,-.18), (129.06,.40,380,290,.09,.75,0),
        (133.72,.59,100,95,.135,.58,0), (144.57,.48,145,90,.11,.73,.13),
        (156.57,.43,99,69,.16,.9,-.15), (163.70,.30,106,94,.20,.63,0),
        (163.95,1.85,72,17,.42,1.22,0), (170.26,.32,131,110,.14,.77,.1),
        (173.70,.27,212,190,.075,.49,.20), (174.19,.25,247,208,.087,.43,.20),
        (174.70,.31,290,215,.102,.41,.20), (176.22,.75,107,81,.235,.63,.1),
        (179.90,.76,290,-152,.12,1.,-.12), (185.72,.46,209,201,.12,.87,-.23),
        (193.42,.23,695,200,.14,.15,0), (203.95,2.4,61,17,.38,.9,0),
        (206.30,1.35,115,53,.28,.96,.23), (213.81,.17,205,147,.063,1.,.14),
    ]
    for cue in events:
        gesture_fx(mix, rng, cue)
    for t0 in np.arange(60, 69, .28):
        gesture_fx(mix, rng, (t0, .14, 108, 157, .044, .36, -.16))
    transform_fx(mix, rng)

def main(folder):
    voice = np.zeros((duration * rate, 2), dtype=np.float32)
    music = np.zeros_like(voice)
    ducking = np.ones(len(voice), dtype=np.float32)
    mouths = {name: np.zeros(fps * duration, dtype=np.float32) for name in roles}
    captions = [f'{i}\n{place_cue((voice, mouths, ducking), cue)}' for i, cue in enumerate(lines, 1)]
    bed(music, ducking)
    mix = .94 * np.tanh((voice + music) * 1.23)
    mixer.wav(folder / 'sound.wav', mix)
    (folder / 'captions.srt').write_text('\n'.join(captions), encoding='utf-8')
    (folder / 'mouths.json').write_text(json.dumps({name: track.round(3).tolist() for name, track in mouths.items()}))

if __name__ == '__main__':
    main(Path(sys.argv[1]))
