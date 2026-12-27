import os,json,subprocess as sp,math
from pathlib import Path
d=Path(__file__).resolve().parents[4]/'output/tome-0-tour/.v518/duel'
d.mkdir(exist_ok=True,parents=True)
src=d.parents[1]/'.v57'
rows=json.loads((src/'scenes.json').read_text())
hits=[4.68,6,7.93,9,11.63,12.4,18.97,21,23,25.36,28.58,30.47,31.37,32.2,39.05,40.44,42,49,51.46,54,56.76,58.96,60.63,61.57,62.5,76.4,82.2,88]
off=0
for i,r in enumerate(rows):
 a=r['clock']/24;b=a+r['span']/24
 rate=[1.28,.88,.84,.9,.87,1.26,.94,.87,.85,.94,1,.85,1.07,1.04,.83,.94,1.13,.91,.85,.84,.84,.8,1.22][i] if i<23 else (1.08 if i in (23,35,40,42) else 1)
 n=round(48*(b-a)*rate)
 weights=[1-.54*max(math.exp(-((a+j*(b-a)/n-h)/.25)**2) for h in hits) for j in range(n)]
 total=sum(weights);times=[];z=0
 for w in weights:times.append(round(a+(b-a)*z/total,6));z+=w
 r.update(finale=times,n=n,offset=off);off+=n
print(off,off/48,flush=True)
(d/'scenes.json').write_text(json.dumps(rows))
for n in ('tracks','captions'):(d/(n+'.json')).write_bytes((src/(n+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(d.parents[1]/'.v42/src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
