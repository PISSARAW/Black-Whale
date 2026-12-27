import os,json,sys,subprocess as sp
from pathlib import Path
D=Path(os.environ['FILM_DIR'])
Y=D.parent/'.v5'
shots=json.loads((Y/'scenes.json').read_text())[2:25]
# Longer holds for the kneel, first approach and landing. Fast reversals elsewhere.
lengths=[98,53,64,78,56,48,59,80,73,71,52,84,54,93,80,88,87,73,68,65,68,75,92]
continuity=D.name==".v56"
limbs=continuity or D.name==".v55"
staging=limbs or D.name==".v54"
if staging:
 for i,n in {0:182,5:132,6:72,10:93,12:108,13:110,16:116,22:148}.items():lengths[i]=n
for r,n in zip(shots,lengths,strict=True):
 r.update(span=r['n'],n=n,duel=True,weight=D.name in (".v52",".v53",".v54",".v55",".v56"),choreo=staging or D.name==".v53",staging=staging,limbs=limbs,continuity=continuity,dialogue={},fps=48)
after=json.loads((Y/'scenes.json').read_text())[25:] if staging else []
for r in after:
 r.update(span=r['n'],n=2*r['n'],duel=True,weight=True,choreo=True,staging=True,limbs=limbs,continuity=continuity,fps=48)
 r['dialogue']={k:[item for item in values for _ in range(2)] for k,values in (r.get('dialogue') or {}).items()}
if continuity:
 offset=0
 for r in shots+after:
  r['offset']=offset
  offset+=r['n']
