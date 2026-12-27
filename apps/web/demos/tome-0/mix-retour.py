from pathlib import Path
import json
import numpy as np,subprocess as sp
from scipy.signal import butter,sosfilt,resample_poly
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=root/'.v518';sr=48000;N=128*sr+6676*1000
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
rows=json.loads((d/'duel/scenes.json').read_text())
clock=np.concatenate([r['finale'] for r in rows])
def hit(t):return 128+np.searchsorted(clock,t)/48
for c in [(11,1,29,39,.2,2,4),(9,35,73,11,.16,4,5),(12,76,96.9,6,.22,2,2),(13,128,hit(63.5),4,.26,2,.65),(4,hit(123),N/sr,14,.14,3,3)]:cue(*c)
for i in range(0,265,3):hiss(i,5.9,145,920,.0028,.23*(-1)**i)
for start,end in [(0,29.8),(30,39),(54,57),(64,78),(85,90),(95,97),(99,100.2),(108,111)]:
 for j,dt in enumerate([.405,.37]):
  for a in np.arange(start+.16*j,end,dt):step(a,.041 if not j else .032,.25*(-1)**j)
for t in np.arange(68.1,77,.71):
 step(t,.066,.45);step(t+.3,.051,.23)
for a in [1,3.8,43.6,45,46.8,48,50.7,91.3,96.8,104.5,107,111]:
 hiss(a,.68,440,3800,.013)
for a in [97,97.61,97.79,98.1]:step(a,.17,.1)
for a in [3.7,45.75,48.26,97.61,97.8,105.49]:
 t=np.arange(17280)/sr;put(a,.043*np.sin(2*np.pi*1336*t)*np.exp(-19*t),.15)
for a in [4.68,6,7.93,9,11.63,12.4,18.97,21,23,25.36,28.58,30.47,31.37,32.2,39.05,40.44,42,49,51.46,54,56.76,58.96,60.63,61.57,62.5,76.4,82.2,88]:
 q=hit(a);hiss(q-.23,.27,240,2560,.036)
 if a in [6,11.63,21,28.58,31.37,49,51.46,56.76,60.63]:continue
 t=np.arange(20500)/sr
 put(q,.29*np.sin(6.283*(61*t+1.6*(1-np.exp(-65*t))))*np.exp(-12*t)*np.minimum(400*t,1))
 hiss(q,.105,200,2300,.074)
for a in [9.78,13.16,26.35,26.62,27,33.23,43.32,63.37,76.69,83.15,91.23,116.62,118.88]:
 step(hit(a),.18,0);hiss(hit(a)-.06,.46,390,3100,.028)
for i,j in [(1,4),(6,9),(15,19),(21,26),(28,33),(35,39),(47,62),(70,74),(77,82),(90,94),(111,116.5),(132,141)]:
 for k,a in enumerate(np.arange(i,j,.44 if i<65 else .55)):step(hit(a),.052,.17*(-1)**k)
q=70
while q<115:
 step(hit(q),.09,0);step(hit(q+.21),.053,0);q+=1.17-.011*(q-70)
for f in [55,82.48,110.4,116.5,220,221.4]:
 t=np.arange(43*sr)/sr
 put(hit(72),np.sin(2*np.pi*f*t+.44*np.sin(4*t))*.009*np.clip(t/9,0,1)*np.clip((43-t)/1.5,0,1))
for q in [43.4,45,65,66.4,69.3,72,76.6,88.3,90,92,95,98,101,105,107,109,111,113,118,120,123,128,131]:
 hiss(hit(q),.67,410,1580,.012);hiss(hit(q)+.61,.54,750,2500,.006)
x[:len(voice)]+=voice[:,None]
def process(a,limit):
 role=a['role']
 x=np.load((root/".v42")/(a['id']+'.npy')).astype('d')
 x=sosfilt(butter(2,70,fs=24000,btype='highpass',output='sos'),x)
 i=np.where(abs(x)>.012*np.max(abs(x)))[0]
 x=x[max(0,i[0]-1200):i[-1]+2400]
 if role=='K':x=resample_poly(x,100,108)
 if len(x)>int(limit*24000):
  speed=len(x)/(limit*24000)*1.025
  x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-af',f'atempo={speed}','-f','f32le','-'],input=x.astype('<f4').tobytes()),'<f4').astype('d')
 x=x[:int(limit*24000)]
 x-=np.mean(x)
 level=np.sqrt(np.mean(x[x*x>np.max(x*x)*.001]**2))
 x=.79*np.tanh(x*(.145 if a['lang']=='english' else .115)/level)
 x[:300]*=np.linspace(0,1,300);x[-540:]*=np.linspace(1,0,540)
 return x
y=process(dict(id='P48.01_0',role='P',lang='english'),142/24)
put(hit(115)+28/24,resample_poly(y,2,1))
x[:4800]*=np.linspace(0,1,4800)[:,None];x[-7200:]*=np.linspace(1,0,7200)[:,None]
print(len(x),abs(x).max(),np.std(x))
x*=min(1,.95/abs(x).max())
x.tofile(d/'mix.raw')
