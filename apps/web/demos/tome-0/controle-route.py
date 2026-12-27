from pathlib import Path
import numpy as np,json,subprocess as sp
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v516'
scenes=json.loads((d/'scenes.json').read_text())
rows=[json.loads(line) for line in (d/'stats.jsonl').read_text().splitlines()]
assert [k for k,_ in rows]==[x['ref'] for x in scenes]
checks=[]
for i,(k,cast) in enumerate(rows):
 assert len(cast)>=2,k
 for j,a in enumerate(cast):
  assert not a.get('lip',{'wrong':0})['wrong']
  if not a["seen"] and i in (72,74):continue
  assert not a['hits'],(k,a['role'],a['hits'])
  if not 46<=i<=54:assert a['min']>=-.001,(k,a['role'],a['min'])
  if i and i not in (46,55,72,73,74,75) and any(x["role"]==a["role"] for x in rows[i-1][1]):
   prev=next(x for x in rows[i-1][1] if x["role"]==a["role"])
   assert prev['role']==a['role']
   delta=np.linalg.norm(np.array(a['start'])-prev['end'],axis=1)
   checks.append((max(delta),k,a['role']))
print('cuts',len(rows)-1,'frames',sum(x['n'] for x in scenes),'max raccord',sorted(checks,reverse=True)[:5])
print('foot range',min(a['min'] for _,r in rows for a in r),max(a['max'] for _,r in rows for a in r))
print('lip errors',sum(a.get('lip',{'wrong':0})['wrong'] for _,r in rows for a in r))
print('max hand',max((a['hand'],k,a['role']) for k,r in rows for a in r))
for f in [root/'Lukso-V5.16-Voyage-EN.mp4',root/'Lukso-Cinema-V5.16-EN.mp4']:
 print(f.name,flush=True)
 sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,nb_frames','-of','csv=p=0',f],check=True)
 if 'Cinema' in f.name:continue
 sp.run(['ffmpeg','-v','error','-xerror','-i',f,'-map','0:v','-map','0:a','-fps_mode','passthrough','-enc_time_base','1:48000','-f','null','-'],check=True)
