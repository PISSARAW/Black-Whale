from pathlib import Path
import os
import numpy as np
from mlx_audio.tts.utils import load_model
import mlx.core as mx
w=Path(os.environ['FILM_DIR'])
m=load_model(str(w.parent/'.v33/base'))
mx.random.seed(3797)
res=next(iter(m.batch_generate(texts=["You gonna drag that dead weight around forever?"],ref_audio=mx.array(np.load(w/'P40.04_0.npy').astype('f')),ref_text="Leave us your bags and we're even.",lang_code='english',temperature=.45,max_tokens=140)))
a=np.asarray(res.audio,dtype='f').flatten()
print(len(a)/24000)
np.save(w/'P42.06_0.npy',a)
