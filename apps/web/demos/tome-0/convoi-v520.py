from pathlib import Path
import os,json,subprocess as sp,shutil
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
for sub,name in [('516','route'),('517','marche'),('518','retour'),('518/duel','duel'),('519','exil'),('510','street')]:
 src=root/('.v'+sub);d=root/'.v520'/name;d.mkdir(exist_ok=True,parents=True)
 for f in ['scenes.json','tracks.json','captions.json']:shutil.copyfile(src/f,d/f)
 if name=="street":(d/"scenes.json").write_text(json.dumps(json.loads((src/"scenes.json").read_text())[:10]))
 for r in json.loads((src/'scenes.json').read_text()):
  if (name=='marche' and r['start']>=32*24 or name=='retour' and r['start']<30*24):
   for suffix in ['.h264','.jpg']:
    p=r['ref']+suffix
    if not (d/p).exists() and (src/p).exists():os.link(src/p,d/p)
 if all((d/(r['ref']+'.h264')).exists() for r in json.loads((d/'scenes.json').read_text())):continue
 sp.run(['node','render-v3.cjs'],env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(root/'.v42/src')),check=True)
