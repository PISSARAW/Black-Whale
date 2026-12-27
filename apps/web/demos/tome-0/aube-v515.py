from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v515';d.mkdir(exist_ok=True)
lines={a['id']:a for f in [src,d] for a in json.load(open(f/'lines.json'))}
schedule='''50 dawnP0
53 dawnK0
99 dawnK1
103 dawnP1
118 bet_0
124 pick_0
128 tease_0
136 dawnK2
139 dawnP2
145 dawnK3
151 listen_0
155 dawnK4
158 dawnP3
161 dawnP4
164 dawnK5
168 win_0
184 question_0
192 answer_0'''
N=216*24; tracks={code:[0]*N for code in 'KPS'}
voice=np.zeros(N*1000)
times=[]
for line in schedule.splitlines():
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('dawn') else src)/(key+'.npy')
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
cuts=[0, 5, 10, 15, 20, 25, 30, 35, 40, 44, 49, 52, 57, 61, 65, 70, 75, 80, 85, 89, 93, 97, 102, 106, 111, 115, 121, 123, 127, 131, 135, 138, 140, 143, 147, 150, 154, 157, 160, 163, 166, 170, 175, 180, 183, 189, 191, 196, 201, 206, 211, 216]
shots=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
 a=round(a*24);b=round(b*24)
 shots.append(dict(ref='aube-%02d'%i,base='P08.01',start=a,n=b-a,retour='aube',fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[a:b] for k,v in tracks.items()}))
# The cave shot retains its own clock to match the first-aid scene.
if os.getenv('SHEILA'):
 shots=json.loads((root/'.v514/scenes.json').read_text())[:1]
 shots[0].update(opening=True,ref='sortie-aube')
 d=d/'seuil';d.mkdir(exist_ok=True)
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
