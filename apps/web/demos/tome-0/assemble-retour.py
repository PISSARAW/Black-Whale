from pathlib import Path
import time,os,re,subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.17-EN.mp4'
d=root/'.v518'
out=root/'Lukso-Cinema-V5.18-EN.mp4'
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
def cut(a,b,label):
 f=d/(label+'.mp4')
 ff('-ss',str(a/48),'-i',src,'-map','0:v',*(['-frames:v','46590'] if not a else []),'-map_chapters','-1','-c','copy','-video_track_timescale','48000',f)
def encode(seq,fps):
 folder=d if fps==24 else d/'duel'
 if len(list(folder.glob('*.h264')))==(30 if fps==24 else 45) and (d/(seq+'.mp4')).exists() and (d/(seq+'.mp4')).stat().st_mtime>max(f.stat().st_mtime for f in folder.glob('*.h264')):return
 stage=d/(seq+'-raw.mp4')
 dest=d/(seq+'.mp4')
 with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r',str(fps),'-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
  def raw(*args):sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
  for r in json.loads((folder/'scenes.json').read_text()):
   if r['n']:
    args=['-r',str(fps),'-i',folder/(r['ref']+'.h264')]
    limit=time.monotonic()+210
    while not args[-1].exists():
     if time.monotonic()>limit: raise TimeoutError(args[-1])
     time.sleep(.5)
    raw(*args)
  enc.stdin.close()
  assert enc.wait()==0
 ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',dest)
 assert info(src)==info(dest)
 print(seq,flush=True)
cut(0,93180,'avant')
cut(103055,125865,'apres')
encode('retour',24)

encode('duel',48)
files=[('avant',93180),('retour',6144),('duel',6676),('apres',22810)]
(d/'film.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in files))
(d/'chapters.txt').write_text(re.sub(r'(?m)^(START|END)=(\d+)',lambda m:m[1]+'='+str(94620 if int(m[2])==94282 else int(m[2])+2945*(int(m[2])>=103055)),(root/'.v517/chapters.txt').read_text()))
temp=d/'assemblage.mp4'
if os.getenv('KEEP_MIX') and out.exists():
 ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'film.ffconcat','-i',out,'-map','0:v','-map','1:a','-map_chapters','1','-map_metadata','1','-c','copy','-video_track_timescale','48000','-movflags','+faststart',temp)
else:
 ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'film.ffconcat','-i',src,'-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-i',d/'chapters.txt','-filter_complex','[1:a]asplit[pre][post];[pre]atrim=end_sample=93180000,asetpts=PTS-STARTPTS[x];[post]atrim=start_sample=103055000:end_sample=125865000,asetpts=PTS-STARTPTS[y];[x][2:a][y]concat=n=3:v=0:a=1[a]','-map','0:v','-map','[a]','-map_chapters','3','-metadata','title=Lukso · V5.18','-metadata:s:a:0','language=eng','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',temp)
pts=sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',temp]).split()))
assert pts==[i*1000 for i in [*range(0,99324,2),*range(99324,106000),*range(106000,128810,2)]],len(pts)
(d/'clip.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in files[1:3]))
ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'clip.ffconcat','-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',root/'Lukso-V5.18-Retour-Combat-EN.mp4')
temp.replace(out)
print(len(pts),out)
