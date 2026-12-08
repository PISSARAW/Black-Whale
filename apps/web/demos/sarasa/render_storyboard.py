"""Render three Kana-checked storyboard extracts and a French guide mix."""
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import csv
from pathlib import Path
import math
import re
import subprocess as sp
import sys
import tempfile
import shutil
import wave

import numpy as np
from storyboard_shots import frame

ROOT = Path(__file__).parent
FPS = 24
DRAW_FPS = 6
SAMPLE_RATE = 24000
VOICES = {
    "K": "Thomas", "S": "Flo (Français (France))", "U": "Jacques",
    "Sh": "Sandy (Français (France))", "P": "Shelley (Français (France))",
    "M": "Flo (Français (France))", "Ph": "Rocko (Français (France))",
    "F": "Reed (Français (France))", "Fe": "Eddy (Français (France))",
    "N": "Eddy (Français (France))", "L": "Grandpa (Français (France))",
    "D": "Grandma (Français (France))", "Extra": "Sandy (Français (France))",
    "G": "Eddy (Français (France))", "PA": "Grandpa (Français (France))",
    "Sha": "Rocko (Français (France))",
}
FALLBACKS = {"P": "Flo (Français (France))", "F": "Eddy (Français (France))"}


def seconds(timecode):
    minutes, seconds_part = map(int, timecode.split(":"))
    return minutes * 60 + seconds_part


def read_edit():
    rows = re.findall(r"^\|\s*([ABC]\d\d[a-z]?)\s*\|\s*(\d\d:\d\d)–(\d\d:\d\d)",
                      (ROOT / "animatique-projection.md").read_text(), re.M)
    return {name: (seconds(start), seconds(end)) for name, start, end in rows}


def read_dialogue(edit):
    with (ROOT / "storyboard_dialogue.tsv").open() as source:
        for index, row in enumerate(csv.reader(source, delimiter="\t")):
            shot, begin, end, speaker, text = row
            start_seconds, end_seconds = edit[shot]
            # The recorded dialogue crosses the cut into A02 before the failure.
            overlap = 1 if shot == "A01" else 0
            assert 0 <= float(begin) < float(end) <= end_seconds - start_seconds + overlap, shot
            yield index, shot, start_seconds + float(begin), start_seconds + float(end), speaker, text


def samples(command):
    return np.frombuffer(sp.check_output(command), dtype="<f4").copy()


def voice_line(cue, scratch):
    speaker = cue[4]
    voice = FALLBACKS.get(speaker, VOICES[speaker])
    rate = 202 if speaker == "S" else 188 if speaker == "K" else 183
    return synthesize_voice(cue, scratch, (voice, rate))


def synthesize_voice(cue, scratch, voice_settings):
    index, _shot, start, end, _speaker, text = cue
    voice, rate = voice_settings
    aiff = scratch / f"voice-{index}.aiff"
    sp.run(["say", "-v", voice, "-r", str(rate), "-o", str(aiff), text], check=True)
    opts = ["ffmpeg", "-v", "error", "-i", str(aiff)]
    raw = samples(opts + ["-f", "f32le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"])
    limit = round((end-start)*SAMPLE_RATE)
    if len(raw) > limit:
        speed = len(raw)/limit * 1.015
        filters = ",".join(["atempo=2"] * int(math.log2(speed)) + [f"atempo={speed / 2**int(math.log2(speed)):.5f}"])
        raw = samples(opts + ["-af", filters, "-f", "f32le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"])
    raw = raw[:limit]
    raw *= min(0.9, .29 / max(.05, float(np.max(np.abs(raw), initial=0))))
    return cue, raw


def lay(mix, at, sig):
    offset = round(at * SAMPLE_RATE)
    stop = min(offset+len(sig), len(mix))
    if stop > offset:
        mix[offset:stop] += sig[:stop-offset]


def ambience(mix):
    rng = np.random.default_rng(38)
    noise = rng.normal(0, 1, len(mix)).astype(np.float32)
    softened = np.convolve(noise, np.ones(29, dtype="f")/29, mode="same")
    t = np.arange(len(mix)) / SAMPLE_RATE
    mix += softened * np.where((t >= 78) & (t < 124), .048, .032)
    for start, stop, gain in ((0,6.7,.026),(52,60,.014)):
        x = np.arange(round((stop-start)*SAMPLE_RATE))/SAMPLE_RATE
        lay(mix, start, gain*(np.sin(2*np.pi*87*x)+.2*np.sin(2*np.pi*174*x)))
    for start, length, gain in ((70,7,.060),(148,4.6,.065),(174,4.0,.030),(188,6,.037)):
        for stamp in rng.uniform(start,start+length,90):
            x = np.arange(1200)/SAMPLE_RATE
            level = gain*(.5+.5*max(0,(start+length-stamp)/length))
            lay(mix,stamp,rng.normal(0,level,len(x))*np.exp(-x*105))
    for at in (195.8,196.0):
        x = np.arange(1250)/SAMPLE_RATE
        lay(mix,at,.06*np.sin(2*np.pi*2600*x)*np.exp(-x*85))


