from pathlib import Path
import numpy as np,subprocess as sp,json
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
z=o/'.v527';f=o/'Lukso-Cinema-V5.27-EN.mp4'
def dec(*args):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-vf','scale=128:72:flags=area','-fps_mode','passthrough','-enc_time_base:v','1:48000','-pix_fmt','gray','-f','rawvideo','-']),np.uint8).reshape(-1,128*72)
def digest(f):
 return sp.check_output(['ffmpeg','-v','error','-i',f,'-map','0:a','-c','copy','-f','hash','-'])
assert digest(f)==digest(o/'Lukso-Cinema-V5.26-EN.mp4')
n=0
for folder in [z,z/'console',z/'marche',z/'foret']:
 for r in json.load(open(folder/'scenes.json')):
  a=dec('-i',folder/(r['ref']+'.h264'))
  b=dec('-ss',str(r['at']/48),'-i',f,'-frames:v',str(r['n']))
  delta=np.abs(a.astype('i2')-b).mean(axis=1)
  print(r['ref'],len(a),round(delta.mean(),2),round(delta.max(),2),flush=True)
  assert len(a)==len(b)==r['n'] and delta.max()<6
  n+=len(a)
print('total',n)
