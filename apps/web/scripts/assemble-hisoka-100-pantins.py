#!/usr/bin/env python3
"""Render the sound and add the hundred-puppet sequence to the 351–356 master."""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
import importlib.util
import json
import os
from pathlib import Path
import subprocess as sp
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
SCREENING = ROOT / 'output/hisoka-chrollo-100-pantins'
WORK = Path(os.environ.get('HISOKA_PANTINS_WORK', SCREENING))
SOURCE = ROOT / 'output/hisoka-chrollo-120-plans/Hisoka-Chrollo-351-356-Master-Tour-Celeste-240-Plans-EN.mp4'
PLAN = ROOT / 'apps/web/demos/hisoka-chrollo-master/shots/355-100-pantins.json'
CUT = 29568
FPS = 24
RATE = 48000
FRAME_BYTES = 1920 * 1080 * 3 // 2
DECODER = ROOT / 'apps/web/scripts/hisoka-mp4-splice.py'
spec = importlib.util.spec_from_file_location('hisoka_mp4_splice', DECODER)
splice = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = splice
spec.loader.exec_module(splice)


def ff(*args):
    return ['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', *map(str,args)]


def extract_room():
    data = sp.check_output(ff('-ss', '1221.0', '-i', SOURCE, '-t', '3.45', '-vn', '-ar', RATE, '-ac', 2, '-f', 'f32le','-'))
    clip = np.frombuffer(data, dtype='<f4').reshape(-1,2).copy()
    edge = 7200
    ramp = np.linspace(0,1,edge)[:,None]
    clip[:edge] *= ramp
    clip[-edge:] *= 1-ramp
    return clip


def room_bed(pcm):
    take = extract_room()
    hop = len(take)-7200
    for i, start in enumerate(range(0,len(pcm),hop)):
        segment = take if i%2==0 else take[::-1,::-1]
        count = min(len(pcm)-start,len(segment))
        pcm[start:start+count] += segment[:count] * (.33 if i%3 else .38)


@dataclass
class Sound:
    frame: float
    kind: str
    gain: float
    pan: float


def event_list():
    feet = [14,26,45,54,66,73,83,99,112,129,143,152,167,180,202,214,228,247,259,275,302,321,
            331,350,378,396,414,431,469,497,511,529,552,569]
    impacts = [121,175,193,235,291,344,439,455,468,489,502,523,542]
    swishes = [82,108,151,163,221,253,276,318,402,424,448,469,491,520,543,568]
    return [
        *[Sound(f,'step',.057 + .009*(i%5),(-1)**i*.34) for i,f in enumerate(feet)],
        *[Sound(f,'hit',.22+.027*(i%4),-.58 if i%3 else .44) for i,f in enumerate(impacts)],
        *[Sound(f,'rush',.07 + .012*(i%4),.55*np.sin(i)) for i,f in enumerate(swishes)],
        Sound(383,'pull',.091,-.28), Sound(419,'pull',.15,-.43),
        Sound(505,'pull',.107,.43), Sound(549,'rush',.18,.31),
    ]


def wave_shape(event, random):
    span={'step':.18,'hit':.31,'rush':.37,'pull':.73}[event.kind]
    t = np.arange(round(span*RATE),dtype=np.float32)/RATE
    raw = random.normal(0,.30,len(t)).astype(np.float32)
    low = np.convolve(raw,np.ones(23,dtype=np.float32)/23,mode='same')
    if event.kind in ('hit','step'):
        hz, decay = (84,23) if event.kind=='hit' else (104,34)
        body = np.sin(2*np.pi*(hz*t-67*t*t)) * np.exp(-decay*t)
        return body*.64 + (raw*.26+low*.66)*np.exp(-t*49)
    if event.kind=='rush':
        envelope=np.sin(np.pi*t/span)**2
        return (raw*.15+low*1.7)*envelope
    elastic=np.sin(2*np.pi*(151*t+165*t*t-185*t**3))
    return elastic*np.exp(-t*3)*np.sin(np.pi*t/span)**1.4*.55 + low*.28


def mixed_sound(length, destination):
    pcm=np.zeros((round(length*RATE/FPS),2),dtype=np.float32)
    room_bed(pcm)
    random=np.random.default_rng(355)
    for event in event_list():
        start=round(event.frame*RATE/FPS)
        mono=wave_shape(event,random)[:len(pcm)-start]*event.gain
        gain=np.sqrt([(1-event.pan)*.5,(1+event.pan)*.5])
        pcm[start:start+len(mono)] += mono[:,None]*gain
    fade=2160
    pcm[:fade]*=np.linspace(0,1,fade)[:,None]
    pcm[-fade:]*=np.linspace(1,0,fade)[:,None]
    data=(np.clip(pcm,-.89,.89)*32767).astype('<i2')
    with wave.open(str(destination),'wb') as writer:
        writer.setparams((2,2,RATE,0,'NONE','not compressed'))
        writer.writeframes(data.tobytes())


