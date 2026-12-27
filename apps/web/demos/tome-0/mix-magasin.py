from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v512';sr=48000;N=170*sr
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
for c in [(11,0,24,7,.25,1.3,4),(12,34,99,0,.18,4,5),(4,151.8,170,22,.24,3,2)]:cue(*c)
def put(at,y,pan=0):
 i=round(sr*at);x[i:i+len(y)]+=y[:,None]*np.array([1-pan,1+pan])
def hiss(at,dur,lo,hi,gain,pan=0):
 t=np.arange(round(sr*dur))/sr
 y=sosfilt(butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
 put(at,y/np.std(y)*gain*np.sin(np.pi*t/dur)**2,pan)
def step(a,g,pan):
 t=np.arange(12000)/sr
 put(a,g*np.sin(2*np.pi*(116*t-84*t*t))*np.exp(-22*t)*np.minimum(110*t,1),pan)
 hiss(a,.16,210,1770,g*.24,pan);hiss(a+.045,.21,900,5200,g*.084,pan)
for i in range(0,169,4):
 hiss(i,min(8,170-i),100,900,.0022,.03)
 hiss(i,min(7,170-i),1500,4400,.00063,-.21)
for a,b,p in [(12,16,.22),(23,26,.18),(27.3,29,.07),(30,31.5,-.05),(32.4,34,.16),(34.85,36.03,.12),(36.55,39.3,-.24),(43.5,45,.11),(47.6,49.8,.4),(51.6,53,-.34),(54.3,56,.41),(84.6,85.45,0),(88,89.8,-.25),(96.6,97.3,.16),(112.3,113.3,-.13),(115,116.3,.08),(134,137,-.28),(138,140,.18),(139.7,148,.33),(140.7,150,.03),(141.6,151,-.36),(147,149,.4),(154,155.6,-.49)]:
 for j in np.arange(a,b,.39 if a==36.55 else .46):step(j,.033*(max(.12,1-(j-a)/7) if 139<a<142 else 1),p)
for a in [4.9,13,16.9,21.5,28,31,34.41,35.6,39.1,43.5,52.4,54.2,60,72.4,79,84.8,85.44,97.6,98.31,102.2,108.1,115.5,116.28,127,129.2,132.16,137,145,148,150,155,159]:
 hiss(a,.45,460,3700,.009)
step(34.67,.086,0);step(36.03,.12,.17);hiss(35.62,.45,1000,6200,.014)
def ring(a,hz,vol,p):
 t=np.arange(12800)/sr
 put(a,vol*(np.sin(6.283*hz*t)+.36*np.sin(6.283*hz*1.67*t))*np.exp(-22*t)*np.minimum(1200*t,1),p)
for a in [73.1,74,85.22,85.33,87.36,*np.arange(89.25,91.34,.14),98.43,98.56,151.87,154.6,157.4]:
 ring(a,rng.uniform(1260,2170),.022,.15)
for i in range(24):
 a=102.51+i*.13;hz=rng.uniform(2080,3770);p=.54*np.sin(i*2.4)
 for j,b in enumerate([0,.17,.266,.327]):ring(a+b,hz,.053*.59**j,p)
for a in np.arange(105.84,108.25,.085):ring(a,2290,.012*(108.32-a)/2.5,-.22)
ring(108.31,2930,.034,-.2)
for a in np.arange(148.2,150.5,.16):
 hiss(a,.17,200,1250,.008,-.36);ring(a,785,.009,-.37)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-12000:]*=np.linspace(1,0,12000)[:,None]
print('peak',abs(x).max(),'rms',np.sqrt(np.mean(x*x)))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
