from pathlib import Path
import numpy as np,json,sys,subprocess as sp
from scipy.signal import correlate,resample_poly
src=Path(sys.argv[1]);o=src.parent;d=o/'.v525'
audio=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','12000','-f','f32le','-']),'<f4')
rows=[]
for i in range(511,522):
 p=o/('.v'+str(i));y=np.load(p/'voice.npy',mmap_mode='r')
 m=np.max(np.abs(y.reshape(-1,240)),axis=1)>.006
 from scipy.ndimage import binary_closing
 starts,ends=np.nonzero(np.diff(np.r_[False,binary_closing(m,structure=np.ones(33)),False]))[0].reshape(-1,2).T
 for a,b in zip(starts*.01,ends*.01):
  if b-a<.16:continue
  base={511:137058/48-7.5,512:1878.25,513:979,514:216,515:0,516:1375.25-2*(a>=56),517:1728.25,518:2048.25,519:115918/48,520:120958/48+48*(a>=77),521:769.5 if a<49 else 888.25-49-2 if a<113 else 2349.5-113-6 if a<162 else 2592.458333-162-7.5}[i]
  if i==521:base-=2*(a>=33)+2*(a>=81 and a<113)+1.5*(149<=a<162) if a<113 else 1.5*(149<=a<162)
  if 'V5.25' in src.name:
   base={511:137058/48,512:1884.25,513:983,514:216,515:0,516:1379.25,517:1734.25,518:2054.25,519:116278/48,520:121318/48+48*(a>=77),521:769.5 if a<49 else 888.25-49 if a<113 else 2349.5-113 if a<162 else 2592.458333-162}[i]
  t=base+a;yy=resample_poly(y[round(a*24000):round(b*24000)],1,2)
  start=round((t-1.6)*12000);z=audio[start:start+len(yy)+38400];c=correlate(z,yy,'valid');k=c.argmax()
  score=float(c[k]/np.linalg.norm(yy)/np.linalg.norm(z[k:k+len(yy)]))
  rows.append([i,round(a,2),round(t,4),round((k-19200)/12,2),round(score,3)])
 for_i=[r for r in rows if r[0]==i and r[4]>.55]
 print(i,len(for_i),sorted(set(r[3] for r in for_i))[:12],flush=True)
(d/(src.stem+'-sync.json')).write_text(json.dumps(rows))
