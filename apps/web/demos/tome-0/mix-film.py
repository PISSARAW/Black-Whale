from pathlib import Path
import json,subprocess as sp,os
root=Path(os.environ.get('FILM_DIR','/tmp/luksomovie'))
rows=json.loads((root/'list.json').read_text())
times={}
total=0
for a in rows:
 times[a['ref']]=total/24
 total+=a['n']
cues=[('01.01',2,0),('02.06',1,0),('04.02',4,0),('06.06',3,0),('09.02',5,0),('10.04-C',6,0),('12.05',3,14),('15.01',1,24),('17.01',2,19),('23.01',4,12),('25.04',9,0),('27.05',18,0),('30.01',11,0),('32.05',12,0),('35.03',6,42),('38.01',11,52),('39.01',12,14),('43.02',13,12),('48.01',18,45),('51.04',4,23),('54.01',9,94),('55.06',4,43),('56.03',2,94),('57.03',18,26),('58.01',1,33),('59.03',5,40),('61.02',17,0),('63.01',18,145)]
cmd=['ffmpeg','-loglevel','error','-y']
fx=[]
for i,(ref,id,skip) in enumerate(cues):
 start=times['P'+ref];end=times['P'+cues[i+1][0]] if i+1<len(cues) else total/24-2
 pre=min(1.15,start);post=1.15 if i+1<len(cues) else 0
 d=end-start+pre+post
 src=Path('apps/web/demos/tome-0/score')/f'{id:02}.mp3'
 available=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src]))
 skip=max(0,min(skip,available-d-.25))
 assert d+skip<available,(ref,d,available)
 cmd+=['-ss',str(skip),'-t',str(d+.1),'-i',str(src)]
 fade=post*2 or 5
 fx.append(f'[{i}:a]aresample=48000,atrim=duration={d},asetpts=PTS-STARTPTS,volume={0.42 if id==18 else 0.62},afade=t=in:d={pre*2 or .42}:curve=qsin,afade=t=out:st={d-fade}:d={fade}:curve=qsin,adelay={round((start-pre)*48000)}S:all=1[a{i}]')
fx.append(''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,alimiter=limit=0.93:level=false:latency=1,apad,atrim=end_sample={total*2000}[mix]')
sp.run(cmd+['-filter_complex',';'.join(fx),'-map','[mix]','-c:a','aac','-b:a','224k',str(root/'music.m4a')],check=True)

# H.264 Annex B, encoded without B frames. Preserve the native 24 fps time base.
import shutil
target=Path('output/tome-0-tour/Lukso-sans-voix.mp4')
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
