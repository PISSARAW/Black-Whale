import subprocess as sp,numpy as np
from pathlib import Path
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=o/'Lukso-Cinema-V5.26-EN.mp4';d=o/'.v527'
def ff(*args,buf=None):return sp.check_output(['ffmpeg','-nostdin','-v','error','-y',*args],input=buf)
def packets(b):
 i=0
 while i<len(b):
  assert b[i]==255
  n=((b[i+3]&3)<<11)+(b[i+4]<<3)+(b[i+5]>>5)
  yield b[i:i+n];i+=n
def pcm(f):return np.frombuffer(ff('-ss','629.76','-i',f,'-t','2.56','-map','0:a','-f','f32le','-'),'<f4').reshape(-1,2)
x=pcm(src).copy()
t=59520
x[t-256:t]*=np.linspace(1,0,256)[:,None]
x[t:t+576]*=(.5-.5*np.cos(np.linspace(0,np.pi,576)))[:,None]
a=list(packets(ff('-i',src,'-map','0:a','-c:a','copy','-f','adts','-')))
b=list(packets(ff('-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','aac','-b:a','256k','-f','adts','-',buf=x.tobytes())))
k=29520
assert k*1024==629.76*48000
for j in range(55,69):a[k+j+1]=b[j+1]
ff('-f','aac','-i','-','-c:a','copy','-bsf:a',"aac_adtstoasc,setts=pts=(N*1024-1024)*588:dts=(N*1024-1024)*588:duration='min(1024,148363024-N*1024)*588'",'-movie_timescale','48000',d/'corrected.m4a',buf=b''.join(a))
z=pcm(d/'corrected.m4a')
print(len(a),len(z),np.max(abs(z-x)),np.max(abs(z[t-10:t+10])),np.max(abs(z[t+16000:]-x[t+16000:])))
