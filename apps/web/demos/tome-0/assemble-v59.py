from pathlib import Path
import subprocess as sp,json
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.7-EN.mp4'
d=root/'.v59'
out=root/'Lukso-Cinema-V5.9-EN.mp4'
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
a,b=69451000,72733000
# Preserve the original H.264 frames on either side of the two closed GOPs.
ff('-i',src,'-map','0:v','-frames:v','37544','-map_chapters','-1','-c','copy','-video_track_timescale','48000',d/'avant.mp4')
ff('-ss',str(b/48000),'-i',src,'-map','0:v','-map_chapters','-1','-c','copy','-video_track_timescale','48000',d/'apres.mp4')
with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','24','-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',d/'rejet.mp4'],stdin=sp.PIPE) as enc:
 for r in json.loads((d/'scenes.json').read_text())+[None]:
  args=['-r','24','-i',d/(r['ref']+'.h264')] if r else ['-i',root/'Lukso-V5.7-Villageois-EN.mp4','-vf','trim=start_frame=1390:end_frame=1641']
  sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
 enc.stdin.close()
 assert enc.wait()==0
ff('-i',d/'rejet.mp4','-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',d/'couleur.mp4')
assert info(src)==info(d/'couleur.mp4')
(d/'film.ffconcat').write_text(f'ffconcat version 1.0\nfile avant.mp4\nduration {a/48000:.6f}\nfile couleur.mp4\nduration 68.375\nfile apres.mp4\n')
ff('-f','concat','-safe','0','-auto_convert','0','-i',d/'film.ffconcat','-i',src,'-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw','-filter_complex',f'[1:a]asplit[pre][post];[pre]atrim=end_sample={a},asetpts=PTS-STARTPTS[x];[post]atrim=start_sample={b}:end_sample=91111000,asetpts=PTS-STARTPTS[y];[x][2:a][y]concat=n=3:v=0:a=1[a]','-map','0:v','-map','[a]','-map_chapters','1','-metadata','title=Lukso · V5.9','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',d/'assemblage.mp4')
pts=sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',d/'assemblage.mp4']).split()))
assert pts==[i*1000 for i in [*range(0,61312,2),*range(61312,66949),*range(66949,91111,2)]]
(d/'assemblage.mp4').replace(out)
