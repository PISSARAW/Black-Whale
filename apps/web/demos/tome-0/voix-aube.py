import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v515';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
jobs=[]
for role,key,words in [
 ('K','P15.03_0',["I'm not late. You're early.","Hey! How did you get there?","Ready?","Come on, come on!","It's stuck!","There it goes!"]),
 ('P','P55.06_0',["You're late.","I took the path.","Go!","No touching!","Not yet. Look."])]: 
 for i,w in enumerate(words):jobs.append(dict(id='dawn'+role+str(i),role=role,text=w,lang='english',ref=key))
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
mx.random.seed(573)
for key in dict.fromkeys(j['ref'] for j in jobs):
 group=[j for j in jobs if j['ref']==key]
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in group],ref_audio=mx.array(np.load(src/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=108):
  a=group[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/a['id'],y);print(a['id'],pitch(y),len(y)/24000,flush=True)
 mx.clear_cache()
