from pathlib import Path
import json,subprocess as sp,os
root=Path(os.environ.get('FILM_DIR','/tmp/lukso2'))
rows=json.loads((root/'list.json').read_text())
total=sum(a['n'] for a in rows)
# H.264 Annex B, encoded without B frames. Preserve the native 24 fps time base.
import shutil
target=Path('output/tome-0-tour/Lukso-Cinema-V2.mp4')
target.parent.mkdir(exist_ok=True,parents=True)
temp=target.with_suffix('.partial.mp4')
with sp.Popen(['ffmpeg','-loglevel','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',str(root/'music.m4a'),'-c','copy','-movflags','+faststart','-metadata','title=Lukso · Le clan Kurta',str(temp)],stdin=sp.PIPE) as mux:
 for a in rows:
  if a['n']:
   with (root/(a['ref']+'.h264')).open('rb') as clip:
    shutil.copyfileobj(clip,mux.stdin)
 mux.stdin.close()
 if mux.wait():raise RuntimeError('Échec du multiplexage')
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))['streams']
assert int(info[0]['nb_frames'])==total and all(abs(float(track['duration'])-total/24)<.05 for track in info)
temp.replace(target)
