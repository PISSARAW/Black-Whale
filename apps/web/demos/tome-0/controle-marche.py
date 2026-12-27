from pathlib import Path
import numpy as np,json,subprocess as sp
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v517'
scenes=json.loads((d/'scenes.json').read_text())
def stats(folder):
 return [{a['role']:a for a in r} for _,r in map(json.loads,(root/folder/'stats.jsonl').read_text().splitlines())]
rows=stats('.v517')
assert len(rows)==len(scenes)==38
assert sum(r['n'] for r in scenes)==3600
checks=[]
for i,row in enumerate(rows):
 for a in row.values():
  assert a['min']>=-.001 and not a.get('hits') and not a.get('lip',{}).get('wrong'),(i,a['role'])
allrows=[stats('.v516')[-1],*rows,stats('.v512')[0]]
for i,(before,after) in enumerate(zip(allrows,allrows[1:])):
 for name in ['kurapika','pairo']:
  p=np.array(before[name]['end']);q=np.array(after[name]['start'])
  if i==0:p[:,2]-=383.604
  if i==36:p[:,0]*=-1;p[:,2]=65.5-p[:,2]
  checks.append((float(max(np.linalg.norm(q-p,axis=1))),i,name))
print('Raccords',len(checks)//2,'écart maximal',max(checks),flush=True)
assert max(checks)[0]<.09
for f in [root/'Lukso-V5.17-Marche-EN.mp4',root/'Lukso-Cinema-V5.17-EN.mp4']:
 sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,nb_frames','-of','csv=p=0',f],check=True)
 if 'Cinema' in f.name:continue
 a=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-xerror','-i',f,'-vf','scale=160:90,format=gray','-f','rawvideo','-']),np.uint8).reshape(-1,160*90)
 print('Frames, duplicate, dark',len(a),np.sum(np.all(a[1:]==a[:-1],axis=1)),np.sum(a.max(1)<16))
 assert len(a)==3600 and a.max(1).min()>15 and not np.any(np.all(a[1:]==a[:-1],axis=1))
 sp.run(['ffmpeg','-v','error','-xerror','-i',f,'-map','0:a','-f','null','-'],check=True)
