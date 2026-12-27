from pathlib import Path
import subprocess as sp,json
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
old=root/'Lukso-Cinema-V5.17-EN.mp4'
new=root/'Lukso-Cinema-V5.18-EN.mp4'
clip=root/'Lukso-V5.18-Retour-Combat-EN.mp4'
def packets(path):
 return sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_packets','-show_data_hash','sha256','-show_entries','packet=data_hash','-of','csv=p=0',path]).splitlines()
a,b,c=map(packets,(old,new,clip))
assert len(c)==9748 and len(b)==67743
assert a[:46590]==b[:46590] and a[-11405:]==b[-11405:]
assert b[46590:-11405]==c
for f in [clip,new]:
 info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))['streams']
 print(f.name,[(r['codec_name'],r['duration'],r.get('nb_frames')) for r in info])
 assert abs(float(info[0]['duration'])-float(info[1]['duration']))<.03
sp.run(['ffmpeg','-v','error','-xerror','-i',clip,'-fps_mode','passthrough','-enc_time_base','1:48000','-f','null','-'],check=True)
print('OK')
