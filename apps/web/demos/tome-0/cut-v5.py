from pathlib import Path
import os,json,sys
D=Path(os.environ['FILM_DIR'])
X=D.parent/'.v42'
read=lambda f:json.loads(f.read_text())
rows=read(X/'list.json')
def frame(key):return sum(r['n'] for r in rows[:next(i for i,r in enumerate(rows) if r['ref']==key)])
a,b=frame('P44.01'),frame('P48.02')
# Times in seconds. Every shot shares the same world clock, including reactions.
cuts=[0,3,5.5,8,11,13,15,18,21,24,27,30,33,35,39,42,45,48,51,54,57,60,63,66,70,74,77,80,83,86,90,93,96,99,102,105,109,112,115,118,121,125,129,133,137,141]
N=cuts[-1]*24
stop=115*24
track=read(X/'tracks.json')['P48.01']['P']
voice=[0]*stop+track+[0]*N
scenes=[dict(ref='P45.V5-%02d'%i,base='P44.01',n=int((e-s)*24),clock=int(s*24),fight=0,v5=True,v4=True,v41=True,v34=True,reel=True,en=True,caption='',retake=True,dialogue={'P':voice[int(s*24):int(e*24)]}) for i,(s,e) in enumerate(zip(cuts,cuts[1:]))]
pre=[dict(r,blockade=True,clock=0 if r['ref']=='P39.01' else 143) for r in rows if r['ref'] in ('P39.01','P39.02')]
(D/'scenes.json').write_text(json.dumps(pre+scenes))
import subprocess as sp,re
old=D.parent/'Lukso-Cinema-V4.2-EN.mp4'
def run(*args):
 sp.run(['ffmpeg','-hide_banner','-v','error','-y',*args],check=True)
if sys.argv[1]=='mix':
 import numpy as np
 from scipy.signal import butter,sosfilt,resample_poly
 from scipy.io.wavfile import write
 from textwrap import dedent
 root=X
 code=Path('dub-lukso.py').read_text()
 exec(dedent(code[code.index(' def process(a,limit)'):code.index(' tracks={};timeline')]))
 rng=np.random.default_rng(515)
 sr=48000
 def clock(d):return np.arange(round(sr*d))/sr
 y=np.zeros((N*2000,2),'f')
 def put(at,x,pan=0):
  i=round(at*sr);x=x[:len(y)-i]
  if x.ndim==1:x=x[:,None]
  y[i:i+len(x)]+=x*np.array([1-pan,1+pan])
 def band(d,l,h):
  x=sosfilt(butter(2,[l,h],fs=sr,btype='bandpass',output='sos'),rng.normal(size=round(d*sr)))
  return x/np.std(x)
 def cue(k,at,end,src,gain,fade=1.5):
  path=next((D.parents[2]/'Musique/Kurta Clan').glob('%02d*'%k))
  x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(src),'-i',path,'-t',str(end-at),'-ar',str(sr),'-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)
  t=clock(end-at)[:len(x)]
  put(at,x*(np.minimum(1,np.minimum(t/.75,(end-at-t)/fade))*gain/np.std(x))[:,None])
 cue(13,0,35,3,.064,1.4)
 cue(3,35,48,28,.044)
 cue(13,47,66.4,49,.075,.33)
 cue(18,73,90,54,.034,3)
 cue(4,125,140.8,12,.029,3.8)
 # Scarlet. Detuned string cluster, uneven pulse and a four-note, broken celesta figure.
 for i,f in enumerate([55,82.48,110.4,116.5,220,221.4,466.16,659.3]):
  t=clock(44)
  e=np.clip(t/(4+i*3),0,1)*np.clip((44-t)/.8,0,1)
  put(71.8,np.sin(2*np.pi*f*t+.44*np.sin(4*t+i))*e*(.015+.009*np.sin(1.7*t+i))/(1+i*.36),(-1)**i*.4)
 for j,f in enumerate([659.25,622.25,440,415.3,659.25,622.25,440]):
  t=clock(4);put([77,78.5,80,85,97,98.5,100][j],.021*(np.sin(6.283*f*t)+.18*np.sin(6.283*f*2.013*t))*np.exp(-1.45*t)*np.minimum(1,t*125),.29)
 def thud(at,vol,pan=0):
  t=clock(.42);put(at,vol*np.minimum(t*400,1)*(.73*np.sin(6.283*(61*t+1.5*(1-np.exp(-65*t))))*np.exp(-12*t)+.38*band(.42,130,1650)*np.exp(-24*t)),pan)
 def air(at,d,lo,hi,vol,pan=0):
  t=clock(d);put(at,vol*band(d,lo,hi)*np.sin(np.pi*t/d)**2,pan)
 for j in range(0,141,3):
  air(j-0 if j else 0,5,170,960,.003,(-1)**j*.45)
 for k in [6,9,12.4,19,21,23,26,32.2,39,42,49,54,59,62.5,76.4,82.2,88]:
  air(k-.32,.38,260,2800,.054);thud(k,.32 if k not in (6,21,49) else .08)
 for k in [9.78,13.16,26.35,26.62,27,33.23,43.32,63.37,76.69,83.15,116.62,118.88]:
  thud(k,.23);air(k-.1,.49,400,3100,.033)
 for start,end,step in [(0,4,.48),(5,13,.37),(15,19,.35),(19,26,.38),(28,33,.31),(34,39,.63),(40,43,.37),(46,62,.36),(65,67,.63),(70,74,.81),(77,82,.57),(90,94,.48),(111,116.55,.32),(129,136,.75)]:
  for i,q in enumerate(np.arange(start,end,step)):
   thud(q,.086,(-1)**i*.18);air(q-.01 if q else q,.18,850,5600,.018)
 q=70
 while q<115:
  thud(q,.12);thud(q+.21,.066);q+=1.17-.011*(q-70)
 for q in [43.4,45,65,66.4,69.3,72,76.6,88.3,90,92,95,98,101,105,107,109,111,113,118,120,123,128,131]:
  air(q,.67,410,1580,.012);air(q+.61,.54,750,2500,.006)
 x=process(next(z for z in read(X/'lines.json') if z['key']=='P48.01'),142/24)
 put(115+28/24,resample_poly(x,2,1))
 put(115+28/24+.11,resample_poly(x,2,1)*.075,.3)
 # Hinge, shutter catch and the small brass harness rings.
 air(90,.62,260,630,.026,-.45);thud(91.23,.12,-.45)
 for at in [24.5,26.35,27.08,88.18]:
  t=clock(.65);put(at,.019*np.sin(6.283*1680*t)*np.exp(-8*t)*np.minimum(1,t*280),.46)
 tag=np.zeros((sr*9,2),'f')
 for i,f in enumerate([659.25,622.25,440,415.3]):
  t=clock(4);j=int(i*sr*1.5)
  tag[j:j+len(t)]+=(.018*(np.sin(6.283*f*t)+.18*np.sin(6.283*f*2.013*t))*np.exp(-1.45*t)*np.minimum(1,t*125))[:,None]
 write(D/'echo.wav',sr,(tag*32767).astype('<i2'))
 y[-24000:]*=np.linspace(1,0,24000)[:,None]
 write(D/'scarlet.wav',sr,(np.clip(y,-.995,.995)*32767).astype('<i2'))
 print('frames',a,b,N,'mix peak',abs(y).max())
