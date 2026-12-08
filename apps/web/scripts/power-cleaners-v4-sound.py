"""Kokoro EN cast and timed soundscape for La troisième place."""
import json
from pathlib import Path
import runpy
import sys
import wave

import numpy as np

base = runpy.run_path(str(Path(__file__).with_name('power-cleaners-v2-sound.py')))
mixer, rate = base['mixer'], base['rate']
place_cue, gesture = base['place_cue'], base['gesture_fx']
colors = base['colors']
music_cue = base['legacy']['cue_music']
duration = 250
finish = '--finish' in sys.argv

lines = [
    (4.15, 7.55, 'orange', 'Tokyoland. In Chiba. Even the name took a shortcut.'),
    (13.35, 15.92, 'yellow', 'Next ride. One car for three.'),
    (17.20, 20.25, 'pink', 'We can go now. Just us. Purple can take the next one.'),
    (22.12, 24.62, 'yellow', 'I said we go together. All three of us.'),
    (30.40, 32.65, 'graffino', 'Come on! I saved us two seats.'),
    (39.80, 42.37, 'graffino', 'Right this way, miss. No waiting.'),
    (45.05, 46.27, 'pink', 'Whoa!'),
    (53.15, 55.65, 'green', 'Wait for Blue and Yellow!'),
    (56.08, 58.55, 'red', 'Every second counts!'),
    (62.10, 64.70, 'purple', 'She got distracted by a cute guy.'),
    (65.02, 67.60, 'orange', 'You were making eyes at him, too.'),
    (75.52, 78.17, 'red', 'Graffino! Let Pink go!'),
    (80.30, 82.30, 'graffino', 'Ha! Ha-ha-ha!'),
    (86.24, 88.80, 'pink', "Come on through. I'm right here."),
    (97.05, 103.15, 'graffino', "They trust a Cleaner. One touch of Ganguro's makeup and the whole line is ours."),
    (103.43, 106.65, 'graffino', 'Then the whole world! For the King of the Makuro!'),
    (109.02, 111.82, 'red', "He can paint your face, Pink. He can't touch your heart."),
    (124.05, 125.90, 'pink', "Back up. I've got this."),
    (137.34, 138.88, 'blue', "Red! Pink's back!"),
    (139.10, 141.26, 'graffino', 'Get down there! Pull that pin!'),
    (143.57, 146.90, 'pink', "Tank's blocked. Overflow goes straight back to the park." if finish else
     "The tank's blocked. If it overflows, it all goes back to the park."),
    *((167 + i * .52, 167.52 + i * .52, name, name.title() + '!') for i, name in enumerate(colors)),
    (170.68, 172.11, 'red', "Mighty Sweepin'!"),
    (172.14, 173.64, 'crew', 'Power Cleaners!'),
    (181.31, 183.12, 'green', 'Careful. Wet floor.'),
    (193.20, 194.65, 'yellow', 'Dry clean only.'),
    (207.06, 209.07, 'blue', 'One tool just turns it sideways!'),
    (209.25, 211.72, 'pink', 'Then we hit it together. Lower the cable!'),
    (214.06, 214.96, 'pink', 'Now!'),
    (216.45, 219.02, 'red', 'Combine our Clean Powers!'),
    (226.12, 227.57, 'crew', 'Clean Sweep!'),
    (243.02, 244.63, 'yellow', 'We missed our turn.'),
    (246.12, 248.50, 'pink', "We'll wait for the next one. All three of us."),
]

