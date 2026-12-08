"""Create the chapter 357 mix from the authored picture cut and the film's voice profiles."""
from pathlib import Path
import importlib
import json
import os
import subprocess
import wave

import numpy as np

dub = importlib.import_module('compose-hisoka-chrollo-full-dub')
pilot = dub.pilot
RATE = dub.RATE
FPS = 24
ROOT = Path(__file__).resolve().parents[3]
MASTER = ROOT / 'output/hisoka-chrollo-master-120'
OUT = (ROOT/Path(os.environ.get('HISOKA_357_OUTPUT', MASTER/'reprise-357'))).resolve()
WORK = OUT/'.controle'
EDITION = OUT.name.rsplit('-', 1)[-1]
EXPANDED = EDITION in ('v6', 'v7')
PICTURE = ROOT / 'apps/web/demos/hisoka-chrollo-master/chapter357' / (
    f'shots-{EDITION}.json' if EXPANDED else 'shots.json')
NEN_TIMING = json.loads(PICTURE.with_name('powerTiming.json').read_text())
DUB = ROOT / 'output/hisoka-chrollo-doublage-integral/Hisoka-Chrollo-351-356-Kokoro-EN.json'
SCORE = ROOT / 'apps/web/static/audio/clash'
NEW = {
    'machi': {'blend': {'af_bella': .66, 'af_nicole': .34}, 'speed': .96, 'pan': .18, 'room': .06},
    'shalnark': {'blend': {'am_adam': .45, 'am_michael': .55}, 'speed': 1.02, 'pan': .05, 'room': .04},
    'kortopi': {'blend': {'am_puck': .7, 'am_michael': .3}, 'speed': .92, 'pan': -.14, 'room': .08},
    'guide': {'blend': {'am_adam': .24, 'am_michael': .76}, 'speed': 1.04, 'pan': .03, 'room': .08},
}


def timeline(shots):
    frame = 0
    cues, scenes = [], []
    for shot in shots:
        scenes.append((frame / FPS, shot))
        for i, cue in enumerate(shot.get('speech', []), 1):
            assert 0 <= cue['start'] < cue['end'] <= shot['frames'] / FPS
            cues.append({**cue, 'id': f"{shot['id']}-{i}", 'start': frame / FPS + cue['start'],
                         'end': frame / FPS + cue['end'], 'room': dub.ROOM.get(cue['delivery']),
                         'fixed': True})
        frame += shot['frames']
    return frame, cues, scenes


def bed(path, length, band):
    data = pilot.ffmpeg('-v', 'error', '-stream_loop', '-1', '-i', path, '-map', '0:a:0',
                        '-af', band, '-t', f'{length / RATE:.9f}', '-ar', RATE, '-ac', 2,
                        '-f', 'f32le', '-').stdout
    samples = np.frombuffer(data, dtype='<f4').reshape(-1, 2)[:length]
    return np.pad(samples, ((0, length-len(samples)), (0, 0)))


def score(length, scenes):
    low = bed(SCORE/'princes-burial-chamber.mp3', length, 'highpass=f=52,lowpass=f=4900')
    arena = bed(SCORE/'heavens-arena.mp3', length, 'highpass=f=55,lowpass=f=5100')
    clock = np.arange(length, dtype=np.float32) / RATE
    change = lambda i, span: np.clip((clock - scenes[i][0]) / span, 0, 1)
    street = next((i for i, (_, shot) in enumerate(scenes) if shot.get('beat') == 'chrolloStreet'), 15)
    shape = (1 - change(5 if EXPANDED else 2, 1.9)) + .74 * change(street, 1.8)
    mix = .21 * arena * shape[:, None] + .17 * low * (1 - .59 * shape)[:, None]
    hum = .0021 * (np.sin(clock*60*np.pi*2) + .30*np.sin(clock*120*np.pi*2))
    mix += hum[:, None] * ((1-shape)*.95)[:, None]
    return mix


def make_sound(duration, signature):
    kind, power, seed = signature
    count = round(duration*RATE)
    t = np.arange(count, dtype=np.float32)/RATE
    noise = np.random.default_rng(seed).standard_normal(count).astype(np.float32)
    smooth = np.convolve(noise, np.ones(9, dtype=np.float32)/9, 'same')
    attacks = {
        'step': (73, 16, .67), 'drop': (218, 14, .54), 'heart': (52, 17, .10),
        'breath': (421, 1.7, .92), 'rubber': (182, 2.6, .16), 'cloth': (172, 3.8, .92),
        'door': (90, 4.3, .29), 'swing': (318, 3.6, .49), 'thread': (489, 12, .40),
        'connect': (639, 8, .08), 'switch': (164, 31, .58), 'texture': (521, 4.1, .28),
        'blast': (41, 5, .54), 'impact': (98, 18, .54), 'sirens': (617, .48, .06),
        'wheels': (191, 1.6, .91), 'nen': (47, 1.9, .12), 'vibrate': (158, 9.4, .17),
        'launch': (260, 4.2, .69), 'wings': (370, 2.4, .94), 'crowd': (132, 1.3, .93),
    }
    frequency, decay, friction = attacks[kind]
    tone = np.sin(2*np.pi*(frequency*t + (frequency*.49/2)*t*t))
    signal = (friction * smooth + (1-friction)*tone)*np.exp(-decay*t)
    fade = np.minimum(1,t/(.07 if kind=='breath' else .012))*np.minimum(1,(duration-t)/.12)
    return (signal*fade*power).astype(np.float32)


