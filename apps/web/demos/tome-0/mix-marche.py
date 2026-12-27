from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v517';sr=48000;N=150*sr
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
for c in [(11,17,75,0,.225,4,5),(11,89,109,58,.157,3,3),(11,109,138,78,.206,4,6)]:cue(*c)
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


for i in range(0,150,4):
 hiss(i,min(8,150-i),115,970,.0021,.15*np.cos(i))
 hiss(i,min(7,150-i),1340,4210,.00091,-.21)
# Distant market voices. Layer unrelated fragments of the existing cast.
pool=[]
for a in json.loads((root/'.v42/lines.json').read_text()):
 f=root/'.v42'/(a['id']+'.npy')
 if a['role'] not in ('K','P','S') and f.exists():
  y=np.load(f)
  if len(y)>21000:pool.append(y)
for layer in range(8):
 at=rng.uniform(6,14);pan=rng.uniform(-.75,.75)
 while at<142 and pool:
  y=pool[rng.integers(len(pool))]
  i=rng.integers(len(y)-15000)
  z=resample_poly(y[i:i+15000],rng.integers(16,25),10)
  z=sosfilt(butter(2,[195,1270],fs=sr,btype='band',output='sos'),z)
  z=z/max(.012,np.std(z))*.0036*np.hanning(len(z))**.45
  put(at,z*min(1,(at-6)/12,(143-at)/8),pan)
  at+=len(z)/sr+rng.uniform(.06,.36)
for pan,cycle,marks in [(.21,.42,[(0,2),(7.7,18),(26,39),(43,59),(67,77),(90,98),(100,101),(105,117),(127,135),(135,137.4),(142,149.5)]),(-.21,.44,[(0,2.4),(7.5,19),(26,38),(42,59),(67,78),(91,101),(105,117),(118,120),(128,138),(139,148)])]:
 for a,b in marks:
  for at in np.arange(a+.11,b,cycle):step(at,rng.uniform(.014,.028),pan)
for a in [1.71,3.8,5.21,6.17,7.53,8.48,22,32,36.8,41.4,57.8,59,61.7,77,83,89,99.27,100,103.14,108,119,135.2,138,142.3,146.8,148.8]:
 hiss(a,.44,450,3810,.009)
for a in [3.9,8.4,20.2,42.4,79.8,93.1,117]:
 for j in range(3):
  t=np.arange(6600)/sr
  put(a+.192*j,.005*np.sin(2*np.pi*((2690-97*j)*t-2511*t*t+4*np.sin(48*t)))*np.sin(np.pi*t/t[-1])**2,.49*np.sin(a))
hiss(9,12,54,1020,.016)
t=np.arange(10*sr)/sr
z=.023*np.sin(2*np.pi*(99*t-2.8*t*t))*np.sin(.1*np.pi*t)**4
x[10*sr:20*sr]+=np.stack([z*t/7,z*(10-t)/7],axis=1)
for a in np.arange(56,69,.31):
 pan=.7*np.clip((a-63)/4,-1,1);g=.041*np.exp(-((a-63)/4.3)**2)
 step(a,g,pan);hiss(a+.1,.13,70,970,g*.39,pan)
hiss(58,10,75,650,.007)
for a,h in [(131.9,1285),(132.12,1662),(136.21,1285),(136.44,1662),(149.08,724)]:
 t=np.arange(48000)/sr
 put(a,.011*np.sin(6.283*h*t)*np.exp(-5*t)*np.minimum(120*t,1),.23)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-7200:]*=np.linspace(1,0,7200)[:,None]
print(len(pool),abs(x).max(),np.std(x))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
