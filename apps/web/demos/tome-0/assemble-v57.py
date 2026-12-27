from pathlib import Path
import json,re,subprocess as sp
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
old=root/'Lukso-Cinema-V5-EN.mp4'
clip=root/'Lukso-V5.7-Scarlet-EN.mp4'
out=root/'Lukso-Cinema-V5.7-EN.mp4'
rows=json.loads((root/'.v5/final.json').read_text())
def frame(ref):return sum(r['n'] for r in rows[:next(i for i,r in enumerate(rows) if r['ref']==ref)])
a,b=frame('P45.V5-00'),frame('P48.02')
n=int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',clip]))
assert (a,b,n)==(30656,34040,5637)
delta=n-2*(b-a)
def tick(i):return 2*i+(delta if i>=b else 0)
ch=root/'.v57/chapters.txt'
ch.write_text(re.sub(r'(START|END)=(\d+)',lambda m:m[1]+'='+str(tick(int(m[2]))),(root/'.v5/chapters.txt').read_text().replace('TIMEBASE=1/24','TIMEBASE=1/48')))
start,end=tick(frame('P51.04'))/48,tick(frame('P54.01'))/48
print('Village',start,end,flush=True)
filters=[]
for i,(frames,samples) in enumerate([(a,a*2000),(n,n*1000),(46121-b,(46121-b)*2000)]):
 filters.extend([f'[{i}:v]trim=end_frame={frames},setpts=PTS-STARTPTS,setsar=1[v{i}]',f'[{i}:a]atrim=end_sample={samples},asetpts=PTS-STARTPTS[a{i}]'])
filters+=['[v0][v1][v2]concat=n=3:v=1:a=0[v]','[a0][a1][a2]concat=n=3:v=0:a=1[a]']
sp.run(['ffmpeg','-nostdin','-v','error','-y','-t',str(a/24),'-i',old,'-i',clip,'-ss',str(b/24),'-i',old,'-i',ch,'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-map_chapters','3','-metadata','title=Lukso · V5.7','-fps_mode','vfr','-enc_time_base','1:48','-video_track_timescale','48000','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-progress',root/'.v57/assembly.log',out],check=True)
