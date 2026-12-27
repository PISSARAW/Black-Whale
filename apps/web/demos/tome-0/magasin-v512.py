from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v512';d.mkdir(exist_ok=True)
lines={a['id']:a for f in [src,d] for a in json.load(open(f/'lines.json'))}
schedule='''6 P31.07_0
10 P31.07_1
35.4 shopL0
40 P33.02_0
42.6 shopP0
46 shopL1
50 P33.04_0
52.5 shopT0
56 P33.06_0
59.7 shopP1
63.7 shopL2
67 P34.02_0
70 shopL3
75.8 shopK0
78 shopP2
80 P34.04_0
82.6 P34.04_1
89 shopL4
91.6 shopT1
94.4 shopR0
95.4 shopL5
99 shopL6
114 shopK1
116.7 P35.05_0
125 shopP3
132 shopK2
137 shopC0
152.7 P37.06-A_0
156.6 P37.03_0
161 P37.05_0
165.5 P37.07_0'''
N=170*24; tracks={code:[0]*N for code in 'KPLTRWHAC'}
voice=np.zeros(N*1000)
times=[]
for line in schedule.splitlines():
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('shop') else src)/(key+'.npy')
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
cuts=[0,5,9.5,12,16,20,23,26,29,32,34,36.5,39,42,45.5,49.5,52,55.8,59,63.4,66.6,69.6,72,75.4,77.7,80,84.5,86.4,88.6,91.3,94.3,96.6,98.8,101.7,103,105.6,108.7,111,113.5,116,119.7,123.5,128,131,135.5,139.5,144,148,152,156,160,164.5,170]
shots=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 a=round(a*24);b=round(b*24)
 shots.append(dict(ref='rayon-%02d'%i,base='P35.03',start=a,n=b-a,retour='magasin',fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[a:b] for k,v in tracks.items()}))
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
