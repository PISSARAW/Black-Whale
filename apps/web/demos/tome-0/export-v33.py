"""Run from the repository root with V32_SOURCE and FILM_DIR pointing to the cut and Qwen mix."""
from pathlib import Path
import subprocess as sp, os, json, re, shutil
base=Path(__file__).parent
root=Path(os.environ['FILM_DIR'])
source=Path(os.environ['V32_SOURCE'])
target=Path('output/tome-0-tour/Lukso-Cinema-V3.3-EN.mp4')
temp=target.with_suffix('.partial.mp4')
shots=json.loads((root/'list.json').read_text())
assert len(shots)==259 and sum(s['n'] for s in shots)==44826
with sp.Popen(['cat',*[str(root/(s['ref']+'.h264')) for s in shots]],stdout=sp.PIPE) as renderer:
 result=sp.run(['ffmpeg','-v','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',str(root/'music.m4a'),'-i',str(source/'chapters.txt'),'-map','0:v','-map','1:a','-map_chapters','2','-metadata:s:a:0','language=eng','-metadata:s:v:0','language=eng','-metadata','title=Lukso · The Kurta Clan','-c:a','copy','-c:v','copy','-movflags','+faststart',str(temp)],stdin=renderer.stdout)
 renderer.stdout.close()
 assert not renderer.wait() and not result.returncode
streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))['streams']
assert int(streams[0]['nb_frames'])==44826 and all(abs(float(s['duration'])-1867.75)<.05 for s in streams[:2])
temp.replace(target)

for label,t,d in [('Introductions',201,8)]:
 sp.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(target),'-map_chapters','-1','-t',str(d),'-c','copy',str(target.with_name('Lukso-V3.3-EN-'+label+'.mp4'))],check=True)
