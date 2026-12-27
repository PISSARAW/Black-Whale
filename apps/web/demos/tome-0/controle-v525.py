import numpy as np,subprocess as sp,sys,json
from pathlib import Path
src=Path(sys.argv[1]);d=src.parent/'.v525';prefix=src.stem.split('-')[-2]
def pipe(*args):return sp.Popen(['ffmpeg','-v','error','-xerror','-i',src,*args,'-f','rawvideo','-'],stdout=sp.PIPE)
pts=sorted(int(v) for v in sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',src]).split())
with pipe('-map','0:v','-an','-vf','scale=256:144:flags=area','-fps_mode','passthrough','-enc_time_base:v','1:48000','-pix_fmt','gray') as f:
 prev=np.zeros((2,144,256),'i2');metrics=[]
 while True:
  buf=f.stdout.read(256*144*60)
  if not buf:break
  q=np.concatenate([prev,np.frombuffer(buf,np.uint8).reshape(-1,144,256)])
  dif=np.abs(np.diff(q,axis=0));dm=dif.mean(axis=(1,2))
  metrics.extend(zip(dm[1:],np.abs(q[2:]-q[:-2]).mean(axis=(1,2)),q[2:].mean(axis=(1,2)),q[2:].std(axis=(1,2)),(dif[1:]>9).sum(axis=(1,2))))
  prev=q[-2:]
 assert f.wait()==0 and len(metrics)==len(pts)
t=np.array(pts)/48000
m=np.array(metrics);delta=m[:,0]
np.save(d/(prefix+'-frames'),np.column_stack([t,m]))
def spans(mask,length,units):
 a,b=np.nonzero(np.diff(np.r_[False,mask,False]))[0].reshape(-1,2).T
 return [(round(units[i],3),round(units[j-1]-units[i],3)) for i,j in zip(a,b) if units[j-1]-units[i]>length]
print('images',len(t),'holds',spans(m[:,4]<12,1,t)[:45], 'black',spans(m[:,2]<12,.25,t)[:20],flush=True)
print('flashes',t[(m[:,1]<.28*delta)&(delta>3)][:40],flush=True)
idx=np.where((delta>12)&(np.roll(delta,1)>12))[0]
print('double cuts',t[idx][:40],flush=True)
a=[]
with sp.Popen(['ffmpeg','-v','error','-xerror','-i',src,'-map','0:a','-ac','2','-ar','48000','-f','f32le','-'],stdout=sp.PIPE) as f:
 last=np.zeros((1,2))
 while True:
  b=f.stdout.read(48000*8)
  if not b:break
  x=np.frombuffer(b,'<f4').reshape(-1,2);dx=np.diff(x,axis=0,prepend=last);last=x[-1:]
  q=np.pad(x,((0,-len(x)%480),(0,0))).reshape(-1,480,2)
  dx=np.pad(dx,((0,-len(x)%480),(0,0))).reshape(-1,480,2)
  a.extend(zip(np.sqrt((q*q).mean(axis=(1,2))),np.abs(q).max(axis=(1,2)),np.abs(dx).max(axis=(1,2))))
 assert f.wait()==0
a=np.array(a);np.save(d/(prefix+'-audio'),a)
print('audio',len(a),a.max(axis=0),'silences',spans(a[:,0]<.0001,.55,np.arange(len(a))/100)[:35], 'edges',np.argsort(a[:,2])[-10:]/100)
