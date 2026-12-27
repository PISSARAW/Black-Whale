from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v513';sr=48000;N=240*sr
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
for c in [(3,.1,12,2,.22,1.8,3),(1,10,42,12,.205,2,3),(3,43,69,29,.244,2,4),(4,67,81,8,.192,2,3),(1,82,102,36,.18,2,4),(3,101,114,10,.21,2.4,4),(3,132,147,31,.154,1,1.4),(3,212,223,13,.22,1.8,3),(2,235.6,240,28,.125,1.8,2.3)]:cue(*c)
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
for i in range(0,239,4):
 hiss(i,min(8,240-i),105,800,.0017,.04)
 hiss(i,min(7,240-i),1450,4100,.00062,-.13)
for a,b,p in [(12,15,-.4),(24.5,27.7,.32),(42,45,.32),(55,58,-.34),(67,77.9,-.15),(67.2,77.8,.26),(98,108,-.14),(98.18,108,.25),(110.8,114,-.13),(119.5,125.3,-.25),(131,132,-.13),(148.9,152.6,-.19),(170,172,-.2),(178,181,-.15),(198,201.7,-.19),(209,211,-.17)]:
 for j in np.arange(a,b,.44):step(j,.021 if a<117 else .029,p)
for a in [3,10.7,12.6,17,25,28.5,34.7,38,44,49,54,60,65,84.6,90.4,92.4,93.3,96,106.7,112,115,128,131.3,146.6,148.6,164,169,179,187,190,196,202,210,217.4,220,227,233]:
 hiss(a,.54,480,3100,.0063)
for a in [56.35,57.66,78.24,79.8,125.5,127.4,151,153.4,156.2,174.8,176,200,202.1,204.7,218.8]:
 hiss(a,.52,850,5900,.0105,.12);hiss(a+.1,.44,280,1850,.011)
for a,b in [(60.95,64.9),(82.55,84),(132,145.5)]:
 for j in np.arange(a,b,.104):
  hiss(j,rng.uniform(.064,.145),1400,6900,rng.uniform(.004,.016),.11)
for a in [60.91,65.94,82.48,84.7,127.57,131.99,146.74,175.8,189.88]:
 step(a,.017,.23);hiss(a,.052,2200,6400,.022)
for a in [5,28,40,67,71,79,89,99,104,111,118,162,183,219,228]:
 for j in range(3):
  t=np.arange(6600)/sr
  put(a+.205*j,.004*np.sin(2*np.pi*((2760-90*j)*t-2670*t*t+4*np.sin(48*t)))*np.sin(np.pi*t/t[-1])**2,.49*np.sin(a))
for a in [28.63,39.82]:
 t=np.arange(13100)/sr;put(a,.015*np.sin(2*np.pi*1330*t)*np.exp(-15*t),.27)
hiss(113.8,1.24,340,1750,.007)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-12000:]*=np.linspace(1,0,12000)[:,None]
print('peak',abs(x).max(),'rms',np.sqrt(np.mean(x*x)))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