(D/'scenes.json').write_text(json.dumps(shots+after))
print(sum(lengths)/48)
if sys.argv[1]=='export':
 import re, numpy as np
 from scipy.signal import butter,sosfilt
 from scipy.io.wavfile import read,write
 sr=48000
 N=sum(lengths)
 rng=np.random.default_rng(42)
 def now(t):
  f=t*24
  return sum(r['n']*np.clip((f-r['clock'])/r['span'],0,1) for r in shots)/48
 def time(d):return np.arange(round(sr*d))/sr
 y=np.zeros((N*1000,2),'f')
 def put(at,x,pan=0):
  i=int(round(at*sr));x=x[:len(y)-i]
  y[i:i+len(x)]+=(x[:,None] if x.ndim==1 else x)*np.array([1-pan,1+pan])
 def band(t,lo,hi):
  x=sosfilt(butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
  return x/np.std(x)
 def brush(at,d,lo,hi,gain,pan=0):
  t=time(d);put(at,gain*band(t,lo,hi)*np.sin(np.pi*t/d)**2,pan)
 def knock(at,g,base=69,pan=0):
  t=time(.38);put(at,g*np.minimum(t*530,1)*(.79*np.sin(6.283*(base*t+1.55*(1-np.exp(-66*t))))*np.exp(-14*t)+.43*band(t,130,2000)*np.exp(-31*t)),pan)
 def cue(track,at,end,src,gain):
  f=next((D.parents[2]/'Musique/Kurta Clan').glob('%02d*'%track))
  x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(src),'-i',f,'-t',str(end-at),'-ar',str(sr),'-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)
  t=time(end-at)[:len(x)]
  put(at,x*(np.clip(np.minimum(t/.34,(end-at-t)/.55),0,1)*gain/np.std(x))[:,None])
 cue(13,0,now(35.6),3,.064)
 cue(3,now(35),now(46.4),29,.045)
 cue(13,now(46),now(66),53,.071)
 for j in np.arange(0,now(66),2):brush(j,3.8,130,940,.003)
 events=re.findall(r"\[([\d.]+),'([BKRL])',(-?1),[.\d]+,'(\w+)'\]",Path('duel-v51.js').read_text())
 assert len(events)==25
 for mark,actor,side,kind in events:
  t=now(float(mark));pan=float(side)*.22
  brush(t-.18,.235,210,3100,.043,pan)
  if kind in ('duck','slip'):continue
  knock(t,{'check':.12,'hit':.26,'block':.19,'drive':.31,'break':.4}[kind],98 if kind=='block' else 59,pan)
  if kind=='break':knock(t+.065,.12,48,-pan)
 for t in (9.78,13.2,26,26.35,26.92,33.35,43.52,63.53):
  knock(now(t),.25);brush(now(t)-.05,.34,420,3400,.031)
 for start,end in [(1.52 if staging else 0,3.6),(5,13),(15,26),(28,33.2),(35,43.5),(46,63.6)]:
  for i,t in enumerate(np.arange(now(start)+.14,now(end),.275)):
   knock(t,.051,105,.17*(-1)**i);brush(t,.11,720,5100,.012)
 if staging or D.name=='.v53':
  brush(now(12.4)-.19,.37,140,1300,.061,-.26)
  brush(now(15.68)-.18,.32,250,2600,.066,.32)
  brush(now(32.2)-.24,.32,170,1700,.068,.21)
  knock(now(40.73),.15,112)
  brush(now(43.66),.48,360,2600,.036)
 if staging:
  for t,pan in [(.72,-.35),(13.36,.33),(34.85,0)]:
   brush(now(t)-.12,.28,310,2300,.033,pan)
  for t,pan in [(1.58,-.35),(2.32,-.24),(14.24,.39),(14.78,.26),(35.64,0),(36.55,0),(43.58,.36),(44.42,.24),(63.4,-.23)]:
   knock(now(t),.086,102,pan)
   brush(now(t),.18,600,3100,.019,pan)
 rate,old=read(Y/'scarlet.wav')
 assert rate==sr
 tail=old[66*sr:].copy()
 tail[:sr//3]=(tail[:sr//3]*np.linspace(0,1,sr//3)[:,None]).astype('int16')
 write(D/'mix.wav',sr,np.concatenate([(np.clip(y,-.995,.995)*32767).astype('<i2'),tail]))
 print('peak',abs(y).max(),'impact times',[round(now(float(e[0])),2) for e in events if e[-1]=='break'])
 if staging:
  # Both parts use a single clock. Mux the shot streams directly to keep
  # transitions frame-exact and avoid two more full-resolution intermediates.
  for name,seq in [('Duels',shots),('Scarlet',shots+after)]:
   out=D.parent/(('Lukso-V5.6-' if continuity else 'Lukso-V5.5-' if limbs else 'Lukso-V5.4-')+name+'-EN.mp4')
   with sp.Popen(['cat',*[D/(r['ref']+'.h264') for r in seq]],stdout=sp.PIPE) as stream:
    sp.run(['ffmpeg','-y','-v','error','-r','48','-f','h264','-i','pipe:0','-i',D/'mix.wav','-t',str(sum(r['n'] for r in seq)/48),'-map','0:v','-map','1:a','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',out],stdin=stream.stdout,check=True)
    assert stream.wait()==0
   print(out)
  sys.exit(0)
 def video(folder,seq,rate,name):
  with sp.Popen(['cat',*[folder/(s['ref']+'.h264') for s in seq]],stdout=sp.PIPE) as stream:
   sp.run(['ffmpeg','-v','error','-y','-r',str(rate),'-f','h264','-i','pipe:0','-c:v','copy','-video_track_timescale','48000',D/name],stdin=stream.stdout,check=True)
   assert stream.wait()==0
 video(D,shots,48,'action.mp4')
 video(Y,json.loads((Y/'scenes.json').read_text())[25:],24,'tail.mp4')
 (D/'cut.txt').write_text(f'file action.mp4\nduration {N/48}\nfile tail.mp4\n')
 for name,src,dur in [('Duels',['-i',D/'action.mp4'],N/48),('Scarlet',['-f','concat','-safe','0','-i',D/'cut.txt'],N/48+75)]:
  out=D.parent/(('Lukso-V5.3-' if D.name=='.v53' else 'Lukso-V5.2-' if D.name=='.v52' else 'Lukso-V5.1-')+name+'-EN.mp4')
  sp.run(['ffmpeg','-y','-v','error',*src,'-i',D/'mix.wav','-t',str(dur),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
  print(out)
