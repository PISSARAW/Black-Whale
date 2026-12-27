from pathlib import Path
import numpy as np,json,subprocess as sp,os
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42'; d=root/'.v521';d.mkdir(exist_ok=True)
lines={a['id']:a for a in json.load(open(src/'lines.json'))}
lines.update({a['id']:a for a in json.load(open(d/'lines.json'))})
groups=[
('livre',[0,5,10,14,18,23,28,33,40,44,49],'3 D0 7 K0 9 D1 12 K1 15 D2 18 K2 21 D3 24 K3 34 K4 41 D4 44 K5'),
('famille',[0,8,15,21,26,32,39,44,50,57,64],'5 M0 12 F0 18 M1 24 F1 32 M2 40 F2 44 M3 51 F3 56 K6'),
('preuve',[0,5,9,13,16,20,26,32,36,41,46,49],'1 L0 5 P0 9 P1 13 L1 16 P2 20 P3 26 P4 36 L2 40 L3 46 K7'),
('force',[0,5,9,13,16,22,30,35,40,44,49,53,60],'3 P5 7 K8 10 P6 22 P7 31 P8 36 K9 40 P9 44 P10 49 K10 53 P11'),
('memoire',[0,16,32,44], '')]
schedule=[];offset=0
for name,cuts,pairs in groups:
 z=pairs.split()
 for t,key in zip(z[::2],z[1::2]):schedule.append(str(offset+int(t))+' rest'+key)
 offset+=cuts[-1]
N=offset*24; tracks={code:[0]*N for code in 'KPDFML'}
voice=np.zeros(N*1000)
times=[]
for line in schedule:
 at,key=line.split();at=float(at);a=lines[key]
 file=(d if key.startswith('rest') else src)/(key+'.npy')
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
shots=[];offset=0
for name,cuts,pairs in groups:
 for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
  x=(offset+a)*24;y=(offset+b)*24
  shots.append(dict(ref=name+'-%02d'%i,base='P44.01' if name=='preuve' else 'P08.01',start=(a+(65 if name=='force' else 0))*24,n=y-x,retour={'force':'foret','famille':'examen','preuve':'street'}.get(name,name),restore=name,fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={k:v[x:y] for k,v in tracks.items()}))
 offset+=cuts[-1]
for r in json.loads((root/'.v5/final.json').read_text()):
 if r['ref'] in ('returnBank','empty','P63.03-A'):
  r.update(en=True,caption='',retake=True,dialogue={},lastLeaf=r['ref']=='returnBank',n={'returnBank':240,'empty':384,'P63.03-A':216}[r['ref']]);shots.append(r)
(d/'scenes.json').write_text(json.dumps(shots))
for name in ['tracks','captions']:(d/(name+'.json')).write_bytes((src/(name+'.json')).read_bytes())
env=dict(os.environ,FINISH_RENDER='1',FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(src/'src'))
sp.run(['node','render-v3.cjs'],env=env,check=True)
