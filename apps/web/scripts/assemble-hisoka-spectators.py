"""Insert the authored spectator reactions and their local audio into the portrait master."""

import argparse
from bisect import bisect_left, bisect_right
from dataclasses import dataclass
from importlib import import_module
from itertools import accumulate
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import wave

edit = import_module('assemble-hisoka-ambiances')
mp4 = edit.mp4
BASE = edit.PORTRAITS
OUTPUT = edit.OUTPUT / 'Hisoka-Chrollo-351-356-Le-Public-Kokoro-EN.mp4'
REASONING = edit.OUTPUT / 'Hisoka-Chrollo-351-356-Le-Raisonnement-Kokoro-EN.mp4'
GYO = edit.OUTPUT / 'Hisoka-Chrollo-351-356-Gyo-et-Spectateurs-Kokoro-EN.mp4'
REMOTE = edit.OUTPUT / 'Hisoka-Chrollo-351-356-Tous-les-Spectateurs-Kokoro-EN.mp4'
RATE = 48000
FPS = edit.FPS
PCM = RATE // FPS
PACKET = 1024
GUARD = 2


@dataclass(frozen=True)
class AudioPatch:
    begin: int
    end: int
    stage: int
    count: int


def cuts_for(rows, video):
    keys = [*edit.sync_frames(video), len(mp4.durations(video))]
    cursor = stage = 0
    result = []
    for row in rows:
        point, extent = row['masterFrame'], row['sourceFrames']
        assert cursor <= point <= point+extent <= keys[-1] and row['frames'] > 0
        cursor = keys[bisect_left(keys, point+extent)]
        cut = edit.Cut(row['number'], point, row['frames'], row['room'], extent, cursor, stage)
        result.append(cut)
        stage += cut.patch_length
    return result


def pcm_window(start, count, source):
    assert start>=0 and count>=0
    if not count:
        return b''
    return subprocess.check_output([*edit.FFMPEG, '-ss', f'{start/RATE:.10f}', '-i', str(source),
                                    '-map', '0:a:0', '-vn', '-sn', '-af', f'atrim=end_sample={count}',
                                    '-ac', '2', '-ar', str(RATE), '-f', 's16le', '-'])


def cut_audio(cut, window, work):
    start, stop = window
    reaction, source = work
    anchor, edge = cut.point*PCM, (cut.point+cut.replaced)*PCM
    head = pcm_window(start,anchor-start,source)
    tail = pcm_window(edge,stop-edge,source)
    with wave.open(str(reaction/f'{cut.number:03}.wav')) as wav:
        assert wav.getparams()[:4] == (2,2,RATE,cut.frames*PCM)
        dialogue = wav.readframes(wav.getnframes())
    assert len(head) == 4*(anchor-start) and len(tail) == 4*(stop-edge)
    return head+dialogue+tail


def stage_audio(path, cuts, resources):
    old, work = resources
    times = mp4.durations(old)
    prime = mp4.audio_priming(old)
    assert prime == PACKET
    boundaries = [0,*accumulate(times)]
    result, stage = [], 0
    with wave.open(str(path),'wb') as wav:
        wav.setparams((2,2,RATE,0,'NONE',''))
        for cut in cuts:
            a, b = [p*PCM+prime for p in (cut.point,cut.point+cut.replaced)]
            first, last = bisect_right(boundaries,a)-1, bisect_left(boundaries,b)
            assert boundaries[first]-boundaries[first-GUARD] == GUARD*PACKET
            assert boundaries[last+GUARD]-boundaries[last] == GUARD*PACKET
            packet_count, remainder = divmod(boundaries[last]-boundaries[first]+cut.added*PCM,PACKET)
            assert remainder == 0
            data = cut_audio(cut,(boundaries[first-GUARD]-prime,boundaries[last+GUARD]-prime),work)
            assert len(data) == 4*PACKET*(packet_count+2*GUARD)
            wav.writeframes(data)
            result.append(AudioPatch(first,last,stage+GUARD+1,packet_count))
            stage += packet_count+2*GUARD
    return result


def ms(point):
    return round(point*1000/FPS)


def clock(time):
    h, m, s, tick = (int(n) for n in re.split(r'[:,]',time))
    return ((h*60+m)*60+s)*1000+tick


def stamp(time):
    seconds, ticks = divmod(time,1000)
    minutes, s = divmod(seconds,60)
    h, m = divmod(minutes,60)
    return f'{h:02}:{m:02}:{s:02},{ticks:03}'


def write_captions(path, rows, cuts):
    path, source = path
    existing = subprocess.check_output([*edit.FFMPEG,'-i',str(source),'-map','0:s:0','-f','srt','-']).decode()
    entries = []
    replace = [(ms(cut.point),ms(cut.point+cut.replaced)) for row,cut in zip(rows,cuts) if row.get('replaceCaptions')]
    for block in existing.strip().split('\n\n'):
        _, timing, *lines = block.splitlines()
        start, stop = map(clock,timing.split(' --> '))
        if any(begin<=start and stop<=end for begin,end in replace):
            continue
        delay = sum(cut.added for cut in cuts if ms(cut.point+cut.replaced) <= start)
        entries.append((start+ms(delay),stop+ms(delay),'\n'.join(lines)))
    delay = 0
    for row, cut in zip(rows,cuts):
        for cue in row.get('speech',[]):
            begin = cut.point+delay
            entries.append((ms(begin+cue['in']),ms(begin+cue['out']),cue['fr']))
        delay += cut.added
    entries.sort()
    assert all(entries[i-1][1] <= cue[0] for i,cue in enumerate(entries) if i)
    path.write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{text}\n\n' for i,(a,b,text) in enumerate(entries,1)))


