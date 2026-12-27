from pathlib import Path
import re,subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.13-EN.mp4'
d=root/'.v514'
out=root/'Lukso-Cinema-V5.14-EN.mp4'
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
def cut(a,b,label):
 f=d/(label+'.mp4')
 ff('-ss',str(a/48),'-i',src,'-map','0:v',*(['-frames:v','3636'] if not a else []),'-map_chapters','-1','-c','copy','-video_track_timescale','48000',f)
def encode(seq,start,end,label):
 stage=d/(seq+'-raw.mp4')
 dest=d/(seq+'.mp4')
 with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','24','-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
  def raw(*args):sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
  for r in json.loads((d/'scenes.json').read_text()):
   if r['retour']==seq:
    args=['-r','24','-i',d/(r['ref']+'.h264')]
    raw(*args)
  enc.stdin.close()
  assert enc.wait()==0
 ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',dest)
 assert info(src)==info(dest)
 print(seq,flush=True)
cut(0,7272,'avant')
cut(18216,98327,'apres')
encode('grotte',7272,18216,'Grotte')
files=[('avant',7272),('grotte',19920),('apres',80111)]
(d/'film.ffconcat').write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in files))
(d/'chapters.txt').write_text(re.sub(r'(?m)^(START|END)=(\d+)',lambda m:m[1]+'='+str(21432 if int(m[2])==11784 else 22716 if int(m[2])==14160 else int(m[2])+8976*(int(m[2])>=18216)),(root/'.v513/chapters.txt').read_text()))
temp=d/'assemblage.mp4'
ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'film.ffconcat','-i',src,'-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-i',d/'chapters.txt','-filter_complex','[1:a]asplit[pre][post];[pre]atrim=end_sample=7272000,asetpts=PTS-STARTPTS[x];[post]atrim=start_sample=18216000:end_sample=98327000,asetpts=PTS-STARTPTS[y];[x][2:a][y]concat=n=3:v=0:a=1[a]','-map','0:v','-map','[a]','-map_chapters','3','-metadata','title=Lukso · V5.14','-metadata:s:a:0','language=eng','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',temp)
pts=sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',temp]).split()))
assert pts==[i*1000 for i in [*range(0,78856,2),*range(78856,84493),*range(84493,107303,2)]],len(pts)
ff('-i',d/'grotte.mp4','-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',root/'Lukso-V5.14-Grotte-EN.mp4')
temp.replace(out)
print(len(pts),out)
