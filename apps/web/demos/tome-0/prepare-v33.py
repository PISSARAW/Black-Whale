from pathlib import Path
import numpy as np,subprocess as sp, json,re,os
root=Path(os.environ['FILM_DIR']);src=root/'src'
lines=json.loads((src/'lines.json').read_text())
srt=(root.parent/'Lukso-English-optional.srt').read_text().strip().split('\n\n')
def time(s):
 h,m,t=map(float,s.replace(',','.').split(':'));return h*3600+m*60+t
caps=json.load(open(src/'captions.json'))
def audio(path,start,d):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(start),'-i',str(path),'-t',str(d),'-ac','1','-ar','24000','-f','f32le','-']),'<f4')
for part in srt:
 n,stamp,*text=part.splitlines()
 if '@'+' '.join(text) in caps.values():continue
 job=lines.pop(0)
 if job['id'] not in ['P05.04_0','P14.02_0','P11.02_0','P52.02_0','P15.04_0','P16.06_0','P40.04_0','P33.06_0','P18.01_0'] and job['role'] not in 'VBAHR':continue
 start,end=map(time,stamp.split(' --> '))
 a=audio(root.parent/'Lukso-Cinema-V3.2-EN.mp4',start,end-start)
 b=audio(root.parent/'Lukso-Cinema-V3.1.mp4',start,end-start)
 print(job['id'],text,flush=True)
 x=a-.4*b
 np.save(src/(job['id']+'.npy'),x)
assert not lines
