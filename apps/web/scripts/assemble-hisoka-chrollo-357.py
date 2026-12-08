"""Assemble the authored film shots into the standalone English chapter 357."""
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
from shutil import copyfileobj
import subprocess

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
MASTER = ROOT/'output/hisoka-chrollo-master-120'
OUT = (ROOT/Path(os.environ.get('HISOKA_357_OUTPUT', MASTER/'reprise-357'))).resolve()
WORK = OUT/'.controle'
SOURCE = ROOT/'output/hisoka-chrollo-doublage-integral/Hisoka-Chrollo-351-356-Kokoro-EN.mp4'
PREVIOUS = MASTER/'reprise-356/Hisoka-Chrollo-Chapitre-356-Remonte-EN.mp4'
VERSION = OUT.name.rsplit('-',1)[-1]
SHOTS = ROOT/'apps/web/demos/hisoka-chrollo-master/chapter357'/(
    f'shots-{VERSION}.json' if VERSION in ('v6','v7') else 'shots.json')
EDITION = f'-{VERSION.upper()}' if VERSION in ('v2','v3','v4','v5','v6','v7') else ''
FINAL = OUT/f'Hisoka-Chrollo-Chapitre-357{EDITION}-EN.mp4'
FF = ['ffmpeg','-nostdin','-v','error','-xerror','-y']
ENCODE = ['-c:v','libx264','-preset','veryfast','-threads','4','-crf','17','-pix_fmt','yuv420p','-bf','0',
          '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',
          '-video_track_timescale','24000']
FPS = 24


def ffmpeg(args):
    subprocess.run([*FF,*map(str,args)],check=True)


def probe(file):
    cmd = ['ffprobe','-v','error','-show_streams','-of','json',str(file)]
    return json.loads(subprocess.check_output(cmd))['streams']


def video_frames(file):
    return int(probe(file)[0]['nb_frames'])


def title_card():
    image = Image.new('RGBA',(1920,1080))
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',23)
    draw.text((960,1030),'Chapter 357 – Unfortunate: Part 2',font=font,fill='#f8f8f8',anchor='mm',
              stroke_width=1,stroke_fill='#121218')
    image.save(WORK/'title.png')


def plate(shot, file):
    count = shot['frames']
    if shot['place'] == 'city':
        title_card()
        path = WORK/'title.png'
        overlay = '[0:v]drawbox=x=0:y=990:w=iw:h=90:color=0x020203:t=fill[city];[city][1:v]overlay=eof_action=repeat[v]'
        ffmpeg(['-i',SOURCE,'-i',path,'-filter_complex',overlay,'-map','[v]','-an','-frames:v',count,
                '-map_chapters','-1',*ENCODE,file])
        return
    cuts = json.loads((PREVIOUS.parent/'montage-356.json').read_text())['takes']
    close = next(t['masterIn'] for t in cuts if t['id']=='356-C10')
    start = 5138 if shot['place']=='smoke' else close+5
    ffmpeg(['-ss',f'{start/FPS:.9f}','-i',PREVIOUS,'-map','0:v:0','-an','-sn','-map_chapters','-1',
            '-frames:v',count,*ENCODE,file])


def materialize(shot):
    file = WORK/f"{shot['id']}-picture.mp4"
    if file.is_symlink() and video_frames(file) == shot['frames']:
        return file
    if shot.get('camera'):
        raw = WORK/f"{shot['id']}.h264"
        ffmpeg(['-r',FPS,'-fflags','+genpts','-i',raw,'-map','0:v:0','-an','-c:v','copy','-video_track_timescale','24000',file])
    else:
        plate(shot,file)
    assert video_frames(file)==shot['frames'], (file,video_frames(file),shot['frames'])
    return file


def render(shots, pieces):
    sequence = WORK/'357.ffconcat'
    sequence.write_text('ffconcat version 1.0\n'+''.join(
        f"file '{file.name}'\nduration {shot['frames']/FPS:.9f}\n" for file,shot in zip(pieces,shots)))
    temp = WORK/FINAL.name
    ffmpeg(['-f','concat','-safe','0','-i',sequence,*mux_arguments(temp)])
    return temp


