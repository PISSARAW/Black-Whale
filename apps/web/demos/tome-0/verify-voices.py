from pathlib import Path
import numpy as np, json, mlx_whisper as mw, sys, os, time
from scipy.signal import resample_poly
root=Path(os.environ['FILM_DIR'])
model=next((Path.home()/'.cache/huggingface/hub/models--mlx-community--whisper-small-mlx/snapshots').iterdir())
jobs=[j for j in json.load(open(root/'lines.json')) if not sys.argv[1:] or j['id'] in sys.argv]
while jobs:
 a=next((j for j in jobs if (root/(j['id']+'.npy')).is_file() and time.time()-(root/(j['id']+'.npy')).stat().st_mtime>1),None)
 if not a:time.sleep(2);continue
 jobs.remove(a)
 y=resample_poly(np.load(root/(a['id']+'.npy')),2,3).astype('f')
 result=mw.transcribe(np.pad(y,(3200,4800)),path_or_hf_repo=str(model),language=a['lang'][:2],condition_on_previous_text=False,temperature=0,initial_prompt='Kurapika, Pairo, Sheila, Nancha, Lukso.')
 print(a['id'],a['text'],'|',result['text'][:110],flush=True)
