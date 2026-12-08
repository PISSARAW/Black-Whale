"""Render only the Meteor City flashback from chapter 395."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import csv
import re
import shutil
import sys
import tempfile

import numpy as np

from formation_395_shots import frame_395, phases_for
from render_storyboard import (
    DRAW_FPS, FPS, SAMPLE_RATE, active_speaker, encode, lay, seconds,
    voice_line, write_subs, write_wav,
)

ROOT = Path(__file__).parent
BASENAME = "Chapitre-395-Meteor-City-Animatique-V1"
SECTION_TITLES = {"B01": "La cassette à la Comète", "C01": "Le père Rizole et Paku",
                  "D01": "Le premier enregistrement"}


def read_edit():
    rows = re.findall(r"^\|\s*([BCD]\d\d)\s*\|\s*(\d\d:\d\d)–(\d\d:\d\d)",
                      (ROOT / "formation-395.md").read_text(), re.M)
    offset = seconds(rows[0][1])
    edit = {}
    last = 0
    for shot, begin, end in rows:
        first_frame = seconds(begin) - offset
        stop = seconds(end) - offset
        if first_frame != last or stop <= first_frame or shot in edit:
            raise ValueError(f"Découpage discontinu pour {shot}")
        edit[shot] = first_frame, stop
        last = stop
    return edit


def dialogue(edit):
    with (ROOT / "formation-395-voix.tsv").open(encoding="utf-8") as source:
        for index, row in enumerate(csv.reader(source, delimiter="\t")):
            shot, begin, end, speaker, text = row
            start, stop = edit[shot]
            first, final = float(begin), float(end)
            if not 0 <= first < final <= stop-start:
                raise ValueError(f"Réplique hors plan : {shot}")
            yield index, shot, start+first, start+final, speaker, text


def chapter_data(edit, path):
    titles = [(edit[key][0], title) for key, title in SECTION_TITLES.items()]
    stops = [begin for begin, _title in titles[1:]] + [edit["D07"][1]]
    lines = [";FFMETADATA1"]
    for (begin, title), end in zip(titles, stops):
        lines.extend(("[CHAPTER]", f"TIMEBASE=1/{FPS}", f"START={begin*FPS}",
                      f"END={end*FPS}", f"title={title}"))
    path.write_text("\n".join(lines)+"\n", encoding="utf-8")


def motor(seconds_long, fades_out):
    t = np.arange(round(seconds_long*SAMPLE_RATE))/SAMPLE_RATE
    u = t/seconds_long
    gain = np.sin(np.pi * u) ** .8
    phase = 2*np.pi*(44*t+(13 if not fades_out else -9)*t*t/seconds_long)
    return (.73*np.sin(phase)+.18*np.sin(2*phase)+.09*np.sin(3*phase))*gain*.10


def mix_audio(edit, voices, path):
    duration = edit["D07"][1]
    rng = np.random.default_rng(395)
    mix = np.zeros(duration*SAMPLE_RATE,dtype=np.float32)
    wind = np.convolve(rng.normal(0,1,len(mix)).astype(np.float32),
                       np.ones(97,dtype=np.float32)/97, mode="same")
    for first,last,gain in (("B01","C01",.13),("C03","C03",.11),("D01","D02",.10),
                            ("D04","D06",.11)):
        a,b = edit[first][0]*SAMPLE_RATE,edit[last][1]*SAMPLE_RATE
        mix[a:b] += wind[a:b]*gain
    for marker,offset,length,fade in (("B06",0,6,False),("B07",5.2,5.6,True),("D06",0,5.9,True)):
        lay(mix,edit[marker][0]+offset,motor(length,fade))
    for marker, offset, volume in (("B01",5.8,.12),("B04",3.9,.18),("B07",2.0,.07),
                                   ("D05",6.4,.15),("D07",5.7,.05)):
        noise=rng.normal(0,volume,round(SAMPLE_RATE*.14))
        t=np.arange(len(noise))/SAMPLE_RATE
        lay(mix,edit[marker][0]+offset,noise*np.exp(-t*47))
    for cue, signal in voices:
        _i,shot,start,_end,_speaker,_text=cue
        lay(mix,start,signal)
        if shot[0]=="C" and shot!="C03":
            lay(mix,start+.07,signal*.08)
    write_wav(mix,path)


def picture_stream(edit, voices, sink):
    for shot,(begin,end) in edit.items():
        local_voices = [line for line in voices if line[0][1]==shot]
        for frame_num in range((end-begin)*DRAW_FPS):
            elapsed=frame_num/DRAW_FPS
            speaker=active_speaker(begin+elapsed,local_voices)
            image=frame_395(shot,phases_for(shot,elapsed),speaker)
            image.save(sink,"JPEG",quality=89)


def main():
    edit=read_edit()
    assert len(edit)==24 and edit["D07"][1]==268
    destination=Path(sys.argv[1]).resolve()
    destination.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination,prefix=".formation-395-") as work:
        scratch=Path(work)
        with ThreadPoolExecutor(max_workers=8) as pool:
            voices=list(pool.map(lambda cue: voice_line(cue,scratch),dialogue(edit)))
        print(f"{len(edit)} repères vidéo · {len(voices)} prises voix",flush=True)
        audio=scratch/"voix-temoins.wav"
        subs=scratch/f"{BASENAME}.fr.srt"
        chapters=scratch/"chapitres.ffmetadata"
        output=scratch/f"{BASENAME}.mp4"
        mix_audio(edit,voices,audio)
        write_subs(voices,subs)
        chapter_data(edit,chapters)
        encode(lambda sink: picture_stream(edit,voices,sink),(audio,subs,chapters,output))
        for file in (output,subs):
            shutil.move(file,destination/file.name)


if __name__=="__main__":
    main()
