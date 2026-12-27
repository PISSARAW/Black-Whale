"""Run from the repository root with V32_SOURCE and FILM_DIR pointing to the cut and Qwen mix."""
from pathlib import Path
import subprocess as sp, os, json, re, shutil
base=Path(__file__).parent
root=Path(os.environ['FILM_DIR'])
source=Path(os.environ['V32_SOURCE'])
target=Path('output/tome-0-tour/Lukso-Cinema-V3.4-EN.mp4')
temp=target.with_suffix('.partial.mp4')
shots=json.loads((root/'list.json').read_text())
count=sum(s['n'] for s in shots)
v4=shots[0].get('v4')
version='V4.1' if shots[0].get('v41') else 'V4'
if v4:
 target=target.with_name('Lukso-Cinema-'+version+'-EN.mp4')
 temp=target.with_suffix('.partial.mp4')
 assert all(s.get('v4') for s in shots)
assert len(shots)==259 and count==sum(a['n'] for a in json.loads((source/'list.json').read_text()))
def start(k):return sum(s['n'] for s in shots[:next(i for i,s in enumerate(shots) if s['ref']==k)])/24
def path(k):
 for d in ['final','redo','']:
  f=root/d/(k+'.h264')
  if f.is_file():return str(f)
 raise FileNotFoundError(k)

with sp.Popen(['cat',*[path(s['ref']) for s in shots]],stdout=sp.PIPE) as renderer:
 result=sp.run(['ffmpeg','-v','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',str(root/'music.m4a'),'-i',str(source/'chapters.txt'),'-map','0:v','-map','1:a','-map_chapters','2','-metadata:s:a:0','language=eng','-metadata:s:v:0','language=eng','-metadata','title=Lukso · The Kurta Clan','-c:a','copy','-c:v','copy','-movflags','+faststart',str(temp)],stdin=renderer.stdout)
 renderer.stdout.close()
 assert not renderer.wait() and not result.returncode
streams=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))['streams']
assert int(streams[0]['nb_frames'])==count and all(abs(float(s['duration'])-count/24)<.05 for s in streams[:2])
temp.replace(target)

clips=[('Nancha','P26.07','P54.01'),('Combat','P39.01','P48.02'),('Pairo','P39.03','P40.04'),('Pieces','P34.04','P37.07-A')]
if v4:clips=[('Riviere','bank','sortie'),('Magasin','P32.01','P38.01'),('Combat','P39.01','P54.07'),('Promesse','P59.01','P63.01')]
if version=='V4.1':clips=[('Clan','P22.01','P25.01'),('Magasin','P34.04','P37.07-A'),('Confrontation','P41.05','P53.05'),('Miroir','P54.01','P55.06')]
for label,a,b in clips:
 t=start(a);d=start(b)-t
 print(label,t,d,flush=True)
 sp.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(target),'-map_chapters','-1','-t',str(d),'-c','copy',str(target.with_name(('Lukso-'+version+'-EN-' if v4 else 'Lukso-V3.4-EN-')+label+'.mp4'))],check=True)
