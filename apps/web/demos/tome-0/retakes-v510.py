from pathlib import Path
import subprocess as sp,json,os
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v510';d.mkdir(exist_ok=True)
rows=json.loads((root/'.v5/final.json').read_text())
voices=json.loads((root/'.v5/tracks.json').read_text())
shots=[]
for seq,first,last,base,length in [('street','P48.02','P51.04','P44.01',1404),('elder','P56.03-A','P57.07','P56.03-A',1823)]:
 start=0
 for r in rows:
  if first<=r['ref']<=last:
   r.update(base=base,fight=0,v5=True,reel=True,v42=False,retour=seq,start=start,retake=True,dialogue=voices.get(r['ref'],{}))
   start+=r['n'];shots.append(r)
 assert start==length,start
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((root/'.v5'/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(root/'.v42/src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
