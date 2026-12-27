from pathlib import Path
import time,os,re,subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.21-EN.mp4'
d=root/'.v522'
out=root/'Lukso-Cinema-V5.22-EN.mp4'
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
  for f in shots:raw('-r','24','-i',f)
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
rows=json.loads((d/'scenes.json').read_text())
def start(r):
 k=r['ref'].split('-')[0]
 return {'route':66204,'marche':83244,'retour':98604,'rejet':116278,'foret':121318+2304*(r['start']>=77*24),'force':121318}[k]+r['start']*2
blocks=[];t=0
for r in sorted(rows,key=start):
 a=start(r);b=a+r['n']*2
 assert a>=t
 if a>t:blocks.append((t,a,[]))
 if blocks[-1][2]:
  x,_,shots=blocks.pop()
 else:x,shots=a,[]
 blocks.append((x,b,shots+[d/(r['ref']+'.h264')]))
 t=b
blocks.append((t,148722,[]))
files=[];preview=[]
for a,b,shots in blocks:
 label=('new' if shots else 'base')+str(a)+'-'+str(b)
 if shots:
  encode(label,shots);preview.append((label,b-a))
 elif not (d/(label+'.mp4')).exists():cut(a,b,label)
 count=int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',d/(label+'.mp4')]))
 assert count==(b-a)//2+3338*(a<=104748 and b>=111424),(label,count)
 files.append((label,b-a))
temp=d/'assemblage.mp4'
ff(*inputs('film',files),'-i',src,'-map','0:v','-map','1:a','-map_chapters','1','-map_metadata','1','-metadata','title=Lukso · V5.22','-c','copy','-video_track_timescale','48000','-movflags','+faststart',temp)
def pts(f):return sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',f]).split()))
def sound(f):return sp.check_output(['ffmpeg','-v','error','-i',f,'-map','0:a','-c','copy','-f','hash','-'])
assert pts(temp)==pts(src)
assert sound(temp)==sound(src)
temp.replace(out)
ff(*inputs('controle',preview),'-map','0:v','-c','copy','-movflags','+faststart',root/'Lukso-V5.22-Montures.mp4')
print(len(rows),sum(n for _,n in preview)/48,out)
