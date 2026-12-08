"""Add 3D coverage to chapter 357 while carrying forward the edited V7 performances."""
from argparse import ArgumentParser
import importlib
import json
from pathlib import Path
import struct
import subprocess

import numpy as np


ROOT = Path(__file__).resolve().parents[3]
AUTHORING = ROOT/'apps/web/demos/hisoka-chrollo-master/chapter357'
MASTERS = ROOT/'output/hisoka-chrollo-master-120'
V7 = MASTERS/'reprise-357-v7'
SOURCE = V7/'Hisoka-Chrollo-Chapitre-357-V7-EN.mp4'
FPS = 24
AUD = b'\x00\x00\x00\x01\x09\xf0'
edits = importlib.import_module('hisoka-357-prior-mix')
picture = importlib.import_module('replace-hisoka-357-picture')
mp4 = picture.mp4

# progress, seconds, gain, stereo position
FOLEY = {
    'windshield': [('sirens',.06,2.4,.039,.14),('door',.77,.44,.038,-.18)],
    'newsMonitor': [('cloth',.14,.55,.031,-.23),('switch',.73,.34,.035,.05)],
    'stairwell': [('wheels',.30,2.18,.109,.12),('step',.51,.35,.052,-.15),('step',.65,.39,.051,.05)],
    'needle': [('thread',.11,.41,.054,.21),('thread',.49,.62,.034,.1)],
    'recoil': [('step',.36,.40,.062,.27),('cloth',.52,.62,.050,.16),('nen',.74,.65,.031,-.09)],
    'puppetGap': [('crowd',.02,2.4,.112,-.24),('cloth',.72,.44,.066,.07)],
    'eyeToChest': [('cloth',.63,.65,.044,.08)],
    'weightTransfer': [('step',.19,.47,.074,-.20),('cloth',.43,1.05,.059,.02)],
    'textureOrbit': [('rubber',.08,1.12,.063,.15),('texture',.52,.93,.051,.08)],
    'bungeeRise': [('rubber',.32,1.21,.074,.11),('cloth',.64,.55,.046,.16)],
    'shipLayers': [('connect',.13,.63,.020,-.04),('switch',.72,.75,.029,.21)],
    'phoneMatch': [('cloth',.06,.53,.022,.11),('swing',.47,.74,.071,-.12)],
    'pavilionBeam': [('swing',.10,1.22,.048,-.26),('vibrate',.57,.45,.097,.03)],
    'headFlight': [('launch',.12,.78,.057,.16),('cloth',.44,1,.028,-.08)],
    'ravenWipe': [('wings',.11,1.40,.10,-.18),('wings',.54,.92,.16,.07),('swing',.15,1.04,.061,.16)],
}


def read(path):
    return json.loads(path.read_text())


