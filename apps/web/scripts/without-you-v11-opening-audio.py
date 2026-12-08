"""Conform local performances and Foley over 00:00–02:00 of the stereo master."""
from dataclasses import replace
import json
from pathlib import Path
import runpy
import sys

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime
from scipy.signal import butter, resample, resample_poly, sosfilt
import soundfile as sf

AUDIO = runpy.run_path(str(Path(__file__).with_name('without-you-opening-audio.py')))
RATE = AUDIO['RATE']
ASSETS = Path('/tmp/black-whale-level-zero-tts')
DURATION = 120


def add(mix, sound, cue):
    AUDIO['add'](mix, sound, cue)


def ramp(time, start, stop):
    u = np.clip((time - start) / (stop - start), 0, 1)
    return u * u * (3 - 2 * u)


def window(time, cue):
    start, attack, release, stop = cue
    return ramp(time, start, attack) * (1 - ramp(time, release, stop))


def movement(mix, inripples):
    for at, level, pan, low, high in inripples:
        time = np.arange(round(.42 * RATE)) / RATE
        texture = AUDIO['band'](time, low, high) * ramp(time, 0, .045) * (1 - ramp(time, .09, .42))
        add(mix, texture, (at, level, pan))


def room_tone(mix, time):
    for side, location in enumerate([-0.59, .58]):
        cabinet = AUDIO['band'](time, 70, 340) + .26 * AUDIO['band'](time, 310, 1000)
        hall = AUDIO['band'](time, 120, 620) * .0028 * window(time, (53.9, 56.4, 62.45, 63.0))
        quiet_room = .0071 * window(time, (62.5, 64.15, 75.40, 76.6))
        wake = .0045 * window(time, (83.58, 85.28, 91.05, 91.7))
        bedroom = .0051 * window(time, (112.03, 113.85, 119.5, 120))
        bedhum = .0029 * np.sin(2 * np.pi * (112 + side * .26) * time)
        centered = (cabinet + bedhum * 9) * (quiet_room + wake + bedroom)
        add(mix, hall + centered, (0, 1, location))


def floor_and_cloth(mix):
    movement(mix, [
        (58.93, .009, -.12, 165, 685), (61.32, .017, -.35, 88, 550),
        (62.01, .015, -.25, 110, 710), (66.31, .015, .09, 490, 3250),
        (67.89, .014, .18, 590, 3200), (71.65, .012, .08, 260, 1710),
        (73.84, .017, -.08, 330, 1680), (75.15, .012, -.17, 210, 1580),
        (86.62, .015, -.28, 245, 1600), (87.32, .021, -.15, 300, 1980),
        (88.41, .026, .22, 140, 675), (89.13, .019, .18, 190, 1220),
        (90.08, .019, -.27, 110, 770), (90.69, .021, -.36, 145, 810),
        (93.43, .012, -.44, 173, 870), (96.56, .012, -.38, 290, 1700),
        (99.65, .019, .13, 210, 1370), (101.24, .016, .29, 133, 1210),
        (106.34, .015, .14, 160, 1400), (112.97, .018, .28, 116, 840),
        (115.97, .015, .10, 112, 985), (117.60, .014, -.25, 230, 1430),
    ])
    moment = np.arange(round(.38 * RATE)) / RATE
    knock = (np.sin(2 * np.pi * 168 * moment) + .28 * np.sin(2 * np.pi * 286 * moment))
    knock = knock * ramp(moment, 0, .0035) * np.exp(-19 * moment)
    for at, level in [(84.62, .034), (85.03, .052), (85.072, .010)]:
        add(mix, knock, (at, level, -.61))


