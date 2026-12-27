from pathlib import Path
import numpy as np,json,mlx.core as mx
from mlx_audio.tts.utils import load_model
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=o/'.v524';d.mkdir(exist_ok=True)
m=load_model(str(o/'.v33/base')); mx.random.seed(524)
jobs={'K':{'examK0':'Ça dépend. Je vais où ?','examK1':'Je demanderais mon chemin.','examK2':"Un verre d’eau.",'examK3':"S’il vous plaît.",'examK4':"Excusez-moi, où est le médecin le plus proche ?",'examK5':"Vous pouvez répéter plus lentement, s’il vous plaît ?",'caveK8':'Je suis le plus grand chasseur du monde !','caveK11':'Le chasseur fit un pas de plus.'},'S':{'P10.04-A_0':'Soudain, le chasseur entendit des pas derrière lui.','caveS9':'Halte ! Qui va là ?','garde':'Qui ose entrer ici ?','petite':'Moi ? Je cherche mon frère !'},'P':{'caveP8':"C’est le vent !"}}
(d/'fr.json').write_text(json.dumps(jobs,ensure_ascii=False))
for role,items in jobs.items():
 key=dict(K='P15.03_0',S='P09.04_0',P='P55.06_0')[role]
 prompt=next(a['text'] for a in json.load(open(o/'.v42/lines.json')) if a['id']==key)
 ids=[k for k in items if not (d/(k+'.npy')).exists()]
 for i in range(0,len(ids),3):
  batch=ids[i:i+3]
  for out in m.batch_generate(texts=[items[k] for k in batch],ref_audio=mx.array(np.load(o/'.v42'/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='french',temperature=.33,max_tokens=92):
   k=batch[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/k,y);print(k,len(y)/24000,flush=True)
  mx.clear_cache()
for role,items in {'S':{'narration':'Derrière lui, des pas !','petite2':"Je suis perdue !",'garde2':'Qui va là ?'},'K':{'medecin':'Pardon, où est le docteur ?','lecture':'Il fit encore un pas.','eau':"De l’eau, s’il vous plaît."}}.items():
 key='P08.05_0' if role=='S' else 'P15.03_0'
 prompt=next(a['text'] for a in json.load(open(o/'.v42/lines.json')) if a['id']==key)
 for out in m.batch_generate(texts=list(items.values()),ref_audio=mx.array(np.load(o/'.v42'/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='french',temperature=.27,max_tokens=74):
  k=list(items)[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/k,y);print(k,len(y)/24000,flush=True)
mx.random.seed(524)
for role,items in {'S':{'n1':'La nuit tomba. Le chasseur s’arrêta.','n2':'Le chasseur entend des pas.','n3':'Le chasseur se retourne.','n4':'La nuit tomba. Derrière lui, des pas !'},'K':{'k1':'Excusez-moi, je cherche un médecin.','k2':'Où est le docteur, s’il vous plaît ?','k3':'Pardon, où est le médecin ?','r1':'Il fait encore un pas.','r2':'Dino fait un pas de plus.','r3':'Il fit encore un pas.'}}.items():
 key='P09.04_0' if role=='S' else 'P15.03_0'
 prompt=next(a['text'] for a in json.load(open(o/'.v42/lines.json')) if a['id']==key)
 for out in m.batch_generate(texts=list(items.values()),ref_audio=mx.array(np.load(o/'.v42'/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='french',temperature=.42,max_tokens=74):
  k=list(items)[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/k,y);print(k,len(y)/24000,flush=True)
