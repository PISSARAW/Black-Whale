"""Kokoro English dub and sound cues for the V5 screenplay."""
import json
from pathlib import Path
import runpy
import sys
import wave

import numpy as np

source = runpy.run_path(str(Path(__file__).with_name('power-cleaners-v4-sound.py')))
shared = source['base']
mixer, rate = source['mixer'], source['rate']
place, cue, theme = shared['place_cue'], source['gesture'], source['music_cue']
shared['cast_module'].CAST['Ganguro'] = ({'af_aoede': .65, 'af_kore': .35}, -1.65, .96)
shared['roles']['ganguro'] = 'Ganguro'
shared['pan']['ganguro'] = -.09
duration = 250

morphs = [
    ('pink', 154.0), ('green', 156.24), ('blue', 158.48), ('yellow', 161.83),
    ('purple', 164.07), ('orange', 166.31), ('red', 168.54),
]
lines = [
    (6.6, 8.0, 'pink', 'Go ahead.'),
    (10.03, 12.62, 'yellow', 'One car. Three seats. Next ride.'),
    (15.63, 18.80, 'pink', 'We can take this one. Purple can take the next.'),
    (23.00, 25.14, 'yellow', 'I got three seats.'),
    (26.15, 29.90, 'orange', 'Even on a Ferris wheel, we go in circles.'),
    (32.07, 34.90, 'yellow', 'Pink! Two seats. I saved them for us!'),
    (42.30, 44.65, 'graffino', 'Priority boarding for the impatient!'),
    (45.55, 46.80, 'pink', 'Yellow!'),
    (54.05, 56.75, 'green', "Blue and Yellow aren't here yet!"),
    (57.60, 59.72, 'red', "Then they'll catch up!"),
    (63.45, 66.64, 'purple', 'Graffino lured her with a fake Yellow.'),
    (67.32, 69.00, 'orange', 'He knows her type.'),
    (70.26, 72.05, 'orange', 'Bad timing. Got it.'),
    (78.25, 80.67, 'pink', "Come on through. It's all right."),
    (90.56, 95.05, 'graffino', 'A face they know, a voice they trust. The humans line up to get filthy!'),
    (96.30, 97.82, 'ganguro', 'Smile wider.'),
    (101.80, 102.96, 'red', 'Pink!'),
    (104.10, 107.28, 'red', 'You know our rule. Nobody gets left behind.'),
    (116.93, 118.75, 'ganguro', 'Look at the camera.'),
    (124.83, 125.92, 'graffino', 'Hey!'),
    (130.80, 132.69, 'pink', "I smile when I want."),
    (139.27, 140.94, 'pink', "The tank's blocked!"),
    (141.20, 144.05, 'blue', "If it overflows, it all goes back to the park."),
    (145.52, 147.00, 'purple', 'Two ways out.'),
    (148.92, 151.10, 'purple', "We'll make a third."),
    (152.52, 153.73, 'red', 'Cleaners!'),
    *((t + .21, t + 1.65, who, 'Clean Change!') for who, t in morphs),
    (174.19, 175.83, 'red', "Mighty Sweepin'!"),
    (175.92, 177.51, 'crew', 'Power Cleaners!'),
    (178.81, 180.08, 'orange', 'He waited for us.'),
    (184.15, 186.00, 'green', 'Give me leverage!'),
    (189.72, 191.05, 'blue', 'Too heavy!'),
    (193.42, 194.83, 'yellow', 'Dry patch!'),
    (196.54, 198.26, 'orange', 'Service included.'),
    (209.08, 210.63, 'pink', "You're not third."),
    (211.22, 212.62, 'yellow', 'Three.'),
    (214.03, 215.68, 'red', 'All seven.'),
    (217.25, 219.02, 'red', 'Clean Powers!'),
    (231.50, 233.18, 'crew', 'Clean Sweep!'),
    (235.73, 237.73, 'graffino', 'I hate clean!'),
    (241.45, 243.05, 'yellow', 'We missed our turn.'),
    (245.82, 247.28, 'pink', "We'll take the next one."),
    (248.03, 249.54, 'pink', 'All three of us.'),
]

# Delay selected starts so the new physical reactions can read before the line.
rework_starts = {6.6: 6.78, 10.03: 10.28, 15.63: 15.85, 23.: 23.17,
    26.15: 26.27, 104.1: 104.23, 116.93: 117.05, 130.8: 130.94,
    145.52: 145.70, 148.92: 149.10, 184.15: 184.29, 189.72: 189.82,
    193.42: 193.53, 196.54: 196.63, 209.08: 209.17, 211.22: 211.32}

