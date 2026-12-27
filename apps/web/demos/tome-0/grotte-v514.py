from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v514';d.mkdir(exist_ok=True)
lines={a['id']:a for f in [src,d] for a in json.load(open(f/'lines.json'))}
schedule='''17 turn_0
25 caveP0
35 caveK0
48 P08.02_0
53 caveK1
58 caveP1
65.6 P08.04_0
69.8 P08.04_1
73.6 caveK2
77.3 P08.05_0
81 P08.05-A_0
86 caveP2
92 caveS0
98 P09.01_0
101 P09.01_1
104 P09.01_2
108 P09.03_0
112 P09.03_1
115 P09.03_2
121 caveS1
130 caveP3
141 caveK3
162 caveP4
175 P09.04_0
184 caveK4
190 caveS2
198 caveK5
202 caveP5
208 caveS3
214 P10.03_0
218 P10.03_1
223 caveS4
238 caveS5
242 caveP6
262 P10.04-A_0
268 caveP7
281 caveS6
284 caveK6
287 caveS7
290 caveK7
323 P10.04-C_0
327 P10.04-D_0
330 P10.04-D_1
333 caveS8
337 caveK8
341 caveS9
344 caveP8
348 caveS10
355 P10.05_0
358 P10.05_1
362 caveS11
371 caveK9
378 caveK10
387 caveP9
391 P11.01_0
395 P11.02_0
400 P11.02_1
404 caveP10
408 caveK11'''
N=415*24; tracks={code:[0]*N for code in 'KPS'}
voice=np.zeros(N*1000)
times=[]
for line in schedule.splitlines():
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('cave') else src)/(key+'.npy')
 x=sosfilt(butter(2,70,fs=24000,btype='highpass',output='sos'),np.load(file).astype(float))
 i=np.where(abs(x)>.012*max(abs(x)))[0];x=x[max(0,i[0]-1200):i[-1]+2400]
 if a['role']=='K':x=resample_poly(x,100,108)
 x-=np.mean(x);level=np.sqrt(np.mean(x[x*x>np.max(x*x)*.001]**2))
 x=.79*np.tanh(x*.145/level);x[:300]*=np.linspace(0,1,300);x[-540:]*=np.linspace(1,0,540)
 start=round(at*24);times.append([start/24,start/24+len(x)/24000]);assert not np.any(voice[start*1000:start*1000+len(x)]);voice[start*1000:start*1000+len(x)]=x
 block=np.pad(x,(0,(-len(x))%1000)).reshape(-1,1000)
 amp=np.sqrt(np.mean(block**2,axis=1));env=np.convolve(amp,[.14,.72,.14],'same')
 spec=abs(np.fft.rfft(block*np.hanning(1000)))**2
 power=spec.sum(axis=1)+1e-8;air=spec[:,150:].sum(axis=1)/power;bright=spec[:,42:150].sum(axis=1)/power
 jaw=np.clip((env-.004)/.139,0,1)**.72*(1-.71*air);jaw[amp<.005]=0
 width=1+np.clip(bright-.19,-.19,.25)*np.minimum(1,5*jaw)
 tracks[a['role']][start:start+len(jaw)]=np.round(np.stack([jaw,width,np.minimum(.94,jaw*.46+air),.26*(jaw<.06),jaw*.65],axis=1),3).tolist()
 print(a['id'],start/24,round(start/24+len(x)/24000,3),flush=True)
np.save(d/'voice',voice)
(d/'timings.json').write_text(json.dumps(times))
cuts=[0,5,9,12,15,20,24,28,33,37,40,44,47,52,56,60,65,69,73,76,80,83,86,90,95,100.5,104,107,111,114,117,120,125,129,133,137,141,145,150,155,160,165,170,174,179,183,187,194,197,201,206,211,214,218,222,225,230,234,237,241,245,249,253,257,260,265,269,273,277,281,284,287,290,293,295,308.75,321.75,326,329,332.5,336,340,343.5,347,351,355,358,361,365,370,374.5,378,382,386,390,394.5,399,403,407,411,415]
shots=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 a=round(a*24);b=round(b*24)
 if 295*24<=a<321.75*24:
  clip=d/('refuge-%02d.h264'%i)
  if not clip.exists():
   sp.run(['ffmpeg','-loglevel','error','-y','-ss',str(245.5+a/24-295),'-i',root/'Lukso-Cinema-V5.13-EN.mp4','-frames:v',str(b-a),'-an','-c:v','libx264','-preset','veryfast','-crf','15','-f','h264',clip],check=True)
 shots.append(dict(ref='refuge-%02d'%i,base='P08.01',start=a,n=b-a,retour='grotte',fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[a:b] for k,v in tracks.items()}))
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
