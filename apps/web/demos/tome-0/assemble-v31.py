from pathlib import Path
import json,subprocess as sp,os
version='3.2' if os.environ.get('V32') else '3.1'
root=Path(os.environ['FILM_DIR'] if version=='3.2' else os.environ.get('FILM_DIR','/tmp/lqa/final'))
rows=json.loads((root/'list.json').read_text())
total=sum(a['n'] for a in rows)
# H.264 Annex B, encoded without B frames. Preserve the native 24 fps time base.
import shutil
target=Path(f'output/tome-0-tour/Lukso-Cinema-V{version}.mp4')
target.parent.mkdir(exist_ok=True,parents=True)
temp=target.with_suffix('.partial.mp4')
sections={'dawn':'Lukso','P08.01':'Sheila','P09.02-B':'Meteor City','P10.01':'Le livre','P05.01':'Un an plus tard','P17.01':'Les épreuves','P25.01':'La route de Nancha','P30.01':'Le marché','P39.01':'Sur le chemin du retour','P51.04':'Les yeux écarlates','P54.07':'Les deux flacons','P56.03-A':'La décision du doyen','P58.01':'La promesse','P63.01':'Six semaines plus tard'}
starts=[]
frame=0
for row in rows:
 if row['ref'] in sections: starts.append((frame,sections[row['ref']]))
 frame+=row['n']
meta=root/'chapters.txt'
meta.write_text(';FFMETADATA1\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/24\nSTART={a}\nEND={b}\nTITLE={title}\n' for (a,title),(b,_) in zip(starts,starts[1:]+[(total,'')])))
with sp.Popen(['ffmpeg','-loglevel','error','-y','-fflags','+genpts','-r','24','-f','h264','-i','pipe:0','-i',str(root/'music.m4a'),'-i',str(meta),'-map','0:v','-map','1:a','-map_chapters','2',*(['-c','copy','-movflags','+faststart'] if version=='3.1' else ['-c:a','copy','-c:v','hevc_videotoolbox','-b:v','2100k','-tag:v','hvc1','-g','48']),'-metadata','title=Lukso · Le clan Kurta',str(temp)],stdin=sp.PIPE) as mux:
 for a in rows:
  if a['n']:
   with (root/(a['ref']+'.h264')).open('rb') as clip:
    shutil.copyfileobj(clip,mux.stdin)
 mux.stdin.close()
 if mux.wait():raise RuntimeError('Échec du multiplexage')
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',temp]))['streams']
assert int(info[0]['nb_frames'])==total and all(abs(float(track['duration'])-total/24)<.05 for track in info[:2])
temp.replace(target)

if version=='3.2':
 for name,start,end in [('Sheila',128,209),('Depart',432,460)]:
  sp.run(['ffmpeg','-v','error','-y','-ss',str(start),'-i',str(target),'-map_chapters','-1','-t',str(end-start),'-c','copy',str(target.with_name(f'Lukso-V3.2-{name}.mp4'))],check=True)
 raise SystemExit(0)
pilot=target.with_name('Lukso-Pilote-V3.1.mp4')
sp.run(['ffmpeg','-v','error','-y','-i',str(target),'-map_chapters','-1','-t',str(starts[1][0]/24),'-c','copy','-movflags','+faststart',str(pilot)],check=True)