def soundscape(music, gain):
    rng = np.random.default_rng(59)
    for start, end, offset in [(0, 30, 4), (30, 51, 24), (51, 75, 12),
                                (75, 108, 13), (108, 136, 18), (136, 154, 23),
                                (154, 180, 8), (180, 216, 11), (216, 240, 16), (240, 250, 34)]:
        track = theme('Power Cleaners', offset, end - start).copy()
        n = len(track)
        fade = min(rate // 4, n // 2)
        track[:fade] *= np.linspace(0, 1, fade)
        track[-fade:] *= np.linspace(1, 0, fade)
        clock = start + np.arange(n) / rate
        accent = np.interp(clock,
            [0,20,23,30,44,45.55,48,75,80,84,108,113,115,126,133,141,154,172,177.8,178.05,180,210,215,216.14,217.2,225,230.45,232,237.5,240,244.8,246,250],
            [.77,.55,.72,.7,.48,.12,.08,.91,.23,.62,.27,.11,.08,.35,.56,.67,.95,.60,.21,.08,.92,.72,.26,.03,.24,.9,1.14,1.23,.33,.32,.13,.31,0])
        lo = start * rate
        music[lo:lo + n] += (track * .21 * accent * gain[lo:lo + n])[:, None]
    wind = rng.standard_normal(len(gain), dtype=np.float32)
    music += (.0019 * (wind + .74 * np.roll(wind, 1)))[:, None]
    effects(music, rng)

def effects(music, rng):
    for t in (19.8, 113.1, 245.22):
        for step in (0., .255):
            cue(music, rng, (t + step, .22, 515, 194, .13, .16, -.13))
    for t in (52., 52.51, 53.1, 54.73, 56.14, 58.22, 60., 62.22):
        cue(music, rng, (t,.19,134,170,.063,.49,.15*np.sin(t)))
    for i, (_, t) in enumerate(morphs):
        pitch = (660, 174, 245, 390, 520, 285, 328)[i]
        for j, frequency in enumerate((pitch, pitch * 1.25, pitch * 1.5)):
            cue(music, rng, (t + j * .40, .37, frequency, -pitch * .14, .04, .20, (i - 3) * .06))
        cue(music, rng, (t + 1.56, .22, pitch * 2.1, 360 + 40 * i, .105, .29 + .052 * i, 0))
    events = [
        (27.8,.45,261,175,.07,.63,0),(44.8,1.75,104,-55,.21,.62,0),
        (77.4,.24,670,156,.10,.2,0),(89.1,.42,347,171,.093,.37,.09),
        (126.55,.29,179,174,.135,.62,.11),(132.1,.21,755,270,.14,.62,.12),
        (140.1,.68,114,-54,.143,.68,0),(155.9,.45,98,90,.132,.71,-.18),
        (160.4,.37,174,230,.12,.44,.17),(169.9,.21,394,199,.09,.63,-.11),
        (177.64,.41,165,143,.15,.65,0),(178,1.88,72,21,.36,1.06,0),
        (178.39,.94,158,73,.13,.79,-.12),(183.9,.35,234,225,.15,.63,-.24),
        (188.75,1.04,99,47,.19,.79,.05),(189.51,.35,326,280,.12,.64,.19),
        (197.51,.36,195,181,.10,.78,.08),(202.42,.25,468,210,.08,.41,0),
        (205.32,.81,272,-54,.088,.59,0),(207.81,.32,330,180,.079,.28,0),
        (216.68,.22,687,196,.12,.40,0),(232.22,2.1,65,21,.36,.83,0),
        (232.65,.91,190,106,.22,.85,-.06),(236.82,.36,415,-148,.10,.46,.17),
        (238.25,.25,329,-114,.10,.37,0),(249.63,.24,110,169,.073,.57,0),
    ]
    for event in events:
        cue(music, rng, event)

def speaker_effect(voice, span):
    start, end, lo, hi = span
    sl = slice(round(start * rate), round(end * rate))
    pair = voice[sl].copy()
    voice[sl] = .83 * np.stack([shared['legacy']['bandpass'](pair[:, i], lo, hi) for i in range(2)], axis=1)

def render(path, rework=False):
    voice = np.zeros((duration * rate, 2), dtype=np.float32)
    music = np.zeros_like(voice)
    gain = np.ones(len(voice), dtype=np.float32)
    mouth = {name: np.zeros(24 * duration, dtype=np.float32) for name in shared['roles']}
    takes = [(rework_starts.get(t, t), end, who, speech) for t, end, who, speech in lines] if rework else lines
    subs = [f'{i}\n{place((voice, mouth, gain), line)}' for i, line in enumerate(takes, 1)]
    soundscape(music, gain)
    speaker_effect(voice, (32.0, 34.9, 300, 3850))
    speaker_effect(voice, (78.2, 80.7, 485, 3460))
    (path/'captions.srt').write_text('\n'.join(subs), encoding='utf-8')
    (path/'mouths.json').write_text(json.dumps({key: vals.round(3).tolist() for key, vals in mouth.items()}))
    with wave.open(str(path/'sound.wav'), 'wb') as sound:
        sound.setparams((2, 2, rate, duration * rate, 'NONE', ''))
        for offset in range(0, duration * rate, rate):
            frame = slice(offset, offset + rate)
            pcm = .94 * np.tanh((voice[frame] + music[frame]) * 1.2)
            sound.writeframesraw(np.rint(pcm * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    render(Path(sys.argv[1]), '--rework' in sys.argv[2:])
