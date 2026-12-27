from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v519';d.mkdir(exist_ok=True)
lines={a['id']:a for a in json.load(open(src/'lines.json'))}
schedule='''46 P52.02_0
56 P52.04_0
88 P53.04-A_0'''
N=105*24; tracks={code:[0]*N for code in 'KPW'}
voice=np.zeros(N*1000)
times=[]
for line in schedule.splitlines():
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('home') else src)/(key+'.npy')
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
cuts=[0,5,8,13,16.5,20,23,25,27,31,34,37,40,44,49,52,55,59.5,62,65,68,71,74,80,84,86,88,91.5,94,98,100,105]
shots=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 a=round(a*24);b=round(b*24)
 shots.append(dict(ref='rejet-%02d'%i,base='P44.01',rejet=True,start=a,n=b-a,retour='exil',fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[a:b] for k,v in tracks.items()}))
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
