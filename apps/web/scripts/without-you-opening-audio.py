import json
from pathlib import Path
import sys

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, resample_poly, sosfilt
import soundfile as sf

RATE = 48000
RNG = np.random.default_rng(358359)
SCORE = Path(__file__).resolve().parent.parent / "demos/without-you-opening/score.json"


def clock(duration):
    return np.arange(round(duration * RATE)) / RATE


def band(t, low, high):
    noise = sosfilt(butter(2, [low, high], btype="bandpass", fs=RATE, output="sos"), RNG.standard_normal(len(t)))
    return noise / max(.001, np.std(noise))


def add(mix, sample, at_gain_pan):
    at, gain, pan = at_gain_pan
    first = round(at * RATE)
    last = min(len(mix), first + len(sample))
    mix[first:last] += sample[:last - first, None] * gain * np.sqrt([1 - pan, 1 + pan])


def crowd(mix):
    t = clock(11)
    swell = (.58 + .30 * np.exp(-((t-6.3)/1.65)**2) + .29 * np.exp(-((t-10.25)/.81)**2))
    for pan in (-.61, .57):
        murmur = band(t, 170, 780) * .004 + band(t, 400, 1600) * .0034
        for i in range(13):
            word = band(t, 155 + i * 38, 370 + i * 74)
            syllable = (0.5 + .5 * np.sin(t * RNG.uniform(6.3, 12.4) + RNG.uniform(0, 6.28))) ** 5
            murmur += word * syllable * .0031
        add(mix, murmur * swell, (0, 1, pan))
    pulse = clock(.083)
    for _ in range(650):
        at = RNG.uniform(0, 10.91)
        clap = (.36 * band(pulse, 560, 2390) + .25 * band(pulse, 1600, 4800))
        clap *= (1 - np.exp(-820 * pulse)) * np.exp(-97 * pulse)
        add(mix, clap, (at, RNG.uniform(.004, .024) * swell[int(at * RATE)], RNG.uniform(-.89,.89)))


def cheers(mix):
    voices = np.random.default_rng(110358)
    starts = np.linspace(-.42, 10.68, 27) + voices.uniform(-.25, .25, 27)
    for start in starts:
        duration = voices.uniform(.38, 1.05)
        t = clock(duration)
        base = voices.uniform(145, 355)
        vibrato = np.sin(2 * np.pi * voices.uniform(4.6, 7.2) * t)
        pitch = base * (1 + .21 * np.sin(t / duration * np.pi) + .021 * vibrato)
        phase = 2 * np.pi * np.cumsum(pitch) / RATE
        signal = sum(np.sin(phase * harmonic) / harmonic for harmonic in range(1, 12))
        signal = sosfilt(butter(2, [420, 1970], btype="bandpass", fs=RATE, output="sos"), signal)
        signal *= (np.sin(np.pi * t / duration) ** 1.9) * (1 + .13 * vibrato)
        first = max(0, round(-start * RATE))
        last = min(len(signal), round((11 - start) * RATE))
        if first < last:
            add(mix, signal[first:last], (max(0, start), voices.uniform(.027, .054), voices.uniform(-.84, .84)))


def room(mix):
    t = clock(9)
    engine = .012 * np.sin(2 * np.pi * 45.3 * t) + .0043 * np.sin(2 * np.pi * 71.8 * t)
    for pan in (-.55,.56):
        voices = band(t, 200, 760) * .004
        for i in range(5):
            voices += band(t, 232 + 51*i, 671 + 101*i) * .003 * (0.5 + .5 * np.sin(t * (3.4 + i) + i)) ** 3
        add(mix, engine * .47 + voices, (11, 1.0, pan))
    for at, pitch, gain, pan in [(11.02,1740,.13,-.11),(11.31,2132,.025,.59),(13.63,1510,.027,-.48),(16.12,1953,.02,.52),(19.2,1281,.018,-.12)]:
        tail = clock(.49)
        clang = np.sin(tail * np.pi * 2 * pitch) * np.exp(-tail * 24)
        clang += .31 * np.sin(tail * np.pi * 3.43 * pitch) * np.exp(-tail * 41)
        add(mix, clang * np.clip(tail / .002, 0, 1), (at, gain, pan))