def render(path, cuts, work):
    area, reaction, source = work
    command = [*edit.FFMPEG, '-y', '-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-framerate','24','-i','pipe:0',
               '-i',str(area/'voice.wav'),'-i',str(area/'fr.srt'),'-map','0:v:0','-map','1:a:0','-map','2:s:0',
               '-vf','setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
               '-c:v','h264_videotoolbox','-profile:v','high','-b:v','10M','-maxrate','16M',
               '-force_key_frames','expr:'+'+'.join(f'eq(n,{cut.patch})' for cut in cuts),'-video_track_timescale','24000',
               '-c:a','aac','-b:a','224k','-c:s','mov_text','-metadata:s:s:0','language=fra','-map_chapters','-1',str(path)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        try:
            for cut in cuts:
                edit.write_video(encoder.stdin, reaction/'.prises-tour'/f'{cut.number:03}.h264', (0,cut.frames))
                begin = cut.point+cut.replaced
                edit.write_video(encoder.stdin, source, (begin,cut.resume-begin))
        except BaseException:
            encoder.kill()
            raise
        finally:
            encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Could not encode the localized spectator edits')


def join_audio(old, new, options):
    patches, offset, added = options
    mp4.validate_description(old,new,'audio')
    times = mp4.durations(old)
    stage_times = mp4.durations(new)
    assert mp4.audio_priming(old) == mp4.audio_priming(new) == PACKET
    assert set(stage_times) == {PACKET}
    base = mp4.sample_offsets(old)
    stage = edit.relocate(mp4.sample_offsets(new),offset)
    samples, ticks, cursor = [], [], 0
    for cut in patches:
        samples += base[cursor:cut.begin] + stage[cut.stage:cut.stage+cut.count]
        ticks += times[cursor:cut.begin] + stage_times[cut.stage:cut.stage+cut.count]
        cursor = cut.end
    samples += base[cursor:]; ticks += times[cursor:]
    assert sum(ticks)-sum(times) == added*PCM
    mp4.set_sample_table(old,samples)
    mp4.set_durations(old,ticks)
    mp4.track_duration(old,{'ms':ms(added),'ticks':added*PCM})
    roll = mp4.sample_table(old).at(b'sbgp')
    assert mp4.u32(roll.content,8) == 1
    roll.content = mp4.replace32(roll.content,12,len(samples))


def join(movie, patch, options):
    cuts, audio, offset = options
    prev, new = edit.tracks(movie), edit.tracks(patch)
    assert len(prev)==4 and len(new)==3
    added = sum(cut.added for cut in cuts)
    header = movie.at(b'mvhd')
    assert mp4.u32(header.content,12) == 1000
    header.content = mp4.replace32(header.content,16,mp4.u32(header.content,16)+ms(added))
    edit.join_video(prev[0],new[0],(cuts,offset,ms(added)))
    join_audio(prev[1],new[1],(audio,offset,added))
    edit.replace_audio(prev[2],new[2],offset)
    for cut in reversed(cuts):
        if cut.added:
            timing = {'frame':cut.point+cut.replaced,'ms':ms(cut.added),'added':cut.added}
            edit.stretch_track(prev[3],timing,(1000,True))
            mp4.extend_chapters(movie,timing)


def main(reaction, mode='public'):
    source, destination = {
        'public':(BASE,OUTPUT), 'reasoning':(OUTPUT,REASONING), 'gyo':(REASONING,GYO), 'remote':(GYO,REMOTE),
    }[mode]
    rows = json.loads((reaction/'calage-reactions.json').read_text())
    boxes = mp4.top_level(source)
    movie = mp4.moov(source,boxes[b'moov'])
    video, sound, *_ = edit.tracks(movie)
    cuts = cuts_for(rows,video)
    spoken = [cut for cut,row in zip(cuts,rows) if not row.get('keepAudio')]
    with TemporaryDirectory(prefix='spectateurs-') as name:
        work = Path(name)
        stage = work/'stage.mp4'
        picture_only = not spoken and not any(cut.added for cut in cuts)
        if picture_only:
            edit.render_patch(stage,cuts,(source,None,reaction/'.prises-tour'))
        else:
            audio = stage_audio(work/'voice.wav',spoken,(sound,(reaction,source)))
            write_captions((work/'fr.srt',source),rows,cuts)
            render(stage,cuts,(work,reaction,source))
        parts = mp4.top_level(stage)
        offset = source.stat().st_size-parts[b'mdat'][0]
        patch = mp4.moov(stage,parts[b'moov'])
        if picture_only:
            edit.join_video(video,edit.tracks(patch)[0],(cuts,offset,0))
        else:
            join(movie,patch,(cuts,audio,offset))
        edit.write_master(movie,stage,(source,boxes,destination))
    print(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reaction',type=Path)
    flags = parser.add_mutually_exclusive_group()
    flags.add_argument('--reasoning',dest='mode',action='store_const',const='reasoning')
    flags.add_argument('--gyo',dest='mode',action='store_const',const='gyo')
    flags.add_argument('--remote',dest='mode',action='store_const',const='remote')
    parser.set_defaults(mode='public')
    args = parser.parse_args()
    main(args.reaction,args.mode)
