"""Recover the original phoneme timings for the fixed 357 dub without remaking its mix."""
import importlib
import json
from pathlib import Path

import numpy as np


audio = importlib.import_module('compose-hisoka-chrollo-357-audio')
FPS = 24
STEPS = 8
CLOSED = set('pbm')
ROUNDED = set('ouɔʊw')
SPREAD = set('iɪejɛ')
OPEN = set('aɑæʌɐɒ')
FILTER = np.array([1.,2.,3.,5.,5.,5.,3.,2.,1.])/27


def mouth_shape(phoneme):
    if phoneme in CLOSED:
        return (0.,0.,1.)
    if phoneme in ROUNDED:
        return (.59,-.76,0.)
    if phoneme in SPREAD:
        return (.51,.66,0.)
    if phoneme in OPEN:
        return (1.,.15,0.)
    return (.30,.06,0.)


def mouths(cue, timing, raw_seconds):
    original = cue['mouthMotion']
    first = original['firstFrame']
    levels = np.array(original['levels'],dtype=np.float64)
    span = cue['voiceEnd']-cue['voiceStart']
    subframe = first*STEPS+np.arange(len(levels)*STEPS)
    clock = (subframe/(STEPS*FPS)-cue['voiceStart'])*(raw_seconds/span)+.012
    shapes = np.zeros((len(clock),3))
    for phone in timing:
        shapes[(clock>=phone.start)&(clock<phone.end)] = mouth_shape(phone.phoneme)
    jaw,width,press = (np.convolve(item,FILTER,mode='same')[STEPS//2::STEPS] for item in shapes.T)
    strength = np.sqrt(np.clip(levels,0,1))
    jaw = (.22+.78*jaw)*strength*(1-.98*press)
    return {'firstFrame':first,'levels':original['levels'],
            'shapes':np.round(np.column_stack((jaw,width*strength,press)),4).tolist()}


def visible_cues(plan, shots):
    roles = {s['id']:{a['role'] for a in s.get('actors',[])} for s in shots}
    for cue in plan:
        identity = cue['id'].rsplit('-',1)[0]
        role = 'reporter' if cue['speaker']=='commentator' else cue['speaker']
        if cue.get('mouthMotion') and role in roles[identity]:
            yield cue


def main():
    plan = json.loads((audio.WORK/'dialogue.json').read_text())
    shots = json.loads(audio.PICTURE.read_text())
    speakers = {**json.loads(audio.DUB.read_text())['speakers'],**audio.NEW}
    engine = audio.pilot.load_kokoro()
    styles = audio.pilot.speaker_profiles(engine,speakers)
    cues = list(visible_cues(plan,shots))
    for cue in cues:
        role = cue['speaker']
        raw, rate, timing = engine.create_timed(audio.dub.pronunciation(cue),styles[role],
            speed=speakers[role]['speed'],lang='en-us',sentence_pause=.09,clause_pause=.07)
        if rate!=audio.dub.VOICE_RATE or not timing:
            raise ValueError(f'Timing phonétique indisponible pour {cue["id"]}')
        cue['mouthMotion'] = mouths(cue,timing,len(raw)/rate)
        cue['mouthPhonemes'] = len(timing)
        print(f'{cue["id"]} · {len(timing)} phonèmes',flush=True)
    result = audio.WORK/'dialogue-lips.json'
    temporary = result.with_suffix('.tmp')
    temporary.write_text(json.dumps(plan,ensure_ascii=False)+'\n')
    temporary.replace(result)
    print(f'{len(cues)} répliques visibles',flush=True)


if __name__ == '__main__':
    main()
