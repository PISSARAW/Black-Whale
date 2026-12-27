import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v513';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
jobs=[]
for role,key,words in [
 ('F','P16.06_0',["All right. You've reached a fork in the road. Which way do you go?","And if you can't read the sign?","Try that again. This time, without the book."]),
 ('M','P16.07-A_0',["How would you ask for this?","You forgot something.","There you are."]),
 ('K','P15.03_0',["That depends. Where am I going?","I'd ask somebody.","A cup of water.","Please.","Excuse me. Could you tell me the way to the nearest doctor?","Could you say that again? A little slower, please.","Excuse me, sir."]),
 ('P','P55.06_0',["What if they answer too fast?","You'll be fine."])]: 
 for i,w in enumerate(words):jobs.append(dict(id='exam'+role+str(i),role=role,text=w,lang='english',ref=key))
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
mx.random.seed(573)
for key in dict.fromkeys(j['ref'] for j in jobs):
 group=[j for j in jobs if j['ref']==key]
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in group],ref_audio=mx.array(np.load(src/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=108):
  a=group[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/a['id'],y);print(a['id'],pitch(y),len(y)/24000,flush=True)
 mx.clear_cache()