def add_fx(mix, scene, seed):
    offset, shot = scene
    effect = set(shot.get('fx', []))
    length = shot['frames'] / FPS
    events = []
    if 'steps' in effect:
        events.extend(('step', length * p, .39, .067) for p in (.43, .56, .69, .82))
    if 'heart' in effect:
        events.extend(('heart', frame/FPS, .19, .104) for frame in NEN_TIMING['pumpAudioAtFrames'])
    if 'texture' in effect:
        events.extend(('texture', length*NEN_TIMING[part][0], duration, power) for part, duration, power in
                      [('textureFoot', .68, .027), ('textureHand', .83, .023), ('textureFace', .82, .028)])
    if EXPANDED:
        events.extend(v6_events(shot, length))
    for flag, cue in {
        'breath': ('breath', NEN_TIMING['firstBreath'], 1.25, .145),
        'prepare': ('rubber', .51, .50, .029), 'seal': ('rubber', NEN_TIMING['seal'][0], .56, .041),
        'gum': ('rubber', NEN_TIMING['form'][0], 1.22, .058),
        'step': ('step', .39, .34, .085),
        'bind': ('rubber', .21, 1.12, .058), 'cloth': ('cloth', .35, .91, .051),
        'door': ('door', .13, .70, .091), 'drop': ('drop', .78, .66, .19),
        'swing': ('swing', .28, 1.20, .067), 'thread': ('thread', .54, .45, .035),
        'call': ('connect', .035, .23, .036), 'blackout': ('switch', .62, .20, .038),
    }.items():
        if flag in effect:
            kind, progress, duration, power = cue
            events.append((kind, length*progress, duration, power))
    for i, (kind, start, duration, power) in enumerate(events):
        data = make_sound(duration,(kind,power,seed*31+i))
        index = round((offset+start)*RATE)
        count = min(len(data),len(mix)-index)
        mix[index:index+count] += data[:count,None] * np.array([.86,1.0],dtype=np.float32)


def v6_events(shot, length):
    flags = set(shot.get('fx', []))
    event = {
        'sirens': ('sirens', .24, 2.5, .037), 'wheels': ('wheels', .05, 2.7, .12),
        'nen': ('nen', .42, 1.1, .086), 'breathBridge': ('breath', .87, .75, .115),
        'crowd': ('crowd', .06, 2.1, .17), 'textureOne': ('texture', .55, 1, .032),
        'vibrate': ('vibrate', .26, .49, .12), 'charge': ('rubber', .26, 1, .126),
        'launch': ('launch', .18, .78, .21), 'impact': ('impact', .43, .5, .36),
        'wings': ('wings', .46, .8, .18),
    }
    for flag, (kind, start, span, power) in event.items():
        if flag in flags:
            yield kind, length*start, span, power
    if 'blast' in flags:
        yield 'blast', length*(.72 if shot.get('beat')=='memoryBlast' else .26), 1.2, .33


def voices(cues, mix):
    speakers = {**json.loads(DUB.read_text())['speakers'], **NEW}
    cache = WORK/'takes'
    cache.mkdir(exist_ok=True)
    plan = dub.plan_takes(cues,speakers,cache)
    speech = np.zeros_like(mix)
    gain = np.ones(len(mix),dtype=np.float32)
    for cue in plan:
        take = dub.process_audio(cue)
        start = round(cue['voiceStart']*RATE)
        end = start+len(take)
        assert end <= round(cue['slotEnd']*RATE)+180, cue['id']
        speaker = speakers[cue['speaker']]
        room = speaker['room'] if cue['room'] is None else cue['room']
        pilot.add_voice(speech, take,(start,speaker['pan'],room))
        pilot.duck(gain,start,end)
        cue['voiceEnd'] = end/RATE
        if cue['delivery'] != 'thought':
            cue['mouthMotion'] = mouth_motion(take,start)
        print(f"Kokoro · {cue['id']} · {len(take)/RATE:.2f} s",flush=True)
    mix *= (.67 + .33*gain)[:,None]
    mix += speech
    return plan


def mouth_motion(take, start):
    samples = RATE//FPS
    first, delay = divmod(start,samples)
    tail = -(delay+len(take)) % samples
    windows = np.pad(take,(delay,tail)).reshape(-1,samples)
    rms = np.sqrt(np.mean(windows**2,axis=1))
    levels = np.clip((rms-.006)/.18,0,1)
    return {'firstFrame': first, 'levels': np.round(levels,3).tolist()}


