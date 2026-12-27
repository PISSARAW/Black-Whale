from pathlib import Path
import subprocess as sp,json,bisect,os
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.26-EN.mp4'
d=root/'.v527'
out=root/'Lukso-Cinema-V5.27-EN.mp4'
def ff(*args,stdout=None):sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-y',*args],check=True,stdout=stdout)
def packets(f):
 return sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts,flags','-of','csv=p=0',f]).decode().splitlines()
ps=packets(src)
pts=sorted(int(r.split(',')[0]) for r in ps)
keys=[int(r.split(',')[0])//1000 for r in ps if 'K' in r]+[148362]
assert len(pts)==77519
def sec(t):return '%.9f'%(t/48)
def idx(t):return bisect.bisect_left(pts,1000*t)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
meta=info(src)
patches=[]
for sub in ['','console','marche','foret']:
 p=d/sub/'scenes.json'
 if not p.exists():continue
 for r in json.loads(p.read_text()):
  a=r['at'];step=1 if 104748<=a<111424 else 2
  f=d/sub/(r['ref']+'.h264')
  assert f.exists(),f
  patches.append((a,a+step*r['n'],f))
blocks=[]
for a,b,f in sorted(patches):
 lo=keys[bisect.bisect_right(keys,a)-1];hi=keys[bisect.bisect_left(keys,b)]
 if blocks and blocks[-1][1]>=lo and lo not in [104748,111424]:
  lo,_,parts=blocks.pop()
  assert parts[-1][1]<=a
 else:parts=[]
 blocks.append((lo,hi,parts+[(a,b,f)]))
def produce(lo,hi,parts):
 dest=d/f"block-{lo}-{hi}-{'fix' if parts else 'src'}.mp4"
 if dest.exists() and all(dest.stat().st_mtime>f.stat().st_mtime for _,_,f in parts):return dest
 temp=d/'building.mp4'
 if not parts:
  ff('-ss',str(lo/48+.045),'-i',src,'-output_ts_offset','0.045','-map','0:v','-map_chapters','-1','-c','copy','-frames:v',str(idx(hi)-idx(lo)),'-video_track_timescale','48000','-movie_timescale','48000',temp)
 else:
  fps=48 if 104748<=lo<111424 else 24
  stage=d/'stage.mp4'
  with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r',str(fps),'-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
   t=lo
   for a,b,f in parts+[(hi,hi,None)]:
    def emit(*args):ff(*args,'-map','0:v','-fps_mode','passthrough','-enc_time_base:v','1:48000','-pix_fmt','yuv420p','-f','rawvideo','-',stdout=enc.stdin)
    if a>t:emit('-ss',sec(t),'-i',src,'-frames:v',str(idx(a)-idx(t)))
    if f:emit('-r',str(fps),'-i',f)
    t=b
   enc.stdin.close();assert enc.wait()==0
  ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000','-movie_timescale','48000',temp)
  stage.unlink()
 assert info(temp)==meta,(lo,hi,'header')
 times=sorted(int(r.split(',')[0]) for r in packets(temp))
 assert times==[t-lo*1000 for t in pts[idx(lo):idx(hi)]],(lo,hi,len(times),times[:3],idx(hi)-idx(lo))
 temp.replace(dest);print(dest.name,flush=True)
 return dest
t=0;seq='ffconcat version 1.0\n'
for lo,hi,parts in blocks+[(keys[-1],keys[-1],[])]:
 for a,b,patch in [(t,lo,[]),(lo,hi,parts)]:
  if a<b:seq+=f'file {produce(a,b,patch).name}\nduration {sec(b-a)}\n'
 t=hi
(d/'movie.ffconcat').write_text(seq)
temp=d/'final.mp4'
ff('-f','concat','-auto_convert','0','-safe','0','-i',d/'movie.ffconcat','-i',src,'-map','0:v','-map','1:a','-map_chapters','1','-metadata','title=Lukso · V5.27','-c','copy','-video_track_timescale','48000','-movie_timescale','48000','-movflags','+faststart',temp)
assert sorted(int(r.split(',')[0]) for r in packets(temp))==pts
temp.replace(out)
print(len(patches),out)