def words(engine, style, cue):
    text, start, stop, initial, explicit = cue
    spoken = stop - start - .07
    raw, rate, phones = engine.create_timed(text, style, speed=initial, is_phonemes=explicit,
                                          sentence_pause=0, clause_pause=.055)
    speed = initial * (len(raw) / rate) / spoken
    raw, rate, phones = engine.create_timed(text, style, speed=speed, is_phonemes=explicit,
                                          sentence_pause=0, clause_pause=.055)
    ratio = (spoken * rate) / len(raw)
    raw = resample(raw, round(spoken * rate))
    phones = [replace(sound, start=sound.start * ratio, end=sound.end * ratio) for sound in phones]
    return raw, phones


def voice_signal(raw, settings):
    low, high, rms = settings
    filtered = sosfilt(butter(2, (low, high), fs=RATE, btype='bandpass', output='sos'), resample_poly(raw, 2, 1))
    level = np.sqrt(np.mean(filtered[np.abs(filtered) > .015] ** 2))
    return filtered * rms / level


def record_mix(mix, time, engine):
    cast = engine.get_voice_style
    royal = (.70 * cast('af_bella') + .30 * cast('af_heart')).astype(np.float32)
    spoken_rows = [
        ('sˈi ju, fˈuː!', 36.87, 37.973, .96, True),
        ('Tell Father to move my seat. That R. G. Foundation man keeps staring at me.', 42.8, 46.889, 1.12, False),
    ]
    clues = []
    for cue in spoken_rows:
        _, start, stop, _, _ = cue
        raw, phones = words(engine, royal, cue)
        signal = voice_signal(raw, (112, 7580, .125))
        mix *= (1 - .956 * window(time, (start - .095, start - .025, stop, stop + .105)))[:, None]
        room_patch = AUDIO['band'](np.arange(round((stop - start + .2) * RATE)) / RATE, 120, 725)
        add(mix, room_patch, (start - .10, .003, -.16))
        add(mix, signal, (start, 1, -.12))
        add(mix, signal, (start + .041, .08, .12))
        first, mouth = AUDIO['phonemes'](raw, phones, (start, 24))
        clues.append({'speaker':'kacho', 'firstFrame':first, 'mouth':mouth})
    return clues


def opening(source, directory):
    mix, rate = sf.read(source, frames=RATE * DURATION)
    assert rate == RATE and mix.shape == (RATE * DURATION, 2)
    time = np.arange(len(mix)) / RATE
    engine = Kokoro(str(ASSETS / 'kokoro-v1.0.fp16.onnx'), str(ASSETS / 'voices-v1.0.bin'))
    speech_start, speech_stop = 7.72, 9.85
    raw, _ = words(engine, 'am_michael', ('ðə ɹˈɔɪəl fˈæməli əv kˈɑkɪn.', speech_start, speech_stop, 1., True))
    announcement = voice_signal(raw, (265, 4200, .076))
    mix *= (1 - .34 * window(time, (7.52, 7.72, 9.69, 10.01)))[:, None]
    add(mix, announcement, (speech_start, .72, -.15))
    add(mix, announcement, (speech_start + .087, .15, .34))
    clues = record_mix(mix, time, engine)
    mix *= (1 - .19 * window(time, (77.95, 78.56, 83.28, 84.1)))[:, None]
    room_tone(mix, time)
    floor_and_cloth(mix)
    assert np.max(np.abs(mix)) < .92
    sf.write(directory / 'opening-mix.wav', mix, RATE, subtype='PCM_16')
    cues_file = directory / 'speech.json'
    cues = json.loads(cues_file.read_text())
    cuts = [round(36.87 * 24), round(42.8 * 24)]
    kept = [cue for cue in cues if cue['speaker'] != 'kacho' or min(abs(cue['firstFrame'] - c) for c in cuts) > 2]
    cues_file.write_text(json.dumps(sorted([*kept,*clues], key=lambda x: x['firstFrame'])))
    print('Recorded two Kacho lines and the royal announcement, conformed 5,760,000 samples')


if __name__ == '__main__':
    onnxruntime.set_default_logger_severity(3)
    opening(Path(sys.argv[1]), Path(sys.argv[2]))
