"""Rebuild from the approved V3.4 cut and original Qwen takes, never the compressed mix."""
import json,shutil,sys
from pathlib import Path
src,dst=map(Path,sys.argv[1:3])
out=dst/'src';out.mkdir(exist_ok=True,parents=True)
rows=json.loads((src/'src/list.json').read_text())
for line in json.loads((src/'lines.json').read_text()):
 name=line['id']+'.npy'
 shutil.copyfile(src/name,dst/name)
changes={}
def add(keys,sec):
 for key in keys.split():changes[key]=round(sec*24)
add('square door P09.02-B P10.04-C P10.01 P11.02 P11.05 P02.01 P15.04 P16.06 P23.06 P24.05-A P24.08 P25.03 P26.04 P26.07-A P27.03 P27.07 P28.03 P28.04',1.75)
add('P30.01 P30.01-A P30.02 P31.02 P31.07 P32.01 P33.03 P33.06 P34.04 P35.04 P35.05 P36.04 P37.02 P37.03 P37.06-A P37.07 P38.01',2.25)
add('P32.04 P34.06 P34.07 P35.02 P37.04 P37.07-A P40.05 P41.02 P41.03 P43.02 P51.06 P51.07 P53.04',1)
add('P35.03 P39.01 P39.02 P40.04 P41.01 P42.05 P47.03 P48.01 P48.02 P49.04 P50.01 P51.02 P51.04 P52.01 P52.02 P52.04 P53.01 P53.03 P53.04-A',3)
add('P42.06',5)
add('bet leaves tease current listen eddy win rest P09.02-A P10.04-B P10.04-D P10.04-A P26.03 P26.05 P26.06 P27.06 P33.02 P48.05 P49.03 P51.01 P55.01',2)
add('P55.05 P55.08 P55.07 P57.04-A P58.02-A P59.05 P60.02 P61.03 returnBank empty P63.03-A',2)
add('P17.03 P19.04 P20.04 P22.03 P22.05',-.5)
chapters=dict(zip('dawn sortie P09.02-B P10.01 P05.01 P17.01 P25.01 P30.01 P39.01 P51.04 P54.07 P56.03-A P58.01 P63.01'.split(),[l[6:] for l in (src/'src/chapters.txt').read_text().splitlines() if l.startswith('title=')][1:]))
# Map the same choreography to longer preparations, fast contacts and recovery.
fight=0;marks=[];frame=0
for a in rows:
 k=a['ref'];a['v4']=True;a['originalFrames']=a['n']
 if k in chapters:marks.append((frame,chapters[k]))
 if 'fight' in a:
  a['clock']=fight
  a['n']={0:41,26:27,41:51,62:54,89:90,123:85}[a['fight']]
  fight+=a['n']
 else:a['n']+=changes.get(k,0)
 frame+=a['n']
assert len(marks)==14
(out/'chapters.txt').write_text(';FFMETADATA1\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/24\nSTART={a}\nEND={b}\ntitle={title}\n' for (a,title),(b,_) in zip(marks,marks[1:]+[(frame,'')])))
(out/'list.json').write_text(json.dumps(rows))
print(frame,frame/24,marks)
