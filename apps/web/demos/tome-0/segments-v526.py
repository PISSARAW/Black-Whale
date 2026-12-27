import sys,json,subprocess as sp
from pathlib import Path
o=Path(sys.argv[1]);s=o/'V5.26-segments'
k=list(map(int,(o/'.v526/k26').read_text().split()))
t=[min(k,key=lambda x:abs(x-v)) for v in [0,15360,32340,52800,66204,80460,100044,116278,133414]]+[148362]
print(t,flush=True)
rows=[]
for i,(a,b) in enumerate(zip(t,t[1:]),1):
 f=s/f'Lukso-{i:02}.mp4';n=(b-a+6676*(a<=104748 and b>=111424))//2
 rows.append(dict(file=f.name,at=a,end=b,n=n))
(s/'index.json').write_text(json.dumps(rows,indent=2))
for r in rows:
 a,b,n=r['at'],r['end'],r['n'];dur=(b-a)*1000
 sp.run(['ffmpeg','-v','error','-y','-ss',str(a/48),'-i',o/'Lukso-Cinema-V5.26-EN.mp4','-map','0:v','-map','0:a','-map_chapters','-1','-t',str(dur/48000),'-c','copy','-bsf:v',f"noise=drop='gte(n,{n})'",'-bsf:a',f"setts=duration='min(DURATION,{dur}-PTS)'",'-video_track_timescale','48000','-movie_timescale','48000','-movflags','+faststart',s/r['file']],check=True)