def mux_arguments(temp):
    mix = WORK/'mix.wav'
    if not mix.exists():
        mix = WORK/'mix.m4a'
    audio = ['-c:a','copy'] if mix.suffix == '.m4a' else ['-c:a','aac','-b:a','256k']
    ceiling = int(os.environ.get('HISOKA_357_MAX_KBIT',0))
    limit = ['-maxrate',f'{ceiling}k','-bufsize',f'{ceiling*2}k'] if ceiling else []
    return ['-i',mix,'-i',WORK/'captions-fr.srt','-i',WORK/'captions-en.srt',
            '-map','0:v:0','-map','1:a:0','-map','2:s:0','-map','3:s:0',
            '-map_chapters','-1','-map_metadata','-1','-vf','scale=1920:1080:flags=lanczos,setsar=1',
            '-r',FPS,*ENCODE,*limit,*audio,'-c:s','mov_text',
            '-metadata:s:a:0','language=eng','-metadata:s:s:0','language=fra',
            '-metadata:s:s:1','language=eng','-disposition:s:0','0','-disposition:s:1','0',
            '-metadata','title=Hisoka vs Chrollo — Chapitre 357','-movflags','+faststart',temp]


def send_shot(shot, target):
    raw = WORK/f"{shot['id']}.h264"
    if shot.get('camera'):
        with raw.open('rb') as src:
            copyfileobj(src,target,1024*1024)
        return
    plate_file = materialize(shot)
    args = [*FF,'-i',plate_file,'-map','0:v:0','-c:v','copy','-bsf:v','h264_mp4toannexb','-f','h264','-']
    with subprocess.Popen(list(map(str,args)),stdout=subprocess.PIPE) as clip:
        copyfileobj(clip.stdout,target,1024*1024)
        if clip.wait():
            raise RuntimeError(f"Impossible de lire {plate_file}")


def stream(shots):
    temp = WORK/FINAL.name
    args = [*FF,'-r',FPS,'-f','h264','-i','pipe:0',*mux_arguments(temp)]
    with subprocess.Popen(list(map(str,args)),stdin=subprocess.PIPE) as encoder:
        try:
            for shot in shots:
                send_shot(shot,encoder.stdin)
        finally:
            encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Échec de l’assemblage H.264')
    return temp


def verify(temp, shots):
    streams = probe(temp)
    expected = sum(s['frames'] for s in shots)
    assert int(streams[0]['nb_frames'])==expected, streams[0]['nb_frames']
    assert abs(float(streams[1]['duration'])-expected/FPS)<.01
    assert [s['tags']['language'] for s in streams[1:]]==['eng','fra','eng']
    ffmpeg(['-i',temp,'-map','0:v:0','-map','0:a:0','-f','null','-'])


def panels(shots, film):
    w,h = 245,138
    contact = Image.new('RGB',(5*w,((len(shots)+4)//5)*(h+23)),'#181a20')
    pen = ImageDraw.Draw(contact)
    font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',14)
    offset, montage = 0, []
    for n, shot in enumerate(shots):
        saved = WORK/f"mid-{shot['id']}.jpg"
        position = offset+int(shot['frames']*.57)
        ffmpeg(['-ss',f'{position/FPS:.9f}','-i',film,'-frames:v','1','-vf',f'scale={w}:{h}',saved])
        x,y = n%5*w,n//5*(h+23)
        with Image.open(saved) as still:
            contact.paste(still,(x,y))
        minute, second = divmod(offset//FPS,60)
        pen.text((x+6,y+h+3),f"{shot['id']}  ·  {minute:02}:{second:02}",font=font,fill='#eee9e4')
        montage.append({**shot,'startFrame':offset})
        offset += shot['frames']
    contact.save(OUT/f'Planche-des-{len(shots)}-plans-357.jpg',quality=93)
    (OUT/'montage-357.json').write_text(json.dumps({'chapter':357,'fps':FPS,'frames':offset,'shots':montage},
                                                  indent=2,ensure_ascii=False)+'\n')


def main():
    shots = json.loads(SHOTS.read_text())
    number = 47 if VERSION in ('v6','v7') else 20
    expected = [f'357.{n:02}' for n in range(1,number+1)]
    if VERSION=='v7':
        expected[34:34] = ['357.34a']
        expected[17:17] = ['357.17a','357.17b']
    assert [s['id'] for s in shots]==expected
    if os.environ.get('HISOKA_357_VERIFY_STREAM') == '1':
        movie = WORK/FINAL.name
    elif os.environ.get('HISOKA_357_STREAM') == '1':
        movie = stream(shots)
    else:
        with ThreadPoolExecutor(max_workers=3) as pool:
            pieces = list(pool.map(materialize,shots))
        movie = render(shots,pieces)
    verify(movie,shots)
    panels(shots,movie)
    movie.replace(FINAL)
    print(f'{FINAL} · {len(shots)} plans · {video_frames(FINAL)} images',flush=True)


if __name__ == '__main__':
    main()
