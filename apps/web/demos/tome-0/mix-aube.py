from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v515';sr=48000;N=216*sr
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
for c in [(1,9,47,1,.178,4,5),(4,44,80,2,.17,3,4),(3,79,115,3,.18,4,4),(4,116,137,42,.146,3,3),(9,139,174,3,.192,.45,4),(3,178,205,34,.137,5,7)]:cue(*c)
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


for i in range(0,216,4):
 hiss(i,min(8,216-i),105,800,.0024,.21*np.sin(i))
 hiss(i,min(7,216-i),1450,4100,.00091,-.13)
 if i>=108:
  hiss(i,min(8,216-i),280,1820,.006,.22)
  hiss(i,min(7,216-i),2200,6400,.002,-.1)
for a in [1.32,3.8,5.56,6.53,12,17,23,32,41,57,72,83,89,108,119,178,201]:
 for j in range(3):
  t=np.arange(7200)/sr
  put(a+.205*j,.006*np.sin(2*np.pi*((2760-90*j)*t-2670*t*t+4*np.sin(48*t)))*np.sin(np.pi*t/t[-1])**2,.49*np.sin(a))
for a,b,c,pan in [(13,21,.46,.3),(22,32,.355,-.22),(23,33,.38,.27),(39,48,.39,.2),(56,80,.44,-.21),(59,80,.39,.18),(80,95,.385,.24),(80,96,.43,-.23),(105,115,.42,-.19),(106,115,.385,.25),(115,120,.41,.17),(115,120,.44,-.16),(141,152,.39,.18),(141,153,.425,-.23),(163,170,.39,.18),(162,170,.42,-.23),(209,215,.46,.15)]:
 for j in np.arange(a,b,c):step(j,.017+.005*np.cos(j*2.7),pan)
step(90.97,.054,.21)
for a in [7.2,7.36,7.5,7.65,7.8,7.95,8.1]:hiss(a,.18,380,1350,.01)
for a in [10.5,13,22,25,30,36,39,47,52,54,64,71,79,87,89.7,91,99,102,108,115,121,125,133,135,138.9,141,152,157,164,168,173,191,199,211]:
 hiss(a,.57,440,3010,.006)
for a in [139.91,140.03,151.8,159.6,163.7,165.2,166.4,169,174,180,185,201,208]:
 hiss(a,.45,740,3600,.009,.18)
 t=np.arange(5600)/sr
 put(a,.013*np.sin(2*np.pi*(452*t+1120*t*t))*np.exp(-29*t),.16)
x+=voice[:,None]
x[-12000:]*=np.linspace(1,0,12000)[:,None]
with (d/'mix.raw').open('wb') as f:
 x.tofile(f)
 np.fromfile(root/'.v514/mix.raw',dtype='f',count=44*sr*2).tofile(f)
print('Peak',abs(x).max())