if sys.argv[1]=='export':
 delta=N-(b-a)
 chapters=re.sub(r'(START|END)=(\d+)',lambda m:m[1]+'='+str(int(m[2])+(delta if int(m[2])>=b else 0)),(X/'src/chapters.txt').read_text())
 (D/'chapters.txt').write_text(chapters)
 files=[D/(r['ref']+'.h264') for r in scenes]
 assert all(p.exists() for p in files)
 def original(r):
  return next(d/(r['ref']+'.h264') for d in (D,X,D.parent/'.v41') if (d/(r['ref']+'.h264')).exists())
 start=next(i for i,r in enumerate(rows) if r['ref']=='P44.01')
 end=next(i for i,r in enumerate(rows) if r['ref']=='P48.02')
 def mux(seq,out,*audio):
  with sp.Popen(['cat',*seq],stdout=sp.PIPE) as stream:
   sp.run(['ffmpeg','-v','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0',*audio,'-c:v','copy','-c:a','aac','-b:a','192k','-metadata:s:a:0','language=eng','-movflags','+faststart',out],stdin=stream.stdout,check=True)
   assert stream.wait()==0
 mux(files,D.parent/'Lukso-V5-Scarlet-EN.mp4','-i',D/'scarlet.wav')
 (D/'final.json').write_text(json.dumps([*rows[:start],*scenes,*rows[end:]]))
 echoDelay=(frame('P63.03-A')+delta)*2000
 out=D.parent/'Lukso-Cinema-V5-EN.mp4'
 mux([*map(original,rows[:start]),*files,*map(original,rows[end:])],D/'assembly.mp4','-i',old,'-i',D/'scarlet.wav','-i',D/'chapters.txt','-i',D/'echo.wav','-filter_complex',f'[1:a]atrim=end_sample={a*2000},afade=t=out:st={a/24-.18}:d=0.18,asetpts=PTS-STARTPTS[x];[1:a]atrim=start_sample={b*2000},asetpts=PTS-STARTPTS,afade=t=in:d=0.12[z];[x][2:a][z]concat=n=3:v=0:a=1[full];[4:a]adelay={echoDelay}S:all=1[tag];[full][tag]amix=inputs=2:duration=first:normalize=0[m]','-map','0:v','-map','[m]','-map_chapters','3','-metadata','title=Lukso · V5 · Scarlet')
 m=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',D/'assembly.mp4']))['streams']
 assert int(m[0]['nb_frames'])==43345+delta and abs(float(m[0]['duration'])-float(m[1]['duration']))<.03
 (D/'assembly.mp4').replace(out);print(out,a,b,delta,m[0]['duration'])
