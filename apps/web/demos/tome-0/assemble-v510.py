from pathlib import Path
import subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.9-EN.mp4'
d=root/'.v510'
out=root/'Lukso-Cinema-V5.10-EN.mp4'
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
def cut(a,b,label):
 f=d/(label+'.mp4')
 ff('-ss',str(a/48),'-i',src,'-map','0:v','-frames:v',str((b-a+(5637 if not a else 0))//2),'-map_chapters','-1','-c','copy','-video_track_timescale','48000',f)
def encode(seq,start,end,label):
 stage=d/(seq+'-raw.mp4')
 dest=d/(seq+'.mp4')
 with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','24','-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
  def raw(*args):sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
  if seq=='elder':raw('-ss',str(76867/48),'-i',src,'-frames:v','1')
  for r in json.loads((d/'scenes.json').read_text()):
   if r['retour']==seq:raw('-r','24','-i',d/(r['ref']+'.h264'))
  if seq=='elder':raw('-ss',str(end/48),'-i',src,'-frames:v',str((80983-end)//2))
  enc.stdin.close()
  assert enc.wait()==0
 ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',dest)
 assert info(src)==info(dest)
 print(seq,flush=True)
cut(0,66949,'avant')
cut(69757,76867,'milieu')
cut(80983,91111,'apres')
encode('street',66949,69757,'Rue')
encode('elder',76869,80515,'Doyen')
files=[('avant',66949),('street',2808),('milieu',7110),('elder',4116),('apres',10128)]
(d/'film.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in files))
temp=d/'assemblage.mp4'
ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'film.ffconcat','-i',src,'-map','0:v','-map','1:a','-c','copy','-map_chapters','1','-metadata','title=Lukso · V5.10','-video_track_timescale','48000','-movflags','+faststart',temp)
def pts(f):return sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',f]).split()))
def audio(f):return sp.check_output(['ffmpeg','-v','error','-i',f,'-map','0:a','-c','copy','-f','hash','-'])
x,y=pts(src),pts(temp)
assert x==y,(len(x),len(y),next(((i,j) for i,j in zip(x,y) if i!=j),None))
assert audio(src)==audio(temp)
for a,b,title in [(66719,70115,'Rue'),(76381,80983,'Doyen')]:
 ff('-ss',str(a/48),'-i',temp,'-t',str((b-a)/48),'-map','0:v','-map','0:a','-map_chapters','-1','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',root/f'Lukso-V5.10-{title}-EN.mp4')
temp.replace(out)
print(len(y),audio(out))