def details(mix):
    for at, span, gain, pan, low in [(1.15,.66,.012,.04,460),(5.53,.44,.009,-.10,665),(6.16,.56,.010,.19,550),
                                      (11.74,.78,.032,-.12,160),(12.41,.83,.028,-.29,188),(11.69,.21,.032,.37,195),(12.61,.22,.033,.27,225)]:
        t = clock(span)
        friction = band(t,low,low*4.8) * np.sin(np.pi * t / span) ** 2
        add(mix, friction, (at,gain,pan))


def phonemes(raw, timings, mark):
    start, fps = mark
    first = max(0, int(start * fps) - 1)
    last = int(np.ceil((start + len(raw) / 24000) * fps)) + 2
    t = np.arange(first * 8, last * 8) / (fps * 8) - start
    opening, width = np.zeros_like(t), np.ones_like(t)
    for item in timings:
        char = item.phoneme
        mask = (t >= item.start - .014) & (t < item.end - .014)
        opening[mask] = .90 if char in "aeɑæʌɐɛ" else .65 if char in "ouəɚɜɪiɔʊw" else .34
        if char in "pbm":
            opening[mask] = 0
        if char in "ouɔʊw":
            width[mask] = .72
    envelope = gaussian_filter1d(np.abs(raw), 310)
    shaped = np.interp(t * 24000, np.arange(len(raw)), envelope, left=0, right=0)
    opening *= np.sqrt(np.clip(shaped / max(.008,np.quantile(envelope,.90)),0,1))
    return first, np.round(np.column_stack((gaussian_filter1d(opening,2.8), gaussian_filter1d(width,2.9)))[::8],4).tolist()


def srt(value):
    seconds, milli = divmod(round(1000 * value), 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milli:03d}"


def voices(mix, score, out):
    assets = Path('/tmp/black-whale-level-zero-tts')
    tts = Kokoro(str(assets / 'kokoro-v1.0.fp16.onnx'), str(assets / 'voices-v1.0.bin'))
    style = tts.get_voice_style
    cast = {"attendant": .69*style('am_adam')+.31*style('am_michael'), "kacho": .70*style('af_bella')+.30*style('af_heart')}
    cues, captions = [], []
    for i, line in enumerate(score['dialogue'], 1):
        at, name, words = line['at'], line['speaker'], line['text']
        raw, rate, timings = tts.create_timed(words, cast[name].astype(np.float32), speed=.93, sentence_pause=0, clause_pause=.06)
        assert rate == 24000
        voiced = sosfilt(butter(2, [112, 8000], btype="bandpass", fs=RATE, output="sos"), resample_poly(raw, 2, 1))
        voiced *= .139 / np.sqrt(np.mean(voiced[np.abs(voiced)>.015]**2))
        add(mix, voiced, (at, 1, .21 if name == 'attendant' else -.09))
        add(mix, voiced, (at+.037, .066, -.21))
        first, mouth = phonemes(raw, timings, (at, score['fps']))
        cues.append({"speaker": name, "firstFrame": first, "mouth":mouth})
        end = at + len(raw) / rate
        captions.append(f"{i}\n{srt(at)} --> {srt(end+.10)}\n{words}")
        print(f"{at:.2f}–{end:.2f} {name} {words}")
    pa, sr = tts.create("The royal family of Kakin.", "am_michael", speed=1.0)
    assert sr == 24000
    filtered = sosfilt(butter(2, [460, 2100], btype="bandpass", fs=RATE, output="sos"), resample_poly(pa, 2, 1))
    add(mix, filtered, (7.85, .055, -.40))
    add(mix, filtered, (7.96, .026, .46))
    (out / "en.srt").write_text("\n\n".join(captions)+"\n")
    (out / "speech.json").write_text(json.dumps(cues))


def main():
    onnxruntime.set_default_logger_severity(3)
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    score = json.loads(SCORE.read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    crowd(mix)
    mix[:11 * RATE] *= 2.25
    cheers(mix)
    room(mix)
    details(mix)
    voices(mix, score, out)
    mix[:192] *= np.linspace(0, 1, 192)[:,None]
    assert np.max(np.abs(mix)) < 1.0 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