def bed(mix, gain):
    rng = np.random.default_rng(39)
    clock = np.arange(len(mix)) / rate
    points = [0, 25, 32, 44, 49, 77, 80, 85, 88, 98, 109, 112, 115, 119, 124, 129,
              138, 147, 167, 173, 174, 178, 205, 215, 216.5, 219.2, 226, 231, 234.5, 238, 250]
    levels = [.81, .8, .91, .13, .40, .9, .35, .29, .45, .45, .14, .035, .026, .035, .06, .48,
              .52, 1, .61, .22, .09, 1.05, .72, .12, .10, 1, 1.23, .95, .15, .55, .08]
    contour = np.interp(clock, points, levels)
    regions = [(0, 27, 5), (27, 49, 24), (49, 79, 10), (79, 112, 13), (112, 147, 15 if finish else 19),
               (147, 176, 12), (176, 215, 8), (215, 238, 14), (238, 250, 36)]
    for start, end, source in regions:
        clip = music_cue('Power Cleaners', source, end - start).copy()
        n = len(clip)
        fade = min(rate // 3, n // 2)
        clip[:fade] *= np.linspace(0, 1, fade)
        clip[-fade:] *= np.linspace(1, 0, fade)
        lo = start * rate
        clip *= .21 * contour[lo:lo + n] * gain[lo:lo + n]
        mix[lo:lo + n] += clip[:, None]
    wind = rng.standard_normal(len(mix), dtype=np.float32)
    mix += (.0024 * (wind + .74 * np.roll(wind, 1)))[:, None]
    accents(mix, rng)
    if finish:
        finishing_foley(mix, rng)

def accents(mix, rng):
    for start in (12.00, 115.10, 245.68):
        gesture(mix, rng, (start, .19, 512, 205, .15, .13, -.09))
        gesture(mix, rng, (start + .255, .18, 512, 205, .15, .13, -.09))
    events = [
        (24.96, .24, 164, 200, .085, .54, .22), (44.22 if finish else 42.30, 2.2, 105, -58, .20, .58, 0),
        (74.80, .33, 176, 201, .09, .3, -.10), (85.62, .18, 680, 130, .10, .15, 0),
        (95.22, .22, 385, 100, .075, .38, 0), (106.6, .8, 120, 45, .105, .52, .11),
        (118.55, .28, 374, 100, .084, .49, -.09), (126.40, .31, 175, 205, .13, .50, .18),
        (129.63, .98, 88, -61, .19, .40, -.07), (133.14, .42, 171, 130, .13, .32, .12),
        (134.15, .51, 116, 121, .17, .58, .04), (141.70, .4, 101, 80, .14, .8, .16),
        (154.66, .39, 154, 150, .13, .72, -.14), (166.62, .41, 101, 70, .17, .92, .16),
        (173.51 if finish else 173.70, .39, 110, 108, .19, .58, 0), (173.95, 1.9, 73, 21, .40, 1., 0),
        (183.02, .44, 130, 170, .16, .86, 0), (186.35, .22, 205, 170, .082, .42, .16),
        (186.75, .22, 252, 180, .09, .42, .16), (187.15, .23, 310, 170, .105, .4, .16),
        (188.3, .56, 114, 110, .21, .64, .1), (191.65, .71, 341, -92, .12, .71, 0),
        (195.24, .42, 160, 155, .12, .80, -.13), (200.41, .40, 213, 139, .12, .62, -.08),
        (213.26, .76, 80, -52, .24, .78, 0), (216.00 if finish else 216.18, .24, 638, 144, .12, .20, 0),
        (226.45, 2.15, 65, 20, .36, .86, 0), (229.64, 1.45, 95, 53, .25, .86, 0),
        (236.65, .33, 553, -160, .095, .32, -.1), (238.25, .18, 331, 133, .08, .68, 0),
    ]
    for cue in events:
        gesture(mix, rng, cue)
    for index, (start, pitch) in enumerate(zip((147, 149.5, 152, 155.75, 158.25, 160.75, 163.25),
                            (660, 174, 245, 390, 520, 285, 328))):
        for beat, step in enumerate((1, 1.25, 1.5, 2)):
            gesture(mix, rng, (start + beat * 5 / 12, .40, pitch * step, -pitch * .14, .039, .22, 0))
        locks = (740, 410, 925, 1220, 650, 540, 330)
        lock = (start + 1.725, .21, locks[index], 310 + index * 36, .105, .33 + .051 * index, (index - 3) * .095)
        gesture(mix, rng, lock if finish else (start + 1.875, .21, 810, 410, .105, .52, 0))

def finishing_foley(mix, rng):
    for start in (51.75, 52.22, 53.26, 54.07, 55.12, 57.42, 59.14, 60.38):
        gesture(mix, rng, (start, .22, 141, 200, .073, .64, .18 * np.sin(start * 3)))
    for start, pitch in ((129.20, 438), (130.15, 700), (135.0, 81), (136.25, 122),
                         (149.12, 82), (151.60, 164), (154.13, 108), (157.85, 251),
                         (160.11, 396), (163, 205), (165.32, 113), (184.02, 179),
                         (187.84, 105), (188.47, 215), (197.48, 257),
                         (213.26, 104), (226.81, 211), (236.31, 360)):
        gesture(mix, rng, (start, .46, pitch, .8 * pitch, .095, .56, .26 * np.sin(start * 7)))
    for i in range(13):
        gesture(mix, rng, (174.12 + i * .102, .29, 160 + i * 18, 188, .048, .91, (i % 7 - 3) * .10))
    for base_time, end_time, pitch in ((87.2, 97, 470), (130, 146, 385), (201.7, 215, 310)):
        for t in np.arange(base_time, end_time, .73):
            gesture(mix, rng, (t, .31, pitch, 41, .024, .20, -.095))

def filter_broadcast(voice):
    for start, end, low, high in ((30.38, 32.65, 360, 3550), (86.2, 88.80, 510, 3500)):
        i, j = round(start * rate), round(end * rate)
        original = voice[i:j].copy()
        filtered = np.stack([base['legacy']['bandpass'](original[:, channel], low, high) for channel in range(2)], axis=1)
        delay = round(.041 * rate)
        filtered[delay:] += .14 * filtered[:-delay].copy()
        voice[i:j] = .83 * filtered

def render(folder):
    voice = np.zeros((duration * rate, 2), dtype=np.float32)
    music = np.zeros_like(voice)
    ducking = np.ones(len(voice), dtype=np.float32)
    mouths = {name: np.zeros(24 * duration, dtype=np.float32) for name in base['roles']}
    captions = [f'{i}\n{place_cue((voice, mouths, ducking), cue)}' for i, cue in enumerate(lines, 1)]
    bed(music, ducking)
    if finish:
        filter_broadcast(voice)
    with wave.open(str(folder / 'sound.wav'), 'wb') as output:
        output.setparams((2, 2, rate, duration * rate, 'NONE', ''))
        for offset in range(0, duration * rate, rate):
            frame = slice(offset, offset + rate)
            pcm = .94 * np.tanh((voice[frame] + music[frame]) * 1.2)
            output.writeframesraw(np.rint(pcm * 32767).astype('<i2').tobytes())
    (folder / 'captions.srt').write_text('\n'.join(captions), encoding='utf-8')
    (folder / 'mouths.json').write_text(json.dumps({name: track.round(3).tolist() for name, track in mouths.items()}))

if __name__ == '__main__':
    render(Path(sys.argv[1]))
