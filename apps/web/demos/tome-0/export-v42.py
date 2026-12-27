"""Lossless remux of approved V4.1 material and new V4.2 shots, with the new mix."""
import os,subprocess as sp,json
from pathlib import Path
w=Path(os.environ['FILM_DIR']); prev=w.parent/'.v41'
rows=json.loads((w/'list.json').read_text())
assert len(rows)==259 and all(x['v42'] for x in rows)
assert (w/'tracks.json').read_bytes()==(prev/'tracks.json').read_bytes()
retakes=set((w/'only').read_text().strip().split(','))
inputs=[(w if r['ref'] in retakes else prev)/(r['ref']+'.h264') for r in rows]
assert all(p.is_file() and p.stat().st_size>0 for p in inputs)
dest=w.parent/'Lukso-Cinema-V4.2-EN.mp4'
temp=w/'assembly.mp4'
with sp.Popen(['cat',*inputs],stdout=sp.PIPE) as video:
 sp.run(['ffmpeg','-nostdin','-v','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',w/'music.m4a','-i',w/'src/chapters.txt','-map','0:v','-map','1:a','-map_chapters','2','-metadata:s:a:0','language=eng','-metadata:s:v:0','language=eng','-metadata','title=Lukso · The Kurta Clan · V4.2','-c','copy','-movflags','+faststart',temp],stdin=video.stdout,check=True)
 assert not video.wait()
meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))
streams=meta['streams']
assert int(streams[0]['nb_frames'])==sum(r['n'] for r in rows)==43345
assert abs(float(streams[0]['duration'])-float(streams[1]['duration']))<.01 and not any(s['codec_type']=='subtitle' for s in streams)
temp.replace(dest)
print(dest,len(retakes),streams[0]['duration'])