def write_mix(voices, destination, duration):
    mix = np.zeros(duration*SAMPLE_RATE, dtype=np.float32)
    ambience(mix)
    for (index,shot,start,_end,speaker,_text), raw in voices:
        if shot=="A01" or speaker=="PA":
            raw = np.convolve(raw, np.ones(7,dtype="f")/7,mode="same")*.83
        if speaker=="G" or shot in {"A06","A07","A08","A09","A10a","C05","C06","C07a","C07b","C07c"}:
            lay(mix,start+.055,raw*.15)
            lay(mix,start+.089,raw*.07)
        lay(mix,start,raw)
    write_wav(mix, destination)


def write_wav(mix, destination):
    stereo = np.column_stack((mix, mix*.98))
    data = (np.tanh(stereo*1.1)*32760).astype("<i2")
    with wave.open(str(destination),"wb") as file:
        file.setparams((2,2,SAMPLE_RATE,0,"NONE","not compressed"))
        file.writeframes(data.tobytes())


def time_srt(t):
    ms = round(t*1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"


def write_subs(voices, destination):
    chunks = [f"{i}\n{time_srt(cue[2])} --> {time_srt(cue[3])}\n{cue[5]}"
              for i, (cue, _raw) in enumerate(voices, 1)]
    destination.write_text("\n\n".join(chunks)+"\n", encoding="utf-8")


def phase_for(shot, local):
    edges = {"A02": (1.05, 1.7), "B04": (1.2,), "B08": (2.1,), "C05": (4.0,), "C07c": (2.65,), "C11": (4.4,5.15)}
    return sum(local >= edge for edge in edges.get(shot, ()))


@lru_cache(maxsize=125)
def plate(shot, phase, speaker):
    return frame(shot, phase, speaker)


BLOCKS = {"A": "La reprise en direct", "B": "Salassa double Uvô", "C": "L’annulation"}


def write_chapters(edit, path):
    titles = [(begin, BLOCKS[shot[0]]) for shot, (begin, _end) in edit.items() if shot[1:] == "01"]
    stops = [begin for begin, _title in titles[1:]] + [edit["C11"][1]]
    lines = [";FFMETADATA1"]
    for (begin, title), end in zip(titles, stops):
        lines.extend(("[CHAPTER]", "TIMEBASE=1/24", f"START={begin*FPS}", f"END={end*FPS}", f"title={title}"))
    path.write_text("\n".join(lines)+"\n", encoding="utf-8")


def active_speaker(t, cues):
    for (cue, raw) in cues:
        _idx, _shot, start, _stop, speaker, _text = cue
        sample = round((t-start)*SAMPLE_RATE)
        if 0 <= sample < len(raw):
            window = raw[max(0,sample-1500):sample+1500]
            if np.max(np.abs(window), initial=0) > .018:
                return speaker
    return ""


def pipe_pictures(edit, cues, sink):
    for shot,(start,end) in edit.items():
        for i in range((end-start)*DRAW_FPS):
            local = i/DRAW_FPS
            name = active_speaker(start+local,cues)
            image = plate(shot, phase_for(shot, local), name)
            image.save(sink,"JPEG",quality=89)


def encode(write_pictures, paths, language="fra"):
    audio, subs, chapters, output = paths
    args = [
        "ffmpeg","-v","error","-y","-f","image2pipe","-framerate",str(DRAW_FPS),"-vcodec","mjpeg","-i","-",
        "-i",str(audio),"-i",str(subs),"-f","ffmetadata","-i",str(chapters),"-map_chapters","3","-map","0:v","-map","1:a","-map","2:s",
        "-vf",f"fps={FPS},format=yuv420p","-c:v","libx264","-preset","fast","-crf","17",
        "-c:a","aac","-b:a","160k","-c:s","mov_text","-metadata:s:s:0",f"language={language}",
        "-movflags","+faststart",str(output),
    ]
    with sp.Popen(args,stdin=sp.PIPE) as encoder:
        write_pictures(encoder.stdin)
        encoder.stdin.close()
        if encoder.wait() != 0:
            raise RuntimeError("Échec du rendu vidéo")


def main():
    edit = read_edit()
    assert len(edit)==35 and edit["C11"][1]==202
    dest = Path(sys.argv[1]).resolve()
    dest.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest, prefix=".render-") as work:
        scratch = Path(work)
        with ThreadPoolExecutor(max_workers=8) as pool:
            voices = list(pool.map(lambda cue: voice_line(cue,scratch),read_dialogue(edit)))
        print(f"{len(voices)} prises voix préparées",flush=True)
        audio = scratch / "guide-fr.wav"
        subs = scratch / "Sarasa-Animatique-V1.fr.srt"
        movie = scratch / "Sarasa-Animatique-V1.mp4"
        write_mix(voices,audio,edit["C11"][1])
        write_subs(voices,subs)
        chapters = scratch / "chapters.ffmetadata"
        write_chapters(edit,chapters)
        encode(lambda sink: pipe_pictures(edit, voices, sink), (audio, subs, chapters, movie))
        shutil.move(movie, dest / movie.name)
        shutil.move(subs, dest / subs.name)


if __name__ == "__main__":
    main()
