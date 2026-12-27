from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v519';sr=48000;N=105*sr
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
# Keep the street audible, then narrow the sound field as Kurapika notices the recoil.
for a in range(0,104,4):
 hiss(a,6.7,140,1100,.0036 if a<36 or a>=84 else .0012,.22*(-1)**(a//4))
for a in [1.01,1.52,3.8,4.35,4.92,5.48,6.1,21.13,21.67,23.82,24.26,27.7,28.09,28.52,31.68,32.14,39.76,40.44,40.72,41.02,41.31,41.69,58.8,59.42,60.09,60.63,61.76,62.2,62.65,81.29,81.83,82.36,83.1,92.01,92.55,93.22]:
 step(a,.062 if a in [39.76,40.44,62.2] else .036,rng.uniform(-.45,.45))
for a in [6.06,7.36,11.31,15.92,20.87,22.64,27.34,31.2,35.27,43.91,45.21,54.95,59.68,65.48,73.6,76.54,81.45,85.37,86.67,91.87]:
 hiss(a,.71,310,2100,.011 if a<60 else .007,.12)
for a,vol in [(31.71,.095),(32.01,.061),(32.21,.029),(49.68,.083)]:
 step(a,vol,.29);hiss(a,.073,790,3980,vol*.32,.29)
hiss(32.16,2.38,620,2130,.004,.26)
for a,b,vol in [(20.67,6.12,.014),(36.55,7.44,.023),(58.92,4,.013)]:
 t=np.arange(round(b*sr))/sr
 for f,pan in [(61,-.3),(62.2,.3),(122,.17),(184.6,-.26),(738,.16)]:
  put(a,vol*(61/f)**.65*np.sin(2*np.pi*f*t+.29*np.sin(t*2.7))*np.sin(np.pi*t/b)**2,pan)
for a in [21.37,24.91,39.8,41.33,59.19,64.04,69.6,75.2]:
 step(a,.064,0);step(a+.23,.034,0)
for i in range(2):
 for a in np.arange(93.7+.17*i,105,[.43,.395][i]):step(a,.044,i*.52-.26)
 for a in np.arange(80+2*i,105,.63):step(a,.026 if a<94 else .054,i*.68-.34)
cue(4,84.6,105,14,.146,4.2,2.45)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-7200:]*=np.linspace(1,0,7200)[:,None]
x*=min(1,.95/abs(x).max());x.tofile(d/'mix.raw')
print(x.shape,np.std(x),abs(x).max())
