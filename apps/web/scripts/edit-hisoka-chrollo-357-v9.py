"""Cut to the pre-departure preparations over the existing chapter 357 phone call."""
from argparse import ArgumentParser
import importlib
from pathlib import Path
import subprocess

import numpy as np

edit = importlib.import_module('edit-hisoka-chrollo-357-v8')
V8 = edit.MASTERS/'reprise-357-v8'
SOURCE = V8/'Hisoka-Chrollo-Chapitre-357-V8-EN.mp4'
PLAN = edit.AUTHORING/'boarding-preparations-v9.json'


def timeline():
    old = edit.read(V8/'montage-357.json')
    revision = edit.read(PLAN)
    additions = revision['edits']
    guide = revision['guide']
    groups = {item['source']:item for item in additions}
    known = {shot['id'] for shot in old['shots']}
    if not groups.keys()<=known or len(additions)!=len(groups):
        raise ValueError('Sources de l’appel introuvables')
    shots = []
    for source in old['shots']:
        origin = source['startFrame']
        group = groups.get(source['id'])
        if not group:
            shots.append({**source,'v8Frame':origin})
            if source['id']==guide['after']:
                shots.append({key:value for key,value in guide.items() if key!='after'})
            continue
        count = source['frames']
        keep = group['keep']
        if not 0<keep<count or keep+sum(s['frames'] for s in group['cuts'])!=count:
            raise ValueError(f"La durée de l’appel change dans {source['id']}")
        shared = {key:value for key,value in source.items() if key not in ('speech','v7Frame')}
        shots.append({**shared,'v8Frame':origin,'frames':keep,'dialogueSource':source['id']})
        offset = keep
        for insert in group['cuts']:
            tail = insert.get('resumeSource')
            if tail and offset+insert['frames']!=count:
                raise ValueError('Retour hors de la fin de la prise')
            plan = {key:value for key,value in insert.items() if key!='resumeSource'}
            place = ({**shared,'coverage':{'kind':'callReturn','sourceFrames':count,
                                           'phase':[offset/(count-1),1]}} if tail
                     else {'place':'preparation','actors':[],'revision':7})
            shots.append({**place,**plan,'startFrame':origin+offset,'dialogueSource':source['id']})
            offset+=insert['frames']
    offset=0
    for shot in shots:
        shot['startFrame']=offset
        offset+=shot['frames']
    if offset!=old['frames']+guide['frames'] or len({s['id'] for s in shots})!=len(shots):
        raise ValueError('Durée ou identifiants de montage incorrects')
    return shots


def guide_audio(shots, work):
    audio=importlib.import_module('compose-hisoka-chrollo-357-audio')
    lip_sync=importlib.import_module('refine-hisoka-357-lips')
    audio.WORK=work
    audio.EXPANDED=True
    guide=next(shot for shot in shots if shot.get('address'))
    _,cues,_=audio.timeline([guide])
    step=audio.RATE//audio.FPS
    count=guide['frames']*step
    ambience=audio.bed(audio.SCORE/'princes-burial-chamber.mp3',count,'highpass=f=52,lowpass=f=4900')*.12
    spoken=audio.voices(cues,ambience)
    style=audio.NEW['guide']
    engine=audio.pilot.load_kokoro()
    voice=audio.pilot.speaker_profiles(engine,{'guide':style})['guide']
    for cue in spoken:
        raw, rate, phones=engine.create_timed(audio.dub.pronunciation(cue),voice,
            speed=style['speed'],lang='en-us',sentence_pause=.09,clause_pause=.07)
        if rate!=audio.dub.VOICE_RATE or not phones:
            raise ValueError(f'Phonèmes manquants pour {cue["id"]}')
        cue['mouthMotion']=lip_sync.mouths(cue,phones,len(raw)/rate)
        cue.pop('raw',None)
    # Keep every existing voice at its original sample offset relative to its picture.
    decoded=audio.pilot.ffmpeg('-v','error','-i',SOURCE,'-map','0:a:0','-ar',audio.RATE,
                               '-ac',2,'-f','f32le','-').stdout
    length=(sum(s['frames'] for s in shots)-guide['frames'])*step
    bed=np.frombuffer(decoded,dtype='<f4').reshape(-1,2)[:length]
    if len(bed)<length:
        bed=np.pad(bed,((0,length-len(bed)),(0,0)))
    seam=guide['startFrame']*step
    edge=round(.085*audio.RATE)
    ramp=np.linspace(0,1,edge,dtype=np.float32)[:,None]
    ambience[:edge]*=ramp
    ambience[-edge:]*=ramp[::-1]
    audio.write_mix(np.concatenate([bed[:seam],ambience,bed[seam:]]),work/'mix.m4a')
    previous=edit.read(V8/'.controle/dialogue-lips.json')
    shifts={shot['id']:shot['startFrame']-shot['v8Frame'] for shot in shots if 'v8Frame' in shot}
    old_lines=edit.edits.reusable_cues(previous,shifts)
    new_lines=edit.edits.reusable_cues(spoken,{guide['id']:guide['startFrame']})
    plan=sorted(old_lines+new_lines,key=lambda cue:cue['voiceStart'])
    edit.write(work/'dialogue-lips.json',plan)
    edit.captions(shots,plan,work,audio)


def verify_guide_subtitles(path, address, work):
    for i, lang in enumerate(('fr','en')):
        captions=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(path),
            '-map',f'0:s:{i}','-f','srt','pipe:1']).decode().replace('\r\n','\n')
        expected=(work/f'captions-{lang}.srt').read_text()
        if captions.strip()!=expected.strip() or address not in captions:
            raise ValueError(f'Sous-titres {lang} différents du montage du guide')


def assemble(shots, work, output):
    tools = importlib.import_module('assemble-hisoka-chrollo-357')
    tools.OUT, tools.WORK = output,work
    final = output/'Hisoka-Chrollo-Chapitre-357-V9-EN.mp4'
    candidate = work/final.name
    try:
        edit.mux(shots,work,candidate,source=SOURCE,reference='v8Frame',edition='V9')
        verify_guide_subtitles(candidate,next(s['address'] for s in shots if s.get('address')),work)
        tools.verify(candidate,shots)
        tools.panels(shots,candidate)
        candidate.replace(final)
    finally:
        candidate.unlink(missing_ok=True)
    for shot in shots:
        if 'v8Frame' not in shot:
            (work/f"{shot['id']}.h264").unlink(missing_ok=True)
    for panel in work.glob('mid-357.*.jpg'):
        panel.unlink()
    print(f'{final} · {len(shots)} plans · {tools.video_frames(final)} images',flush=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('action',choices=['prepare','assemble'])
    parser.add_argument('--output',type=Path,default=edit.MASTERS/'reprise-357-v9')
    args=parser.parse_args()
    output=args.output.resolve()
    work=output/'.controle'
    work.mkdir(parents=True,exist_ok=True)
    shots=timeline()
    plan=work/'timeline-v9.json'
    if args.action=='prepare':
        edit.write(plan,shots)
        guide_audio(shots,work)
    else:
        if edit.read(plan)!=shots:
            raise ValueError('Préparer la timeline avant l’assemblage')
        assemble(shots,work,output)


if __name__=='__main__':
    main()
