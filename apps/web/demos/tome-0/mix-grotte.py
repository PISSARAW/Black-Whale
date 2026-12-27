from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v514';sr=48000;N=415*sr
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
for c in [(6,39,95,0,.134,6,5),(4,95,119,8,.148,2,4),(1,137,165,11,.17,3,3),(5,167,223,1,.194,4,5),(4,224,246,31,.147,3,3),(5,249,277,59,.165,3,6),(3,323,361,9,.176,4,6),(17,389,414.9,1,.176,4,3)]:cue(*c)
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

for i in range(0,415,4):
 hiss(i,min(8,415-i),105,800,.0018,.04)
 hiss(i,min(7,415-i),1450,4100,.00062,-.13)
for a,b,p,c in [(.25,4,-.14,.63),(6,12,-.07,.63),(15,17,.14,.44),(26.6,40,.22,.46),(27.5,43,-.23,.42),(81.8,87,.23,.47),(145,149,.14,.47),(151,154.9,-.15,.42),(381,385,-.17,.46),(388,392,-.21,.42),(411.65,414.8,-.25,.37)]+[(j+k,j+8,p,c) for j in [155,225,249,370] for k,p,c in [(0,-.25,.42),(.18,.21,.475)]]:
 for at in np.arange(a,b,c):step(at,.024*(1+.19*np.sin(at*5)),p)
for at in [13.5,13.67,237.54]:step(at,.106 if at==13.5 else .052,-.15)
for at in [13.23,13.53,43.8,46,51,58,66,84,86,96,108,115,123,129,136,149,164,169,174,181,231,236.9,241,245,261,283,327,334,344,351,379,386,400]:
 hiss(at,.64,330,3100,.0084)
for at in [83.9,84.43,89.83,90.34,91.13]:
 hiss(at,.43,530,3200,.008,.17)
 t=np.arange(7000)/sr
 put(at+.12,.013*np.sin(2*np.pi*(388*t+900*t*t))*np.exp(-30*t),.16)
for at in [193.6,201,207,213,218.8,257.24,265,281.6,324,349,354,361,365,387,390,400.5,402.61,405]:
 hiss(at,.42,810,5900,.011,.1);hiss(at+.09,.38,280,1850,.011)
for at in [269.2,270.8,272.3,273.5,274.5,275.4,276.15,276.8,277.41,277.9,278.36,278.8,279.19]:
 step(at,.018+(at-269)*.003,.55-(at-269)*.09)
step(281.93,.074,0)
x+=voice[:,None]
memory=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss','245.5','-t','26.75','-i',root/'Lukso-Cinema-V5.13-EN.mp4','-ar','48000','-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)[:round(26.75*sr)].copy()
memory[:4800]*=np.linspace(0,1,4800)[:,None];memory[-4800:]*=np.linspace(1,0,4800)[:,None]
x[295*sr:round(321.75*sr)]=memory

x[:4800]*=np.linspace(0,1,4800)[:,None];x[-12000:]*=np.linspace(1,0,12000)[:,None]
print('peak',abs(x).max(),'rms',np.sqrt(np.mean(x*x)))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
