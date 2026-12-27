from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v516';d.mkdir(exist_ok=True)
lines={a['id']:a for f in [src,d] for a in json.load(open(f/'lines.json'))}
schedule='''11 rideK7
14 rideP6
19 P25.02_0
25 P25.03_0
88 P26.03_0
96 P26.04_0
105 P26.05_0
109 rideK0
114 rideP0
117 rideK1
121 rideP1
132 rideK2
136 rideP2
145 rideK3
184 P27.01_0
222 P27.07_0
230 P26.07_0
244 P28.04_0
258 rideK4
263 rideP3
293 rideK5
304 rideP4
336 rideK6
346 rideP5'''
N=355*24; tracks={code:[0]*N for code in 'KPD'}
voice=np.zeros(N*1000)
times=[]
for line in schedule.splitlines():
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('ride') else src)/(key+'.npy')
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
cuts=[0, 5, 10, 13, 17, 23, 28, 32, 36, 41, 46, 51, 56, 61, 65, 70, 75, 80, 85, 91, 95, 100, 105, 109, 114, 117, 120, 123, 126, 129, 132, 135, 138, 141, 144, 148, 152, 157, 162, 166, 171, 175, 180, 183, 187, 190, 194, 197, 200, 202, 204, 207, 210, 213, 216, 219, 222, 228, 235, 240, 244, 249, 255, 258, 262, 266, 271, 276, 281, 285, 290, 293, 297, 303, 307, 312, 316, 320, 324, 328, 332, 336, 340, 345, 350, 355]
shots=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 a=round(a*24);b=round(b*24)
 shots.append(dict(ref='route-%02d'%i,base='P08.01',start=a,n=b-a,retour='route',fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[a:b] for k,v in tracks.items()}))
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
