from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v516';sr=48000;N=355*sr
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
for c in [(1,22,54,10,.17,4,5),(9,50,91,0,.19,4,5),(4,89,116,8,.154,3,3),(9,117,166,43,.23,4,7),(4,226,257,34,.123,7,5),(3,255,285,8,.17,4,4),(9,281,326,128,.216,5,7)]:cue(*c)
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


for i in range(0,355,4):
 hiss(i,min(8,355-i),105,800,.0017 if 170<i<253 else .0026,.21*np.sin(i))
 hiss(i,min(7,355-i),1450,4100,.00091,-.13)
for a in [1.32,7,17,28,42,51,57,72,83,89,108,119,150,258,263,288,315,321,345]:
 for j in range(3):
  t=np.arange(7200)/sr
  put(a+.205*j,.006*np.sin(2*np.pi*((2760-90*j)*t-2670*t*t+4*np.sin(48*t)))*np.sin(np.pi*t/t[-1])**2,.49*np.sin(a))
hiss(72,29,270,2400,.008,.45)
hiss(115,43,78,970,.009)
def ramp(t,a,b):
 q=np.clip((t-a)/(b-a),0,1)
 return q*q*(3-2*q)
t=(np.arange(322*120)+.5)/120
speed=ramp(t,28,34)*(1.26+.2*np.sin(t*.24)+2.32*(ramp(t,121,126)-ramp(t,144,151))-.41*ramp(t,155,173)+.38*ramp(t,255,269))*(1-ramp(t,314,321))
dist=np.cumsum(speed)/120
for j,stride in enumerate([1.48,1.36]):
 for i in np.where(np.diff(np.floor(2*(dist/stride+j*.32)))>0)[0]:
  a=t[i]
  if 194<a<219:continue
  g=(.019 if j else .036)*(.85+.26*rng.random())*(.52 if 172<a<252 else 1)
  step(a,g,.32 if j else -.21)
  if i%4==0:hiss(a+.063,.19,280,1740,.003,0)
for a in [3.7,4.6,5.5,6.32,7.6,79.8,94.6,132.54,133.21,166,193,201,206,221,258,323,328,335,336,343]:hiss(a,.65,450,3820,.008)
for a in [194.4,195,195.55,196,196.6,197.37,197.6,197.73,197.92,198.24,199.03,200.3,201.45,206.72,207.02,207.27,324.89,330.89]:step(a,.039,.19*np.cos(a))
hiss(197.18,1.87,170,3910,.021)
hiss(206.4,8.2,67,880,.019)
hiss(269,10,78,1620,.013,.32)
t=np.arange(10*sr)/sr
put(269,.017*np.sin(2*np.pi*(116*t-3*t*t))*np.sin(.1*np.pi*t)**4,.33)
for a,b,pan in [(325,344,-.27),(331,347,.13),(348,354.7,-.21),(347.4,354.7,.18),(324,333,.4)]:
 for i in np.arange(a,b,.49):step(i,.014,pan)
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None]
x[-4800:]*=np.linspace(1,0,4800)[:,None]
print(np.max(abs(x)),x.shape)
x*=min(1,.95/np.max(abs(x)))
x.tofile(d/'mix.raw')
