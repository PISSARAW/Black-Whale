"""English dialogue and continuous room tone for film time 00:20–00:40."""
import importlib.util
import json
from pathlib import Path
import sys

from kokoro_onnx import Kokoro
import numpy as np
from scipy.signal import butter, resample_poly, sosfilt
import soundfile as sf

opening_script = Path(__file__).with_name('without-you-opening-audio.py')
spec = importlib.util.spec_from_file_location('opening_audio', opening_script)
opening = importlib.util.module_from_spec(spec)
spec.loader.exec_module(opening)

RATE = opening.RATE
ASSETS = Path('/tmp/black-whale-level-zero-tts')
SCORE = opening.SCORE.with_name('passageScore.json')


def ambience(mix, previous):
    t = opening.clock(len(mix) / RATE)
    time = t + 9
    engine = .47 * (.012 * np.sin(2 * np.pi * 45.3 * time) + .0043 * np.sin(2 * np.pi * 71.8 * time))
    presence = np.interp(t, [0, 2.5, 5.2, 8, 20], [1, .9, .32, .13, .10])
    for channel in range(2):
        murmur = opening.band(t, 200, 760) * .0038
        for i in range(5):
            voice = opening.band(t, 232 + 51 * i, 671 + 101 * i)
            murmur += voice * .0027 * (.5 + .5 * np.sin(time * (3.4 + i) + i)) ** 3
        mix[:, channel] = engine * 1.37 + murmur * presence
    tail = previous[-1] - mix[0]
    count = round(.014 * RATE)
    mix[:count] += np.linspace(1, 0, count)[:, None] ** 2 * tail
    for at, pitch in [(1.62, 1620), (3.18, 1285)]:
        t = opening.clock(.32)
        chime = np.sin(2 * np.pi * t * pitch) * np.exp(-t * 32) * (1 - np.exp(-t * 740))
        opening.add(mix, chime, (at, .015 if at < 2 else .007, .44))


def footsteps(mix):
    for steps, pan in [
        ([1.68, 2.29, 2.93, 3.56, 4.18, 4.8, 5.42, 6.13, 6.85, 7.58, 8.3, 9.03, 9.76, 17.75, 18.35, 18.97, 19.6], -.18),
        ([2.48, 3.04, 3.63, 4.19, 4.74, 5.32, 5.96, 6.55, 7.24, 8.04, 8.82, 9.57, 10.35, 19.19, 19.87], .22),
    ]:
        for i, at in enumerate(steps):
            t = opening.clock(.17)
            bright = 800 if at < 4.2 else 1850
            knock = opening.band(t, 75, 260) * .65 + opening.band(t, 280, bright) * .27
            envelope = (1 - np.exp(-520 * t)) * (np.exp(-35 * t) + .18 * np.exp(-13 * t))
            gain = .018 + .0031 * np.cos(i * 2.71)
            opening.add(mix, knock * envelope, (at, gain, pan))
            opening.add(mix, knock * envelope, (at + .044, gain * .15, -pan))
    for at, pan in [(1.3, -.2), (5.8, .08), (10.02, .15), (17.23, -.21)]:
        t = opening.clock(.37)
        opening.add(mix, opening.band(t, 350, 1600) * np.sin(np.pi * t / .37) ** 2, (at, .006, pan))


def aftermath_ambience(mix, previous):
    t = opening.clock(len(mix) / RATE)
    time = t + 29
    motor = .47 * (.012 * np.sin(2 * np.pi * 45.3 * time) + .0043 * np.sin(2 * np.pi * 71.8 * time))
    presence = np.interp(t, [0, 3, 8, 12, 15.7, 16.4, 20], [.10, .08, .07, .08, .13, .78, .91])
    for channel in range(2):
        murmur = opening.band(t, 192, 790) * .0041 + opening.band(t, 530, 1290) * .0023
        for i in range(4):
            voice = opening.band(t, 220 + 58 * i, 640 + 110 * i)
            murmur += voice * .003 * (.5 + .5 * np.sin(time * (4 + i) + i * 1.6)) ** 3
        mix[:, channel] = motor * 1.37 + murmur * presence
    count = round(.018 * RATE)
    mix[:count] += np.linspace(1, 0, count)[:, None] ** 2 * (previous[-1] - mix[0])

    for at, gain, pan in [
        (.17, .015, -.23), (.82, .014, -.27), (1.46, .011, -.31), (2.10, .008, -.34),
        (7.42, .022, .11), (8.06, .019, .17), (8.73, .017, .23), (9.40, .013, .28),
        (10.04, .011, .32), (10.71, .008, .34), (11.33, .005, .35),
        (16.34, .014, -.39), (16.89, .014, -.1), (17.55, .011, .19),
    ]:
        tick = opening.clock(.22)
        step = opening.band(tick, 84, 267) * .64 + opening.band(tick, 380, 1340) * .26
        step *= (1 - np.exp(-480 * tick)) * np.exp(-28 * tick)
        opening.add(mix, step, (at, gain, pan))
        opening.add(mix, step, (at + .046, gain * .23, -pan))

    t = opening.clock(.42)
    breath = opening.band(t, 230, 1350) * np.sin(np.pi * t / .42) ** 2
    opening.add(mix, breath, (12.16, .0055, -.08))
    t = opening.clock(.63)
    glass = np.sin(2 * np.pi * 1678 * t) * np.exp(-t * 17)
    glass += .27 * np.sin(2 * np.pi * 4530 * t) * np.exp(-t * 32)
    opening.add(mix, glass * (1 - np.exp(-t * 900)), (18.15, .021, .42))


