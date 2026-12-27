import os
from pathlib import Path
import numpy as np,subprocess as sp,json
from scipy.signal import butter,sosfilt
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
version=os.environ.get('REJET','58')
d=root/('.v'+version);src=root/'Lukso-V5.7-Villageois-EN.mp4'
sr=48000;N=1641*2000
x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',src,'-map','0:a','-ar',str(sr),'-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)[:N].copy()
rng=np.random.default_rng(358)
def time(d):return np.arange(int(sr*d))/sr
def put(at,s,pan=0):
 i=round(at*sr);x[i:i+len(s)]+=s[:,None]*np.array([1-pan,1+pan])
def hiss(at,d,lo,hi,vol,pan=0):
 t=time(d);y=sosfilt(butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(t)))
 put(at,y/np.std(y)*vol*np.sin(np.pi*t/d)**2,pan)
def hit(at,v):
 t=time(.72);put(at,v*np.sin(2*np.pi*(44*t+1.4*(1-np.exp(-21*t))))*np.exp(-8*t)*np.minimum(120*t,1))
def tread(at,pan):
 hit(at,.047);hiss(at,.13,260,1500,.019,pan);hiss(at+.033,.21,900,5200,.006,pan)
for at in [8.58,27.88]:
 t=time(3.35);env=np.sin(t*np.pi/3.35)**2
 for f,sign in [(62,-1),(63.4,1),(124,1),(186,-1),(744,1),(753,-1)]:
  put(at-.87,.031*env*(62/f)**.65*np.sin(2*np.pi*(f*t+sign*.91*t*t)),sign*.39)
 hiss(at-1.08,1.08,265,2800,.016);hit(at,.19);hit(at+.21,.093)
 hiss(at+.99,.32,550,3400,.028,-.22);hiss(at+1.23,.52,1150,4800,.009,-.15)
for at in [10.08,10.43,10.68,11.02,11.48,28.76,29.24,29.71,44.22,44.69,45.16,45.64,50.77,51.25,52.12,52.72,53.27,53.74,54.2,54.73,55.23,55.72,56.21,56.66,57.16,57.65]:
 tread(at,rng.uniform(-.42,.42))
for at in [12.87,14.24,15.95,30.82,33.47,36.16]:
 hiss(at,.54,450,2350,.008,rng.uniform(-.65,.65))
hiss(45.33,.68,640,3800,.009)
x*=min(1,.95/np.abs(x).max())
(d/'mix.raw').write_bytes(x.astype('<f4').tobytes())
rows=json.loads((d/'scenes.json').read_text())
out=root/('Lukso-V5.'+version[1:]+'-Villageois-EN.mp4')
with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','24','-i','pipe:0','-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-c:v','libx264','-crf','17','-preset','veryfast','-c:a','aac','-b:a','192k','-movflags','+faststart',out],stdin=sp.PIPE) as enc:
 for r in rows+[None]:
  args=['-r','24','-i',d/(r['ref']+'.h264')] if r else ['-i',src,'-vf','trim=start_frame=1390:end_frame=1641']
  sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
 enc.stdin.close()
 assert enc.wait()==0
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',out]))['streams']
print([(s['duration'],s['nb_frames']) for s in info])
assert int(info[0]['nb_frames'])==1641 and abs(float(info[0]['duration'])-float(info[1]['duration']))<.03
