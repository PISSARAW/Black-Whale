from pathlib import Path
import subprocess as sp
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=o/'Lukso-Cinema-V5.27-EN.mp4';d=o/'.v527';tmp=d/'mix.mp4'
def ff(*args):return sp.check_output(['ffmpeg','-v','error','-xerror','-y',*args])
def digest(f,ch):return ff('-i',f,'-map',ch,'-c','copy','-f','hash','-')
ff('-i',src,'-i',d/'corrected.m4a','-map','0:v','-map','1:a','-map_chapters','0','-map_metadata','0','-metadata:s:a:0','language=eng','-c','copy','-video_track_timescale','48000','-movie_timescale','48000','-movflags','+faststart',tmp)
assert digest(tmp,'0:v')==digest(src,'0:v')
assert digest(tmp,'0:a')==digest(d/'corrected.m4a','0:a')
def stamps(f,c):
 return sp.check_output(['ffprobe','-v','error','-select_streams',c,'-show_entries','packet=pts,duration','-of','csv=p=0',f])
for c in ['a','v']:assert stamps(src,c)==stamps(tmp,c),c
ff('-i',tmp,'-map','0:a','-f','null','-')
tmp.replace(src)
print('ok')
