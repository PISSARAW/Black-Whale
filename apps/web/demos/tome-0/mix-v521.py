from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v521';sr=48000;N=342*sr
rng=np.random.default_rng(511)
x=np.zeros((N,2),dtype='f')
voice=resample_poly(np.load(d/'voice.npy'),2,1)
duck=np.ones(N)
for a,b in json.loads((d/'timings.json').read_text()):
 i=round((a-.38)*sr);j=round((b+.73)*sr);t=np.arange(i,j)/sr
 duck[i:j]=np.clip(np.maximum((a-t)/.38,(t-b)/.73),0,1)*.52+.48
def cue(num,start,end,offset,gain,attack,release):
 f=next((root.parents[1]/'Musique/Kurta Clan').glob('%02d*'%num))
 a=round(start*sr);n=round(sr*(end-start))
 y=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(offset),'-t',str(end-start),'-i',f,'-ar','48000','-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)[:n]
 assert len(y)>=n-2000
 t=np.arange(len(y))/sr
 env=np.sin(np.clip(np.minimum(t/attack,(len(y)/sr-t)/release),0,1)*np.pi/2)**2
 x[a:a+len(y)]+=y*(env*gain*duck[a:a+len(y)])[:,None]
def put(at,y,pan=0):
 i=round(sr*at);y=y[:N-i];x[i:i+len(y)]+=y[:,None]*np.array([1-pan,1+pan])
def hiss(at,dur,lo,hi,gain,pan=0):
 t=np.arange(round(sr*dur))/sr
 y=sosfilt(butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
 put(at,y/np.std(y)*gain*np.sin(np.pi*t/dur)**2,pan)
def step(a,g,pan):
 t=np.arange(12000)/sr
 put(a,g*np.sin(2*np.pi*(116*t-84*t*t))*np.exp(-22*t)*np.minimum(110*t,1),pan)
 hiss(a,.16,210,1770,g*.24,pan);hiss(a+.045,.21,900,5200,g*.084,pan)
for a in range(0,221,4):hiss(a,7,160,1190,.0013 if a<113 else .003,.24*(-1)**(a//4))
cue(3,0,45,7,.14,2,4)
cue(1,89,112,6,.12,3,4)
for a in [6,11,30,39,52,53,60,79,80,87,98,110,128,138,153]:hiss(a,.48,680,3600,.004,.14)
for a in [119,119.54,120.1,120.74,155,155.55,156.1]:step(a,.018,-.22)
for j,rate in enumerate([.51,.47,.49]):
 for a in np.arange(162.1+.14*j,221.8,rate):
  if not 174.8<a<178:step(a,.016 if j==0 else .009,[0,-.4,.4][j])
for a in [233,237,241,332,335]:hiss(a,7,110,3900,.004)
x[:len(voice)]+=voice[:,None]
for a,b in zip([0,49,113,162,222],[49,113,162,222,342]):
 x[a*sr:a*sr+4800]*=np.linspace(0,1,4800)[:,None];x[b*sr-4800:b*sr]*=np.linspace(1,0,4800)[:,None]
x*=min(1,.95/abs(x).max());x.tofile(d/'mix.raw')
print(x.shape,np.std(x),abs(x).max())
