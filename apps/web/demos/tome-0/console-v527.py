from pathlib import Path
import subprocess as sp,json
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=o/'.v527/console';d.mkdir(exist_ok=True)
# Retain the three frames where the elbow follows the lower arc. Reconstruct only the four inverted poses.
src=o/'.v514/refuge-75.h264'
vf="""[0:v]split=3[pre][mid][post];[pre]trim=start_frame=264:end_frame=275,setpts=PTS-STARTPTS[a];[mid]select='eq(n,271)+eq(n,274)+eq(n,277)+eq(n,280)+eq(n,283)+eq(n,286)',setpts=3*N/(24*TB),minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:mb_size=8:search_param=32:scd=none,trim=start_frame=4:end_frame=9,setpts=PTS-STARTPTS[b];[post]trim=start_frame=280:end_frame=285,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[out]"""
sp.run(['ffmpeg','-v','error','-y','-r','24','-i',src,'-filter_complex',vf,'-map','[out]','-r','24','-c:v','libx264','-preset','veryfast','-crf','12','-f','h264',d/'console.h264'],check=True)
(d/'scenes.json').write_text(json.dumps([dict(ref='console',at=25716,n=21)]))
