from pathlib import Path
import subprocess as sp,json,os
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
version=os.environ.get('REJET','58')
d=root/('.v'+version);d.mkdir(exist_ok=True)
rows=json.loads((root/'.v5/final.json').read_text())
shots=[];start=0
for r in rows:
 if 'P51.04'<=r['ref']<='P53.05':
  r.update(base='P44.01',fight=0,v5=True,v42=False,rejet=True,jeu=version=='59',start=start,retake=True)
  start+=r['n'];shots.append(r)
assert start==1390,start
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((root/'.v5'/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(root/'.v42/src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
