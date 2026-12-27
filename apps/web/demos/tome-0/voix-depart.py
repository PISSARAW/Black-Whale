import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v511';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
ref=['P55.08-A_0','P55.06_0','P50.03_0','P35.05_0','listen_0','P05.04_0']
jobs=[a for a in lines[-10:] if a['role']=='P']
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
def load(k):return np.load(src/(k+'.npy')).astype('f')
def emb(x):
 a=np.array(m.extract_speaker_embedding(mx.array(x))).flatten().astype(float)
 return a/np.linalg.norm(a)
mean=np.mean([emb(load(k)) for k in ref],axis=0);mean/=np.linalg.norm(mean)
rows=[]
for j in jobs:
 x=load(j['id']);print(j['id'],'before',pitch(x),round(emb(x)@mean,3),flush=True)
for i,key in enumerate(ref[:3]):
 mx.random.seed(571+i)
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in jobs],ref_audio=mx.array(load(key)),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=108):
  a=jobs[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten()
  f=pitch(y);score=emb(y)@mean
  name=a['id']+'-take'+str(i);np.save(d/name,y)
  rows.append((a['id'],name,f,round(score,4),len(y)/24000))
  print(rows[-1],flush=True)
 mx.clear_cache()
(d/'takes.json').write_text(json.dumps(rows))
for a in jobs:
 take=max((r for r in rows if r[0]==a['id']),key=lambda r:r[3]-.0016*abs(r[2]-209))
 print('select',take,flush=True)
 np.save(d/a['id'],np.load(d/(take[1]+'.npy')))
