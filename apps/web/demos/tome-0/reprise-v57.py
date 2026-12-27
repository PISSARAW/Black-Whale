import os,json,subprocess as sp
from pathlib import Path
d=Path(__file__).resolve().parents[4]/'output/tome-0-tour/.v57'
d.mkdir(exist_ok=True)
src=d.parent/'.v56'
rows=json.loads((src/'scenes.json').read_text())
for r in rows:r['departure']=True
(d/'scenes.json').write_text(json.dumps(rows))
for n in ('tracks','captions'):(d/(n+'.json')).write_bytes((src/(n+'.json')).read_bytes())
ids=[24,25,26,31,32,33,41,42,43,44]
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(d.parent/'.v42/src'),ONLY=','.join(rows[i]['ref'] for i in ids))
for i in ids:
 f=d/(rows[i]['ref']+'.h264')
 if f.exists() and not f.stat().st_size:f.unlink()
if env.get('MEASURE') or any(not (d/(rows[i]['ref']+'.h264')).exists() for i in ids):
 sp.run(['node','render-v3.cjs'],env=env,check=True)
if not env.get('MEASURE') and not env.get('PREVIEW'):
 old=d.parent/'Lukso-V5.6-Scarlet-EN.mp4'
 out=d.parent/'Lukso-V5.7-Scarlet-EN.mp4'
 with sp.Popen(['ffmpeg','-v','error','-y','-r','48','-f','h264','-i','pipe:0','-i',old,'-map','0:v','-map','1:a','-c:v','libx264','-crf','20','-preset','veryfast','-c:a','copy',out],stdin=sp.PIPE) as enc:
  for i,j in [(0,24),(24,27),(27,31),(31,34),(34,41),(41,45)]:
   if i in ids:
    for r in rows[i:j]:enc.stdin.write((d/(r['ref']+'.h264')).read_bytes())
   else:
    enc.stdin.write(sp.check_output(['ffmpeg','-v','error','-ss',str(rows[i]['offset']/48),'-i',old,'-map','0:v','-frames:v',str(rows[j]['offset']-rows[i]['offset']),'-c:v','copy','-bsf:v','h264_mp4toannexb','-f','h264','-']))
  enc.stdin.close()
  assert enc.wait()==0
