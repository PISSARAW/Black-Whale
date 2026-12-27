from pathlib import Path
import numpy as np,json,subprocess as sp
from scipy.signal import correlate
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v525'
for idx,start in [(513,983),(514,216)]:
 audio=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(start),'-i',root/'Lukso-Cinema-V5.25-EN.mp4','-t','427' if idx==514 else '100','-ar','48000','-ac','2','-f','f32le','-']),'<f4').reshape(-1,2).mean(axis=1)
 for t,k in json.loads((d/f'patches{idx}.json').read_text()):
  y=np.load(d/('patch-'+k+'.npy')).mean(axis=1)[3200:-3200]
  z=audio[t+800:t+5600+len(y)]
  c=correlate(z,y,'valid');i=c.argmax()
  score=c[i]/np.linalg.norm(y)/np.linalg.norm(z[i:i+len(y)])
  print(k,start+t/48000,round(len(y)/48000,2),i-2400,round(float(score),4))
