from pathlib import Path
import subprocess as sp
d=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=d/'Lukso-V5.7-Villageois-EN.mp4'
# Input frames at 24 fps. Sound bridges the cut to the scarlet eyes.
cuts=[(0,81,0),(153,185,153),(206,251,206),(313,403,313),
      (450,546,450),(607,669,607),(892,939,669),(783,834,783),
      (956,1047,956),(1056,1107,1056),(1111,1224,1111),
      (1280,1370,1280),(1390,1536,1390)]
filters=[];sources=[]
for i,(x,y,a) in enumerate(cuts):
 n=y-x
 filters.append(f'[0:v]trim=start_frame={x}:end_frame={y},setpts=PTS-STARTPTS[v{i}]')
 chain=f'[0:a]atrim=start_sample={a*2000}:end_sample={(a+n)*2000},asetpts=PTS-STARTPTS'
 if i!=6:chain+=',afade=t=in:ns=720'
 if i!=5:chain+=f',afade=t=out:ss={n*2000-960}:ns=960'
 filters.append(chain+f'[a{i}]')
 sources.append(f'[v{i}][a{i}]')
filters.append(''.join(sources)+f'concat=n={len(cuts)}:v=1:a=1[v][a]')
print(sum(b-a for a,b,_ in cuts)/24,flush=True)
sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-map_chapters','-1','-metadata','title=Lukso · Le rejet · Essai 01','-c:v','libx264','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k',d/'Lukso-Villageois-Essai-01-EN.mp4'],check=True)
