"""One fixed synthetic reference per recurring role, including across languages."""
from pathlib import Path
import numpy as np, subprocess as sp, json, os, sys, shutil
import mlx.core as mx
from mlx_audio.tts.utils import load_model
root=Path(os.environ.get('FILM_DIR','/tmp/v33'))
src=Path(os.environ.get('PREVIOUS_DUB','/tmp/lukso-en'))
lines=json.loads((src/'lines.json').read_text())
refs=dict(K='Kurapika',P='P05.04_0',D='P14.02_0',S='P11.02_0',W='P52.02_0',M='P15.04_0',F='P16.06_0',L='P40.04_0',T='P33.06_0',E='P18.01_0')
for a in lines:
 if a['id']=='P09.03_2':a['text']="I'm Kurapika."
 if a['id']=='P09.03_0':a['text']="This is Pairo."
 if a['role'] not in refs or a['id']==refs[a['role']]:
  shutil.copyfile(src/(a['id']+'.npy'),root/(a['id']+'.npy'))
(root/'lines.json').write_text(json.dumps(lines))
m=load_model(os.getenv('QWEN_BASE','/tmp/v33/base'))
for role,key in refs.items():
 if role=='K':
  x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss','2.96','-i','output/Kurapika-EN-avant-apres.wav','-ac','1','-ar','24000','-f','f32le','-']),'<f4')
  ref='Pakunoda kept her word. Remember the exchange.'
 else:
  x=np.load(src/(key+'.npy'))
  ref=next(a['text'] for a in lines if a['id']==key)
 for lang in ['english','french']:
  items=[a for a in lines if a['role']==role and a['lang']==lang and not (root/(a['id']+'.npy')).exists()]
  items.sort(key=lambda a:(a['key']!='P09.03',len(a['text'])))
  for i in range(0,len(items),8):
   group=items[i:i+8]
   mx.random.seed(int(os.getenv('SEED',3721))+ord(role))
   texts=[a['text'].replace('Koorahpeeka','Kurapika').replace('Pyro','Pairo') for a in group]
   for out in m.batch_generate(texts=texts,ref_audio=mx.array(x.astype('f')),ref_text=ref,lang_code=lang,temperature=.45,max_tokens=140):
    a=group[out.sequence_idx]
    y=np.asarray(out.audio,dtype='f').flatten()
    assert np.isfinite(y).all() and abs(y).max()>.001
    np.save(root/(a['id']+'.npy'),y)
    print(a['id'],role,round(len(y)/24000,2),flush=True)
   mx.clear_cache()
