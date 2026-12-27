from pathlib import Path
import numpy as np,subprocess as sp,json
from scipy.signal import correlate
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v511'
rows=[json.loads(l) for l in open(d/'stats.jsonl')]
shots=json.load(open(d/'scenes.json'))
assert len(rows)==len(shots)==34
print('images',sum(s['n'] for s in shots))
data=[a for _,cast in rows for a in cast]
print('lowest',min(a['min'] for a in data),'lip sync',sum(a.get('lip',{}).get('wrong',0) for a in data))
voice=np.load(d/'voice.npy')
for f,at in [('Lukso-V5.11-Depart-EN.mp4',0),('Lukso-Cinema-V5.11-EN.mp4',80515/48)]:
 y=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(at),'-i',root/f,'-t','126','-map','0:a','-ac','1','-ar','24000','-f','f32le','-']),'<f4')
 result=[]
 for t in (18.2,26,36,44,51,56,63,69.8,74.4,81.8):
  i=int(t*24000);a=voice[i:i+72000];b=y[i-2400:i+74400]
  c=correlate(b,a,mode='valid');offset=np.argmax(c)-2400
  result.append([round(offset/24,3),round(float(c.max()/np.linalg.norm(a)/np.linalg.norm(b)),3)])
 print(f,result)
 assert max(abs(p[0]) for p in result)<21 and min(p[1] for p in result)>.7