def dialogue(line, tts, style):
    raw, rate, timing = tts.create_timed(
        line['text'], style, speed=line.get('speed', .96), sentence_pause=0, clause_pause=.075
    )
    assert rate == 24000
    quiet = line.get('quiet', False)
    filtered = sosfilt(
        butter(2, [132 if quiet else 105, 7200], btype='bandpass', fs=RATE, output='sos'),
        resample_poly(raw, 2, 1)
    )
    if line.get('telephone'):
        filtered = sosfilt(butter(3, [300, 3300], btype='bandpass', fs=RATE, output='sos'), filtered)
    voiced = filtered * ((.091 if quiet else .126) / np.sqrt(np.mean(filtered[np.abs(filtered) > .015] ** 2)))
    return raw, timing, voiced


def voices(mix, score, out, extra_voices=None):
    tts = Kokoro(str(ASSETS / 'kokoro-v1.0.fp16.onnx'), str(ASSETS / 'voices-v1.0.bin'))
    style = tts.get_voice_style
    cast = {
        'kacho': (.70 * style('af_bella') + .30 * style('af_heart')).astype(np.float32),
        'fugetsu': (.57 * style('af_sky') + .43 * style('af_heart')).astype(np.float32),
        'steiner': (.60 * style('am_michael') + .40 * style('am_onyx')).astype(np.float32),
        'seiko': (.68 * style('af_nova') + .32 * style('af_heart')).astype(np.float32),
        'kaiser': (.62 * style('am_adam') + .38 * style('am_michael')).astype(np.float32),
        'mizaistom': (.72 * style('am_fenrir') + .28 * style('am_michael')).astype(np.float32),
        'caller': (.65 * style('am_adam') + .35 * style('am_michael')).astype(np.float32),
        'guard': (.66 * style('am_michael') + .34 * style('am_adam')).astype(np.float32),
        'melody-thought': (.67 * style('af_nicole') + .33 * style('af_heart')).astype(np.float32),
    }
    cast['fugetsu-thought'] = cast['fugetsu']
    cast['kacho-thought'] = cast['kacho']
    cast['melody'] = cast['melody-thought']
    cast['keeney'] = (.74 * style('am_michael') + .26 * style('am_adam')).astype(np.float32)
    if extra_voices:
        cast.update({name: style(voice) for name, voice in extra_voices.items()})
    cues, captions = [], []
    for i, line in enumerate(score['dialogue'], 1):
        at, name, words = line['at'], line['speaker'], line['text']
        raw, timing, voiced = dialogue(line, tts, cast[name])
        pan = {'kacho': -.12, 'melody': .09, 'seiko': .13, 'kaiser': .14, 'mizaistom': -.08, 'caller': .12, 'keeney': -.22, 'melody-thought': 0, 'fugetsu-thought': 0, 'kacho-thought': 0}.get(name, .17)
        opening.add(mix, voiced, (at, 1, pan))
        opening.add(mix, voiced, (at + .041, .042 if line.get('quiet') else .08, -pan))
        first, mouth = opening.phonemes(raw, timing, (at, score['fps']))
        cues.append({'speaker': name, 'firstFrame': first, 'mouth': mouth})
        end = at + len(raw) / 24000
        caption_end = end + (.05 if line.get('telephone') else .1)
        captions.append(f'{i}\n{opening.srt(at)} --> {opening.srt(caption_end)}\n{words}')
        print(f'{at:.2f}–{end:.2f} {name} {words}')
    (out / 'en.srt').write_text('\n\n'.join(captions) + '\n')
    (out / 'speech.json').write_text(json.dumps(cues))


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(sys.argv[2])
    assert rate == RATE
    aftermath = '--aftermath' in sys.argv[3:]
    score_path = SCORE.with_name('aftermathScore.json') if aftermath else SCORE
    score = json.loads(score_path.read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    if aftermath:
        aftermath_ambience(mix, previous)
    else:
        ambience(mix, previous)
        footsteps(mix)
    voices(mix, score, out)
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
