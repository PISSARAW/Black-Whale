import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v512';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
jobs=[]
for role,key,words in [
 ('P','P55.06_0',["I'm fine. I just fell.","I'm sorry. My eyesight isn't very good.","It's okay.","We're sorry. Please forgive us."]),
 ('K','P37.05_0',["Pairo, don't.","You...","We're sorry."]),
 ('L','P40.04_0',["Hey! Watch where you're going!","This your friend? Look what he did to my clothes!","Sorry won't clean my clothes.","How much have you got?","Guys. Look at this.","Ha, ha, ha!","What am I supposed to do with this?"]),
 ('T','P39.02_0',["You sure you wanna finish that sentence?","Ha! They're all one-Jenny coins!"]),
 ('R','P18.01_0',["Heh heh heh."]),('C','P37.03_0',["That's enough! They're just kids!"])]:
 for i,w in enumerate(words):jobs.append(dict(id='shop'+role+str(i),role=role,text=w,lang='english',ref=key))
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
mx.random.seed(573)
for key in dict.fromkeys(j['ref'] for j in jobs):
 group=[j for j in jobs if j['ref']==key]
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in group],ref_audio=mx.array(np.load(src/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=108):
  a=group[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/a['id'],y);print(a['id'],pitch(y),len(y)/24000,flush=True)
 mx.clear_cache()
