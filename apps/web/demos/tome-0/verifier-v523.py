from pathlib import Path
import math,json,subprocess as sp,numpy as np
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
w=o/'.v523'
def start(r):
 k=r['ref'].split('-')[0]
 return {'route':66204,'marche':83244,'retour':98604,'rejet':116278,'foret':121318+2304*(r['start']>=77*24),'force':121318}[k]+r['start']*2
rows=sorted(json.loads((w/'scenes.json').read_text()),key=start)
assert len(rows)==60
def analyse(file):
 shots=dict(map(json.loads,(w/file).read_text().splitlines()));total=count=locked=0;worst=0;last=0
 for r in rows:
  k=r['ref'];frames=shots[k];assert len(frames)==r['n']
  if k=='marche-00':
   for i,j in enumerate([2,0,1]):
    for block in (1,2,3):
     a=shots['route-84'][-1][i][block].copy();a[2]-=374.6035+9
     if file=='stats.jsonl':assert math.dist(a,frames[0][j][block])<.001,(a,frames[0][j][block])
  for i,fr in enumerate(frames):
   assert sorted(x[0] for x in fr)==['bat','bat','selle']
   total+=1
   if file=='stats.jsonl':assert all(not x[4] for x in fr)
   if not i and (start(r)!=last or k in ('marche-00','retour-15','foret-00')):prev=fr;continue
   for a,b in zip(prev,fr):
    for j in (2,3):
     if max(a[j][1],b[j][1])<.014:
      dx=math.hypot(a[j][0]-b[j][0],a[j][2]-b[j][2]);worst=max(dx,worst);count+=dx>.009;locked+=1
   prev=fr
  last=start(r)+2*len(frames)
 print(file,total,count,locked,round(worst*1000,3))
 assert total==6288
analyse('before.jsonl');analyse('stats.jsonl')
f=o/'Lukso-V5.23-Montures.mp4'
if f.exists():
 raw=sp.check_output(['ffmpeg','-v','error','-xerror','-i',f,'-vf','scale=192:108','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-'])
 buf=np.frombuffer(raw,'u1').reshape(-1,108,192)
 assert len(buf)==6288
 i=0;summary=[]
 for r in rows:
  n=r['n'];img=buf[i:i+n];delta=np.mean(abs(np.diff(img.astype('int16'),axis=0)),axis=(1,2))
  summary.append((r['ref'],i,n,float(max(delta)),int(delta.argmax()),int((delta==0).sum())))
  i+=n
 print(sorted(summary,key=lambda x:-x[3])[:5],sum(q[-1] for q in summary))
 (w/'frames.json').write_text(json.dumps(summary))
