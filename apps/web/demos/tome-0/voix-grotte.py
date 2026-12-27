import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v514';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
jobs=[]
for role,key,words in [
 ('S','P09.04_0',["Water. Thank you.","Easy. It's just my leg.","I want to be a Hunter. A real one.","Try the first line.","You're getting faster.","Oh! I thought it was better.","And do you know what he found?","Tomorrow.","All right. From the top.","Who goes there?","You two are getting good at this.","Just one more."]),
 ('K','P15.03_0',["Over here!","Are you hurt?","Are you hungry?","We'll be back. I promise.","Is this really for us?","What's that word?","Wait! What happened next?","How do you do all those voices?","I'm the greatest hunter in the world!","Sheila! We figured it out!","Sheila?","The hunter took one more step."]),
 ('P','P55.06_0',["Wait. Listen.","Her leg. Look.","Here. Slowly.","I'll hold it.","Nobody saw us.","Start here.","Don't put your weight on it.","I can hear them too.","It's the wind!","There's a letter.","We were right here."])]: 
 for i,w in enumerate(words):jobs.append(dict(id='cave'+role+str(i),role=role,text=w,lang='english',ref=key))
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
mx.random.seed(573)
for key in dict.fromkeys(j['ref'] for j in jobs):
 group=[j for j in jobs if j['ref']==key]
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in group],ref_audio=mx.array(np.load(src/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=108):
  a=group[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/a['id'],y);print(a['id'],pitch(y),len(y)/24000,flush=True)
 mx.clear_cache()
