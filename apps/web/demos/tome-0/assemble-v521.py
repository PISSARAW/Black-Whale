from pathlib import Path
import time,os,re,subprocess as sp,json,hashlib
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'Lukso-Cinema-V5.20-EN.mp4'
d=root/'.v521'
out=root/'Lukso-Cinema-V5.21-EN.mp4'
def ff(*args):sp.run(['ffmpeg','-nostdin','-v','error','-y',*args],check=True)
def info(f):return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=extradata','-show_data','-of','json',f]))['streams'][0]['extradata']
def cut(a,b,label):
 f=d/(label+'.mp4')
 ff('-ss',str(a/48),'-i',src,'-map','0:v','-frames:v',str((b-a+6676*(a<=99324 and b>=106000))//2),'-map_chapters','-1','-c','copy','-video_track_timescale','48000',f)
def encode(seq,fps):
 folder=d
 if (d/(seq+'.mp4')).exists():return
 stage=d/(seq+'-raw.mp4')
 dest=d/(seq+'.mp4')
 with sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r',str(fps),'-i','pipe:0','-vf','setsar=1','-color_range','tv','-colorspace','bt709','-color_trc','iec61966-2-1','-color_primaries','bt709','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-level:v','3.2',stage],stdin=sp.PIPE) as enc:
  def raw(*args):sp.run(['ffmpeg','-v','error','-xerror',*args,'-map','[out]' if '-filter_complex' in args else '0:v','-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=enc.stdin,check=True)
  for r in json.loads((folder/'scenes.json').read_text()):
   if r.get('restore')!=seq:continue
   if r['ref']=='force-03':
    for k,j in [(35,56),(36,28)]:
     raw('-r','48','-i',root/f'.v520/duel/P45.V5-{k}.h264','-vf',f'trim=start_frame={j},setpts=PTS-STARTPTS,fps=24','-frames:v','36')
   else:raw('-r','24','-i',d/(r['ref']+'.h264'))
  if seq=='rapport':
   raw('-ss',str(132882/48),'-i',src,'-frames:v','72','-vf','fade=t=out:st=2:d=1')
   for title,n,ref in [(0,8,None),(1,15,'river'),(2,16,'empty'),(3,16,'memoire-00'),(4,16,'memoire-01'),(None,9,'P63.03-A'),(5,12,'memoire-02'),(6,15,None),(None,10,'returnBank')]:
    filt='setpts=PTS-STARTPTS'
    if ref==None:args=['-f','lavfi','-i',f'color=c=0x08090c:s=1280x720:r=24:d={n}']
    elif ref=='river':
     args=['-ss','2780','-i',src];filt='trim=end_frame=216,setpts=5/3*(PTS-STARTPTS),fps=24,tpad=stop_mode=clone:stop_duration=1'
    else:args=['-r','24','-i',d/(ref+'.h264')]
    if title is None:raw(*args,'-vf','fade=t=out:st=8:d=2' if ref=='returnBank' else 'null','-frames:v',str(n*24))
    else:raw(*args,'-loop','1','-framerate','24','-i',d/f'card{title}.png','-filter_complex',f'[0:v]{filt}[bg];[1:v]format=rgba,fade=t=in:st=1:d=0.6:alpha=1,fade=t=out:st={n-1.6}:d=0.7:alpha=1[txt];[bg][txt]overlay=shortest=1,format=yuv420p[out]','-frames:v',str(n*24))
  enc.stdin.close()
  assert enc.wait()==0
 ff('-i',stage,'-c','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1','-video_track_timescale','48000',dest)
 assert info(src)==info(dest)
 stage.unlink()
 print(seq,flush=True)
cuts=[(0,36936,'debut'),(36936,40284,'maison'),(40284,107352,'epreuves'),(107352,116662,'ville'),(117238,132882,'promesse')]
files=[]
for (a,b,label),seq,n in zip(cuts,['livre','famille','preuve','force','rapport'],[49,64,49,60,120]):
 if not (d/(label+'.mp4')).exists():cut(a,b,label)
 encode(seq,24)
 files.extend([(label,b-a),(seq,n*48)])
 for name,ticks in files[-2:]:
  count=int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',d/(name+'.mp4')]))
  assert count==ticks//2+3338*(name=='epreuves'),(name,count,ticks)
def chapter(m):
 t=int(m[2])
 return m[1]+'='+str(148722 if t==136222 else t+48*sum(delta for start,delta in [(36936,49),(40284,64),(107352,49),(117238,48)] if t>=start))
(d/'chapters.txt').write_text(re.sub(r'(?m)^(START|END)=(\d+)',chapter,(root/'.v520/chapters.txt').read_text()))
def inputs(label,parts):
 f=d/(label+'.ffconcat')
 f.write_text('ffconcat version 1.0\n'+''.join(f'file {name}.mp4\nduration {ticks/48:.8f}\n' for name,ticks in parts))
 return ['-f','concat','-safe','0','-auto_convert','0','-i',f]
snd=['-f','f32le','-ar','48000','-ac','2','-i',d/'mix.raw']
fmt=['-metadata:s:a:0','language=eng','-c:v','copy','-video_track_timescale','48000','-c:a','aac','-b:a','192k','-movflags','+faststart']
clip=root/'Lukso-V5.21-Ajouts-EN.mp4'
ff(*inputs('clip',files[1::2]),*snd,'-map','0:v','-map','1:a',*fmt,clip)
parts=[f'[{k}:a]asplit=5'+''.join(f'[{c}{j}]' for j in range(5)) for k,c in [(1,'o'),(2,'n')]]
x=0
for j,(a,b,_) in enumerate(cuts):
 y=x+files[2*j+1][1]
 parts.extend([f'[o{j}]atrim=start_sample={a*1000}:end_sample={b*1000},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={(b-a)/48-.07}:d=0.07[a{j}]',f'[n{j}]atrim=start_sample={x*1000}:end_sample={y*1000},asetpts=PTS-STARTPTS[b{j}]'])
 x=y
parts.append(''.join(f'[a{j}][b{j}]' for j in range(5))+'concat=n=10:v=0:a=1[a]')
temp=d/'assemblage.mp4'
ff(*inputs('film',files),'-i',src,*snd,'-i',d/'chapters.txt','-filter_complex',';'.join(parts),'-map','0:v','-map','[a]','-map_chapters','3','-metadata','title=Lukso · V5.21',*fmt,temp)
pts=sorted(map(int,sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',temp]).split()))
a,b=99324+113*48,106000+113*48
expected=[i*1000 for i in [*range(0,a,2),*range(a,b),*range(b,148722,2)]]
assert pts==expected,(len(pts),[(i,p,q) for i,(p,q) in enumerate(zip(pts,expected)) if p!=q][:6])
temp.replace(out)
print(len(pts),out)