def raw_rush(shot, encoder):
    path=WORK/'.rushes'/f"{shot['id']}.h264"
    decoder=sp.Popen(ff('-framerate',FPS,'-f','h264','-i',path,'-map','0:v:0','-an','-pix_fmt','yuv420p','-f','rawvideo','pipe:1'),
                     stdout=sp.PIPE)
    try:
        for _ in range(shot['frames']):
            frame=decoder.stdout.read(FRAME_BYTES)
            assert len(frame)==FRAME_BYTES, f"Invalid frame in {path}"
            encoder.stdin.write(frame)
        assert not decoder.stdout.read(1), f"Extra video frame in {path}"
    finally:
        decoder.stdout.close()
        assert decoder.wait()==0


def encode_scene(shots, audio, destination):
    command=ff('-y','-f','rawvideo','-pix_fmt','yuv420p','-video_size','1920x1080','-framerate',FPS,
               '-i','pipe:0','-i',audio,'-map','0:v:0','-map','1:a:0',
               '-c:v','hevc_videotoolbox','-profile:v','main','-tag:v','hvc1','-b:v','2800k',
               '-maxrate','4200k','-bufsize','8400k','-g','96','-spatial_aq','1',
               '-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
               '-c:a','aac','-b:a','144k','-metadata:s:a:0','language=eng','-movflags','+faststart',destination)
    encoder=sp.Popen(command,stdin=sp.PIPE)
    try:
        for shot in shots:
            raw_rush(shot,encoder)
            print(f"Encodé {shot['id']}", flush=True)
    finally:
        encoder.stdin.close()
        assert encoder.wait()==0


def inspect(path):
    return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',str(path)]))


def count(path, expected):
    video,audio=inspect(path)['streams'][:2]
    assert video['codec_name']=='hevc' and video['codec_tag_string']=='hvc1'
    assert (video['width'],video['height'],video['r_frame_rate'],video['color_space'])==(1920,1080,'24/1','bt709')
    assert int(video['nb_frames'])==expected
    assert abs(float(audio['duration'])-expected/24)<.0011


def strip(path, frame):
    raw=sp.check_output(ff('-ss',f'{frame/24:.9f}','-i',path,'-map','0:v:0','-frames:v','1',
                           '-vf','scale=320:180:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'))
    return Image.frombytes('RGB',(320,180),raw)


def verify_frames(files, local_frames):
    source, clip, updated=files
    expected=[(source,n,n+576*(n>=CUT)) for n in [311,6017,19775,CUT-1,CUT,CUT+18,35000,39028]]
    expected.extend((clip,n,CUT+n) for n in local_frames)
    def same(row):
        file,a,b=row
        old,new=strip(file,a),strip(updated,b)
        assert old.tobytes()==new.tobytes(), (a,b,file)
        return new
    with ThreadPoolExecutor(max_workers=6) as pool:
        return list(pool.map(same,expected))[8:]


def preview(shots, frames):
    canvas=Image.new('RGB',(1280,205*5),(19,19,21))
    draw=ImageDraw.Draw(canvas)
    font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',13)
    for i,(shot,image) in enumerate(zip(shots,frames)):
        x,y=(i%4)*320,(i//4)*205
        canvas.paste(image,(x,y))
        draw.text((x+7,y+186),f"{i+1:02}  {shot['label']}",font=font,fill=(241,239,236))
    canvas.save(SCREENING/'Apercu-100-pantins.jpg',quality=90)


def main():
    SCREENING.mkdir(parents=True,exist_ok=True)
    shots=json.loads(PLAN.read_text())['shots']
    total=sum(shot['frames'] for shot in shots)
    assert total==576
    fx=WORK/'.foley.wav'
    clip=WORK/'Hisoka-contre-100-pantins.mp4'
    if '--reuse-rendu' not in sys.argv:
        mixed_sound(total,fx)
        encode_scene(shots,fx,clip)
        fx.unlink()
    count(clip,total)
    name='Hisoka-Chrollo-351-356-Master-100-Pantins-EN.mp4'
    pending=SCREENING/'.master-en-cours.mp4'
    pending.unlink(missing_ok=True)
    skew=splice.insert_clip((SOURCE,clip,pending), {'frame':CUT,'ms':round(total*1000/FPS)})
    count(pending,39029+total)
    chapters=inspect(pending)['chapters']
    assert [x['tags']['title'] for x in chapters]==[f'Chapitre {n}' for n in range(351,357)]
    mid=[s['hundredStart']+s['frames']//2 for s in shots]
    preview(shots,verify_frames((SOURCE,clip,pending),mid))
    final=SCREENING/name
    pending.replace(final)
    details={'scene_frames':total,'scene_start_frame':CUT,'shots':len(shots),'audio_join_skew_samples':skew,
             'verified_chapters':chapters,'base':SOURCE.name,'output':name}
    (SCREENING/'verification.json').write_text(json.dumps(details,ensure_ascii=False,indent=2))
    print(final,flush=True)

if __name__=='__main__':
    main()
