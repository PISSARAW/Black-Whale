from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v520';sr=48000;N=280*sr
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
for a in range(0,279,4):
 hiss(a,7,160,1190,.003 if not 121<=a<148 else .0007,.29*(-1)**(a//4))
for a in [0,5,16,19,23,26,32,39,48,54,67,72,80,88,92,100,107,117,127,132,137,142,146,153,159,166,174,183,187,190,195,198,206,214,222,230,236,239,243,250,255,269,272]:
 hiss(a,.79,340,2700,.006,.15)
def ring(a,hz,g):
 t=np.arange(22320)/sr
 put(a,g*(np.sin(2*np.pi*hz*t)+.31*np.sin(2*np.pi*hz*2.39*t))*np.exp(-13*t)*np.minimum(1800*t,1))
for i,(stride,pan) in enumerate([(1.48,0),(1.36,-.43),(1.36,.44)]):
 def ramp(t,a,b):
  u=np.clip((t-a)/(b-a),0,1);return u*u*(3-2*u)
 t=np.arange(184*120)/120
 v=(1.36*(1-ramp(t,5,9))+ramp(t,23,29)*(1.43+.15*np.sin(t*.17)+1.08*(ramp(t,26,30)-ramp(t,33,38))))*(1-ramp(t,177,183))
 for a in t[1:][np.diff(np.floor((np.cumsum(v)/120/stride+i*.32)*2))>0]:
  if 44<a<49 or 121<a<148:continue
  step(a,(.033 if a<36 or 162<a<184 else .014)*(.61 if i else 1),pan)
for i in range(2):
 for a in list(np.arange(.12+i*.185,9,.42))+list(np.arange(188+i*4,196,.46))+list(np.arange(199+i*.18,204,.42)):step(a,.025,i*.54-.27)
for a,f,g in [(45.21,1670,.035),(81,992,.02),(88.8,1450,.017),(117.91,1880,.026),(130,1880,.073),(130.18,1890,.024),(137,1820,.018),(138.69,2120,.026),(142.53,1890,.021)]:ring(a,f,g)
for a in [225.96,226.18,226.64,227.43,228.18]:
 for i in range(7):
  for b in np.arange(a+rng.random()*.32,232,.41+i*.017):hiss(b,.064,540,4700,.009,rng.uniform(-.7,.7))
for a in [238.8,241.7,243.3,252.9,269.9]:hiss(a,.37,920,5800,.01)
cue(9,0,35,12,.162,2,7)
cue(3,49,80,7,.133,3,6)
cue(4,104,121,13,.131,3,2)
cue(4,136,170,30,.19,4,6)
cue(1,174,208,6,.189,5,6)
cue(2,225,249,18,.166,2,5)
cue(3,262,280,44,.12,4,4)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-7200:]*=np.linspace(1,0,7200)[:,None]
x*=min(1,.95/abs(x).max());x.tofile(d/'mix.raw')
print(x.shape,np.std(x),abs(x).max())
