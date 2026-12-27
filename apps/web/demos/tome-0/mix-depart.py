from pathlib import Path
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v511';sr=48000;N=126*sr
rng=np.random.default_rng(511)
x=np.zeros((N,2),dtype='f')
voice=resample_poly(np.load(d/'voice.npy'),2,1)
duck=np.ones(N)
for a,b in [(18.2,19.55),(26,27.16),(36,36.61),(44,46.67),(51,53.21),(56,57.15),(63,64.68),(69.79,72.72),(74.416,76.61),(81.79,82.62)]:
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
for c in [(1,.48,17.4,41,.29,2.4,3.8),(2,16.3,34.4,7,.23,3.4,3.7),(4,35.6,61.9,31,.24,2.1,4.7),(17,60.9,69.3,12,.16,2.4,4.8),(9,88.4,103.3,22,.29,3.2,3.35),(3,101.4,114.3,31,.34,2.9,3.7),(17,111.7,122.4,85,.27,2.4,4.8)]:cue(*c)
def put(at,y,pan=0):
 i=round(sr*at);x[i:i+len(y)]+=y[:,None]*np.array([1-pan,1+pan])
def hiss(at,dur,lo,hi,gain,pan=0):
 t=np.arange(round(sr*dur))/sr
 y=sosfilt(butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
 put(at,y/np.std(y)*gain*np.sin(np.pi*t/dur)**2,pan)
for i in range(-1,31):
 a=max(0,i*4);hiss(a,min(8,126-a),162,1200,.0028,rng.uniform(-.6,.6));hiss(a,min(6,126-a),1600,5400,.00095,rng.uniform(-.54,.54))
for a in [1.12,3,11.3,14,31.8,39,48.2,58.8,86.9,92.2,113.1,118.6,123.4]:
 for j in range(3):
  t=np.arange(6600)/sr
  put(a+.205*j,.007*np.sin(2*np.pi*((2760-90*j)*t-2670*t*t+4*np.sin(48*t)))*np.sin(np.pi*t/t[-1])**2,.49*np.sin(a))
for a in [4.8,5.92,6.65,7.88,10.22,10.64,23.5,24.27,26.8,29.3,30.4,51.39,59.15,84.8,85.6,91.46,92.72,94.14,95.3,96,97.61,99.55,104.1,117.7]:
 hiss(a,.33,520,3200,.0068,-.25)
def step(a,g,pan):
 t=np.arange(12000)/sr
 put(a,g*np.sin(2*np.pi*(116*t-84*t*t))*np.exp(-22*t)*np.minimum(110*t,1),pan)
 hiss(a,.16,210,1770,g*.24,pan);hiss(a+.045,.21,900,5200,g*.084,pan)
for a,b in [(12,15),(20,22.9),(32,35.5),(36.55,42),(62.2,63.4),(84,85),(87,91.6),(93.6,95),(98,100),(118.4,125.5)]:
 for j in np.arange(a,b,.46):step(j,.029 if a<118 else .017,rng.uniform(-.32,.32))
for j in range(1,45):
 a=np.interp(1.58+.54*j,[1.58,3.3,7.45,12.12,20.2,26],[101,104,108,111,115,118])
 step(a,.068*np.clip((118-a)/6,.08,1),-.28+.032*(a-101))
x+=voice[:,None]
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-12000:]*=np.linspace(1,0,12000)[:,None]
print('peak',abs(x).max(),'rms',np.sqrt(np.mean(x*x)))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
