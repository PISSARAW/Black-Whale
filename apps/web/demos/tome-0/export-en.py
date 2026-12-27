"""Run from the repository root with V32_SOURCE and FILM_DIR pointing to the cut and Qwen mix."""
from pathlib import Path
import subprocess as sp, os, json, re, shutil
base=Path(__file__).parent
root=Path(os.environ['FILM_DIR'])
source=Path(os.environ['V32_SOURCE'])
target=Path('output/tome-0-tour/Lukso-Cinema-V3.2-EN.mp4')
temp=target.with_suffix('.partial.mp4')
names=iter(['Lukso','Sheila','Meteor City','The Book','One Year Later','The Tests','The Road to Nancha','The Market','On the Way Home','Scarlet Eyes','Two Bottles','The Elder’s Decision','The Promise','Six Weeks Later'])
metadata=re.sub('TITLE=.*',lambda m:'TITLE='+next(names),(source/'chapters.txt').read_text())
(root/'chapters.txt').write_text(metadata.replace('END=3672','END=3168').replace('START=3672','START=3168'))
with sp.Popen(['node',str(base/'render-v3.cjs')],env={**os.environ,'V32':'1','REPAIR':'1','DUB':'1','MUX':'1'},stdout=sp.PIPE) as renderer:
 result=sp.run(['ffmpeg','-v','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',str(root/'music.m4a'),'-i',str(root/'chapters.txt'),'-map','0:v','-map','1:a','-map_chapters','2','-metadata:s:a:0','language=eng','-metadata:s:v:0','language=eng','-metadata','title=Lukso · The Kurta Clan','-c:a','copy','-c:v','hevc_videotoolbox','-b:v','1900k','-tag:v','hvc1','-g','48',str(temp)],stdin=renderer.stdout)
 renderer.stdout.close()
 assert not renderer.wait() and not result.returncode
streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))['streams']
assert int(streams[0]['nb_frames'])==44826 and all(abs(float(s['duration'])-1867.75)<.05 for s in streams[:2])
temp.replace(target)
shutil.copyfile(root/'dub.srt',target.with_name('Lukso-English-optional.srt'))
for label,t,d in [('Sheila',128,82),('Departure',432,30)]:
 sp.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(target),'-map_chapters','-1','-t',str(d),'-c','copy','-tag:v','hvc1',str(target.with_name('Lukso-V3.2-EN-'+label+'.mp4'))],check=True)
