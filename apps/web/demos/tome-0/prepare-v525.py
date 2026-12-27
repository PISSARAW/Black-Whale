from pathlib import Path
import json,shutil
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v525';x=root/'.v524';d.mkdir(exist_ok=True)
for pattern in ['tracks.json','captions.json','patches*.json','patch-*.npy','*.h264']:
 for f in x.glob(pattern):
  if f.stem in ("refuge-06","route-12","force-04"):continue
  if not (d/f.name).exists():shutil.copy2(f,d/f.name)
plan=json.loads((x/'plan.json').read_text())
for r in json.loads((root/'.v520/scenes.json').read_text()):
 if r['ref'].startswith('foret-') and (77<=r['start']/24<121 or r['start']/24>=148):
  r['at']=121318+48*48+r['start']*2
  plan.append(r)
plan.sort(key=lambda r:r['at'])
(d/'plan.json').write_text(json.dumps(plan))
shots=[r for r in plan if r['ref'] in ('refuge-06','route-12','force-04') or r['ref'].startswith('foret-') and r['start']>=77*24]
(d/'scenes.json').write_text(json.dumps(shots))