def stamp(seconds):
    millis = round(seconds*1000)
    return f'{millis//3600000:02}:{millis//60000%60:02}:{millis//1000%60:02},{millis%1000:03}'


def write_captions(plan):
    for lang,column in (('fr','fr'),('en','text')):
        cues = []
        for i,cue in enumerate(plan,1):
            start = stamp(cue['voiceStart'])
            end = stamp(max(cue['voiceEnd'],min(cue['slotEnd'],cue['voiceStart']+1.85)))
            cues.append(f"{i}\n{start} --> {end}\n{cue[column]}")
        (WORK/f'captions-{lang}.srt').write_text('\n\n'.join(cues)+'\n')


def archival_sound(mix, scenes, blast_only=False):
    captions = []
    for offset, shot in scenes:
        plate = shot.get('plate', {})
        blast = plate.get('sound') == 'blast'
        if not plate.get('originalAudio') or (blast_only and not blast):
            continue
        chapter = plate['chapter']
        source = MASTER/f'reprise-{chapter}'/f'Hisoka-Chrollo-Chapitre-{chapter}-Remonte-EN.mp4'
        samples = pilot.ffmpeg('-v','error','-ss',plate['inFrame']/FPS,'-i',source,
                               '-t',shot['frames']/FPS,'-ar',RATE,'-ac',2,'-f','f32le','-').stdout
        archive = np.frombuffer(samples,dtype='<f4').reshape(-1,2).copy()
        weight = np.ones((len(archive),1),dtype=np.float32)
        edge = round(RATE*(.095 if blast else .047))
        fade = np.linspace(0,1,edge,dtype=np.float32)[:,None]
        weight[:edge] = fade
        weight[-edge:] = fade[::-1]
        first = round(offset*RATE)
        region = mix[first:first+len(archive)]
        region *= 1-(.96 if blast else .64)*weight
        region += (.88 if blast else .76)*weight*archive
        cue = shot.get('archiveCue')
        if cue:
            captions.append({**cue,'voiceStart':offset+cue['start'],'voiceEnd':offset+cue['end'],
                             'slotEnd':offset+cue['end']})
    return captions


def patch_archival_sound(frames, scenes):
    source = WORK/'mix.m4a'
    data = pilot.ffmpeg('-v','error','-i',source,'-ac',2,'-f','f32le','-').stdout
    expected = frames*RATE//FPS
    mixed = np.frombuffer(data,dtype='<f4').reshape(-1,2)[:expected].copy()
    if len(mixed)!=expected:
        raise ValueError(f'La piste contient {len(mixed)} échantillons, attendu {expected}')
    archival_sound(mixed,scenes,blast_only=True)
    write_mix(mixed,WORK/'mix-corrected.m4a')


def main():
    WORK.mkdir(exist_ok=True,parents=True)
    shots = json.loads(PICTURE.read_text())
    frames,cues,scenes = timeline(shots)
    if os.environ.get('HISOKA_357_PATCH_SOUND') == '1':
        patch_archival_sound(frames,scenes)
        return
    reuse = importlib.import_module('hisoka-357-prior-mix')
    reused, known, source = reuse.reuse((MASTER,PICTURE),shots,pilot.ffmpeg) if EDITION=='v7' else ([],[],b'')
    inherited = {cue['id'] for cue in known}
    mix = score(frames*RATE//FPS,scenes)
    for index,scene in enumerate(scenes):
        add_fx(mix,scene,index)
    fresh = voices([cue for cue in cues if cue['id'] not in inherited],mix)
    plan = sorted([*known,*fresh],key=lambda cue:cue['voiceStart'])
    if reused:
        reuse.carry(mix,source,(RATE,reused))
    captions = sorted([*plan,*archival_sound(mix,scenes)],key=lambda cue:cue['voiceStart'])
    fade_count = round(.82*RATE)
    mix[-fade_count:] *= np.linspace(1,0,fade_count,dtype=np.float32)[:,None]
    mix *= min(1.,.94/float(np.max(np.abs(mix))))
    write_mix(mix)
    write_captions(captions)
    (WORK/'dialogue.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n')


def write_mix(mix,path=None):
    pcm = np.rint(np.clip(mix,-1,1) * 32767).astype('<i2').tobytes()
    if EXPANDED:
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','s16le','-ar',str(RATE),'-ac','2',
                        '-i','pipe:0','-c:a','aac','-b:a','224k',str(path or WORK/'mix.m4a')],
                       input=pcm,check=True)
        return
    with wave.open(str(WORK/'mix.wav'),'wb') as target:
        target.setparams((2,2,RATE,0,'NONE',''))
        target.writeframes(pcm)


if __name__ == '__main__':
    main()
