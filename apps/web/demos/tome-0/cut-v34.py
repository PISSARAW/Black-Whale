"""Rebuild the middle reel. Keep uncut dialogue and continuous music within each sequence."""
from pathlib import Path
import numpy as np, os,json,re,subprocess as sp
r=Path(os.environ['FILM_DIR']); prev=r.parent/'.v33'; src=r/'src';src.mkdir(exist_ok=True)
shots=json.load(open(prev/'list.json')); lines=json.load(open(r/'lines.json'))
lengths=dict(x.split(':') for x in """28.03:84 30.01:134 30.01-A:86 31.01:97 31.02:59 31.06:100 32.01:102 32.04:33 32.05:65 33.03:96 33.07:43 34.06:51 34.07:32 35.02:28 35.03:62 35.04:49 36.04:78 37.01:92 37.02:60 37.04:67 37.07-A:44 38.01:93 38.03-A:119 39.01:71 40.05:67 41.02:38 41.03:20 41.05:43 41.06:31 41.07:23 42.01:19 42.02:27 42.03:53 43.02:25 44.01:26 44.02:15 45.01:21 45.02:27 46.01:34 46.02:46 47.03:38 48.02:67 50.01:54 51.02:58 51.04:81 51.06:29 51.07:42 52.01:85 53.01:54 53.03:84 53.04:40 53.05:110 53.06:146 54.07:105""".split())
old=new=0;marks={};edit=[];fight=0
for s in shots:
 k=s['ref'];n=s['n'];marks[old]=new
 a=dict(ref=k,base=s['base'],n=n,caption=s['caption'])
 if old+n>960*24 and old<1500*24:
  a['reel']=True
  group=[l for l in lines if l['key']==k]
  if group:
   span=max(int(np.ceil(len(np.load(r/(j['id']+'.npy')))/1000)) for j in group)
   a['n']=min(n,(span+(23 if len(group)>1 else 33))*len(group))
  else:a['n']=int(lengths[k[1:]])
  if 'P44.01'<=k<='P46.02':
   a.update(base='P44.01',fight=fight)
   fight+=a['n']
 edit.append(a);old+=n;new+=a['n']
marks[old]=new
(src/'list.json').write_text(json.dumps(edit))
print(old,new,fight,flush=True)
def remap(m):
 f=round(int(m[1])*24/1000);i=min(marks,key=lambda x:abs(x-f))
 assert abs(f-i)<2,(f,i)
 return str(round(marks[i]*1000/24))
(src/'chapters.txt').write_text(re.sub(r'(?<==)(\d{4,})(?=\n)',remap,re.sub('TIMEBASE=1/1000','TIMEBASE=1/1000',(prev/'src/chapters.txt').read_text())))
def decode(p):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','2','-ar','24000','-']),'<f4').reshape(-1,2)
bed=decode(prev/'src/music.m4a')
cuts=[0]+[sum(s['n'] for s in shots[:i]) for i,s in enumerate(shots) if s['ref'] in 'P26.07 P30.01 P32.01 P35.03 P38.01 P39.01 P41.01 P42.06 P43.02 P48.01 P51.01 P52.01 P53.05 P54.07 P54.01'.split()]+[old]
y=np.zeros((new*1000,2),'f')
for a,b in zip(cuts,cuts[1:]):
 start,end=marks[a]*1000,marks[b]*1000
 fade=7000 if a else 0
 piece=bed[a*1000-fade:a*1000+end-start].copy()
 if fade:
  w=np.linspace(0,1,fade)[:,None]
  piece[:fade]=piece[:fade]*w+y[start-fade:start]*(1-w)
 y[start-fade:end]=piece
rng=np.random.default_rng(42)
def sound(frame,kind):
 start=frame*1000;t=np.arange(7600)/24000
 noise=rng.standard_normal(len(t))
 if kind=='coin':
  wave=.035*(np.sin(13351*t)+.64*np.sin(20733*t))*np.exp(-22*t)
 elif kind=='swish':
  wave=.18*np.convolve(noise,np.ones(19)/19,'same')*np.sin(np.pi*t/.316)**4
 else:
  wave=(.24*np.sin(2*np.pi*(116*t-116*t*t))+.14*np.convolve(noise,np.ones(7)/7,'same'))*np.exp(-21*t)
  if kind=='step':wave*=.28
 y[start:start+len(t)]+=wave[:,None]*np.minimum(1,t[:,None]*900)
f=0
for s in edit:
 k=s['ref']
 if k=='P35.03':
  for j in (15,18,22,25,31,40,47):sound(f+j,'coin')
 if k=='P44.01':
  for j in (3,9,15,49,60,106,115,126,135):sound(f+j,'step')
  for j in (19,58,75):sound(f+j,'swish')
  for j in (27,39,66,82,94,105):sound(f+j,'hit')
 if k in ['P32.05','P42.02']:sound(f+int(.68*s['n']),'hit')
 f+=s['n']
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','24000','-ac','2','-i','-','-c:a','aac','-b:a','224k',str(src/'music.m4a')],input=y.tobytes(),check=True)