def write(path, data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')


def timeline():
    base = read(AUTHORING/'shots-v7.json')
    old = edits.shot_offsets(base)
    additions = read(AUTHORING/'coverage-v8.json')
    after = {row['after']:row for row in additions}
    if len(after)!=len(additions) or not set(after)<=old.keys():
        raise ValueError('Point d’insertion invalide')
    shots = []
    for identity,(start, shot) in old.items():
        row = after.get(identity)
        split = row and row.get('split')
        keep = split or shot['frames']
        if split and (shot.get('speech') or shot.get('plate') or row['source']!=identity or not 1<=split<shot['frames']):
            raise ValueError(f'La reprise du geste traverse une coupe protégée. {identity}')
        shots.append({**shot,'frames':keep,'v7Frame':start})
        if not row:
            continue
        source = old[row['source']][1]
        range_ = [split/(source['frames']-1),1] if split else [0,1]
        coverage = {'sourceFrames':source['frames'],'phase':range_,**row['coverage']}
        raw_tail = source['frames']-split if split else 0
        inherited = {key:source[key] for key in ('place','beat','actors','revision','visualReference','arenaFrame',
                     'backdropChapter') if key in source}
        shots.append({**inherited,**{key:row[key] for key in ('id','fx','note','camera')},
                      **({'arenaFrame':row['arenaFrame']} if 'arenaFrame' in row else {}),
                      'frames':row['added']+raw_tail,'coverage':coverage})
    positions = edits.shot_offsets(shots)
    if len(positions)!=len(shots) or len(shots)!=65 or sum(s['frames'] for s in shots)!=7768:
        raise ValueError('Durée ou nombre de plans incorrect')
    return [{**shot,'startFrame':offset} for offset,shot in positions.values()]


def carried_dialogue(shots):
    shifts = {shot['id']:shot['startFrame']-shot['v7Frame'] for shot in shots if 'v7Frame' in shot}
    plan = edits.reusable_cues(read(V7/'.controle/dialogue-lips.json'),shifts)
    for cue in plan:
        shot = next(s for s in shots if s['id']==cue['id'].rsplit('-',1)[0])
        motion = cue.get('mouthMotion')
        if not motion:
            continue
        start = motion['firstFrame']-shot['startFrame']
        if start<0 or start+len(motion['levels'])>shot['frames']:
            raise ValueError(f"Synchronisation hors du plan {shot['id']}")
    return plan


def captions(shots, plan, work, audio):
    archive = []
    for shot in shots:
        cue = shot.get('archiveCue')
        if cue:
            offset = shot['startFrame']/FPS
            archive.append({**cue,'voiceStart':offset+cue['start'],'voiceEnd':offset+cue['end'],
                            'slotEnd':offset+cue['end']})
    audio.WORK = work
    audio.write_captions(sorted([*plan,*archive],key=lambda cue:cue['voiceStart']))


def soundtrack(shots, work, audio):
    rate = audio.RATE
    step = rate//FPS
    frames = sum(shot['frames'] for shot in shots)
    command = ['ffmpeg','-nostdin','-v','error','-i',str(SOURCE),'-map','0:a:0','-ar',str(rate),
               '-ac','2','-f','f32le','pipe:1']
    source = np.frombuffer(subprocess.check_output(command), dtype='<f4').reshape(-1,2)
    scenes = [(shot['startFrame']/FPS,shot) for shot in shots]
    audio.EXPANDED = True
    mix = audio.score(frames*step,scenes)
    fade_frames = round(.067*rate)
    fade = np.linspace(0,1,fade_frames,dtype=np.float32)[:,None]
    for index, shot in enumerate(shots):
        start = shot['startFrame']*step
        count = shot['frames']*step
        region = mix[start:start+count]
        if 'v7Frame' not in shot:
            for event,(kind,at,span,gain,pan) in enumerate(FOLEY[shot['coverage']['kind']]):
                signal = audio.make_sound(span,(kind,gain,3800+index*17+event))
                mark = round(count*at)
                signal = signal[:count-mark]
                region[mark:mark+len(signal)] += signal[:,None]*np.array([1-pan,1+pan],dtype=np.float32)
            continue
        origin = shot['v7Frame']*step
        sample = source[origin:origin+count]
        if len(sample)!=count:
            sample = np.pad(sample,((0,count-len(sample)),(0,0)))
        if index and 'coverage' in shots[index-1]:
            left = region[:fade_frames].copy()
            region[:fade_frames] = left*(1-fade)+sample[:fade_frames]*fade
        else:
            region[:fade_frames] = sample[:fade_frames]
        region[fade_frames:] = sample[fade_frames:]
        if index+1<len(shots) and 'coverage' in shots[index+1]:
            next_region = mix[start+count:start+count+fade_frames].copy()
            region[-fade_frames:] = region[-fade_frames:]*(1-fade)+next_region*fade
    audio.write_mix(mix,work/'mix.m4a')


def packetize(data, pipe):
    pipe.write(AUD)
    offset = 0
    while offset<len(data):
        size, = struct.unpack_from('>I',data,offset)
        end = offset+4+size
        if not size or end>len(data):
            raise ValueError('Échantillon H.264 invalide')
        nal = data[offset+4:end]
        if nal[0]&31 != 9:
            pipe.write(b'\x00\x00\x00\x01')
            pipe.write(nal)
        offset = end


def feed(file, samples, pipe):
    for sample in samples:
        file.seek(sample.position)
        data = file.read(sample.size)
        if len(data)!=sample.size:
            raise OSError('Plan source incomplet')
        packetize(data,pipe)


def track(path):
    return picture.picture(picture.media_index(path)[1])


def keyframes(video):
    return {entry[0]-1 for entry in mp4.tuples(mp4.sample_table(video).at(b'stss').content,'I')}


def mux(shots, work, candidate, *, source=SOURCE, reference='v7Frame', edition='V8'):
    old_track = track(source)
    original = mp4.sample_offsets(old_track)
    keys = keyframes(old_track)
    codec = mp4.embedded(old_track,b'avcC')
    interstitial = work/'coverage-video.mp4'
    command = [
        'ffmpeg','-nostdin','-v','error','-xerror','-y','-r','24','-f','h264','-i','pipe:0',
        '-i',str(work/'mix.m4a'),'-i',str(work/'captions-fr.srt'),'-i',str(work/'captions-en.srt'),
        '-map','0:v:0','-map','1:a:0','-map','2:s:0','-map','3:s:0','-c:v','copy','-c:a','copy','-c:s','mov_text',
        '-metadata:s:a:0','language=eng','-metadata:s:s:0','language=fra','-metadata:s:s:1','language=eng',
        '-disposition:s:0','0','-disposition:s:1','0','-video_track_timescale','24000',
        '-metadata',f'title=Hisoka vs Chrollo — Chapitre 357 {edition}','-movflags','+faststart',str(candidate),
    ]
    try:
        with source.open('rb') as previous, subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
            try:
                for shot in shots:
                    count = shot['frames']
                    if reference in shot:
                        start = shot[reference]
                        if start not in keys:
                            raise ValueError(f"Coupe source hors image-clé ({shot['id']})")
                        feed(previous,original[start:start+count],encoder.stdin)
                    else:
                        picture.packet_movie(work/f"{shot['id']}.h264",interstitial,None)
                        new = track(interstitial)
                        samples = mp4.sample_offsets(new)
                        if (len(samples)!=count or not 0 in keyframes(new) or mp4.embedded(new,b'avcC')!=codec
                                or set(mp4.durations(new))!={1000}):
                            raise ValueError(f"Rendu incompatible ({shot['id']})")
                        with interstitial.open('rb') as clip:
                            feed(clip,samples,encoder.stdin)
            finally:
                encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError(f'Assemblage {edition} interrompu')
    finally:
        interstitial.unlink(missing_ok=True)
    actual = keyframes(track(candidate))
    if not {shot['startFrame'] for shot in shots}<=actual:
        raise ValueError(f'Images-clés manquantes aux raccords {edition}')


def assemble(shots, work, output):
    tools = importlib.import_module('assemble-hisoka-chrollo-357')
    tools.OUT, tools.WORK = output,work
    final = output/'Hisoka-Chrollo-Chapitre-357-V8-EN.mp4'
    candidate = work/final.name
    mux(shots,work,candidate)
    tools.verify(candidate,shots)
    tools.panels(shots,candidate)
    candidate.replace(final)
    for shot in shots:
        if 'coverage' in shot:
            (work/f"{shot['id']}.h264").unlink(missing_ok=True)
    for still in work.glob('mid-357.*.jpg'):
        still.unlink()
    print(f'{final} · {len(shots)} plans · {tools.video_frames(final)} images',flush=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('action',choices=['prepare','assemble'])
    parser.add_argument('--output',type=Path,default=MASTERS/'reprise-357-v8')
    args = parser.parse_args()
    output = args.output.resolve()
    work = output/'.controle'
    work.mkdir(parents=True,exist_ok=True)
    shots = timeline()
    if args.action=='prepare':
        audio = importlib.import_module('compose-hisoka-chrollo-357-audio')
        plan = carried_dialogue(shots)
        write(work/'timeline-v8.json',shots)
        write(work/'dialogue-lips.json',plan)
        captions(shots,plan,work,audio)
        soundtrack(shots,work,audio)
    else:
        if read(work/'timeline-v8.json')!=shots:
            raise ValueError('Préparer la timeline avant l’assemblage')
        assemble(shots,work,output)


if __name__=='__main__':
    main()
