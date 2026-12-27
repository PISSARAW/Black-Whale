from pathlib import Path
import time,os,re,subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.23-EN.mp4'
v525=os.environ.get('LUKSO_VERSION')=='525'
d=root/('.v525' if v525 else '.v524')
out=root/('Lukso-Cinema-V5.25-EN.mp4' if v525 else 'Lukso-Cinema-V5.24-EN.mp4')
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
def cut(a,b,label):
 f=d/(label+'.mp4')
 ff('-ss',str(a/48),'-i',src,'-map','0:v','-frames:v',str((b-a+6676*(a<=104748 and b>=111424))//2),'-map_chapters','-1','-c','copy','-video_track_timescale','48000',f)
def encode(seq,shots,fps=24):
 folder=d
 dest=d/(seq+'.mp4')
 if dest.exists() and all(dest.stat().st_mtime>f.stat().st_mtime for f in shots):return
 stage=d/(seq+'-raw.mp4')
 dest=d/(seq+'.mp4')
 with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r',str(fps),'-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
  def raw(*args):sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','[out]' if '-filter_complex' in args else '0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
  if seq=='fin':
   raw('-ss',str(143490/48),'-i',src,'-vf','select=not(between(n\\,192\\,227)+between(n\\,564\\,611)+between(n\\,948\\,995)+between(n\\,2200\\,2247))','-frames:v',str((148722-143490)//2-180))
  else:
   for f in shots:
    limit=short.get(f.stem)
    raw('-r','24','-i',f,*(['-frames:v',str(limit)] if limit else []))
  enc.stdin.close()
  assert enc.wait()==0
 ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',dest)
 assert info(src)==info(dest)
 stage.unlink()
 print(seq,flush=True)
def inputs(label,parts):
 f=d/(label+'.ffconcat')
 f.write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in parts))
 return ['-f','concat','-safe','0','-auto_convert','0','-i',f]
import numpy as np
from scipy.signal import resample_poly,butter,sosfilt
rows=json.loads((d/'plan.json').read_text())
short={} if v525 else {'livre-06':72,'famille-04':96,'preuve-07':60,'route-11':72}
gaps=[];blocks=[];t=0
for r in rows:
 a=r['at'];b=a+r['n']*2
 assert a>=t
 if a>t:blocks.append((t,a,[]))
 if blocks[-1][2]:x,_,shots=blocks.pop()
 else:x,shots=a,[]
 if r['ref'] in short:gaps.append((a+2*short[r['ref']],b))
 blocks.append((x,b,shots+[d/(r['ref']+'.h264')]))
 t=b
blocks.append((t,143490,[]));blocks.append((143490,148722,[src]))
for i,j in [(192,228),(564,612),(948,996),(2200,2248)]:gaps.append((143490+i*2,143490+j*2))
def clock(t):return t-sum(max(0,min(t,b)-a) for a,b in gaps)
files=[]
for a,b,shots in blocks:
 label='fin' if a==143490 else ('new' if shots else 'base')+str(a)+'-'+str(b)
 if shots:encode(label,shots)
 elif not (d/(label+'.mp4')).exists():cut(a,b,label)
 count=int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',d/(label+'.mp4')]))
 n=clock(b)-clock(a)
 assert count==n//2+3338*(a<=104748 and b>=111424),(label,count,n)
 files.append((label,n))
print('picture',files,flush=True)
(d/'chapters.txt').write_text(re.sub(r'(?m)^(START|END)=(\d+)',lambda m:m[1]+'='+str(clock(int(m[2]))),(root/'.v521/chapters.txt').read_text()))
raw=d/'base.raw'
if not raw.exists():ff('-i',src,'-map','0:a','-ac','2','-ar','48000','-f','f32le',raw)
x=np.memmap(raw,mode='c',dtype='f').reshape(-1,2)[:148722000]
assert len(x)==148722000
for idx,off in [(514,216),(513,983)]:
 for start,key in json.loads((d/f'patches{idx}.json').read_text()):
  y=np.load(d/('patch-'+key+'.npy'));i=off*48000+start
  z=x[i:i+len(y)];w=np.minimum(1,np.minimum(np.arange(len(y)),np.arange(len(y))[::-1])/3000)[:,None]
  z[:]=z*(1-w)+y*w
# Only the recollection repeats Pairo's actual call. The original delivery stays in the fight.
v=np.load(root/'.v42/P48.01_0.npy').astype(float)
v=sosfilt(butter(2,70,fs=24000,btype='highpass',output='sos'),v)
j=np.flatnonzero(abs(v)>.012*max(abs(v)));v=v[max(0,j[0]-1200):j[-1]+2400]
v-=v.mean();v=.79*np.tanh(v*.145/np.sqrt(np.mean(v[v*v>max(v*v)*.001]**2)))
v=resample_poly(v,2,1);v[:640]*=np.linspace(0,1,640);v[-1100:]*=np.linspace(1,0,1100)
c=np.concatenate([r['finale'] for r in json.loads((root/'.v518/duel/scenes.json').read_text())])
i=104748000+(np.searchsorted(c,115)+56)*1000
x[i:i+len(v)]*=1-.56*np.minimum(1,np.minimum(np.arange(len(v)),np.arange(len(v))[::-1])/4400)[:,None]
i=124438000+round(13.54*48000);x[i:i+len(v)]+=.72*v[:,None]
# Quiet musical recall at the empty house, broken off before the cadence.
music=next((root.parents[1]/'Musique/Kurta Clan').glob('04*'))
v=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss','31','-t','5.6','-i',music,'-ar','48000','-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)
u=np.arange(len(v))/48000;w=np.minimum(1,np.minimum(u/1.6,(5.6-u)/.48))
x[144288000:144288000+len(v)]+=v*(w*.12)[:,None]
s=0
with (d/'mix.raw').open('wb') as f:
 for a,b in gaps+[(148722,148722)]:
  part=x[s:a*1000]
  if s:part[:2700]*=np.linspace(0,1,2700)[:,None]
  part[-2700:]*=np.linspace(1,0,2700)[:,None]
  part.tofile(f);s=b*1000
temp=d/'assemblage.mp4'
ff(*inputs('film',files),'-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-i',d/'chapters.txt','-map','0:v','-map','1:a','-map_chapters','2','-metadata','title=Lukso · V5.25' if v525 else 'title=Lukso · V5.24','-metadata:s:a:0','language=eng','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',temp)
p=sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',temp]).split()))
a,b=clock(104748),clock(111424)
assert p==[k*1000 for k in [*range(0,a,2),*range(a,b),*range(b,clock(148722),2)]]
temp.replace(out)
print(len(p),clock(148722)/48,out)
