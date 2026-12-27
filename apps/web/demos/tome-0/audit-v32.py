import numpy as np,subprocess as sp,sys,json
shots=json.load(open(sys.argv[2]))
p=sp.Popen(['ffmpeg','-v','error','-xerror','-i',sys.argv[1],'-vf','scale=160:90:flags=fast_bilinear','-pix_fmt','gray','-f','rawvideo','-'],stdout=sp.PIPE)
prev=None
means=[]
for s in shots:
 n=s['n']
 x=np.frombuffer(p.stdout.read(n*14400),'uint8').reshape(n,90,160).astype('int16')
 d=np.abs(np.diff(x,axis=0)).mean((1,2))
 m=x.reshape(n,9,10,16,10).mean((0,2,4))
 dist=[np.abs(m-a).mean() for a in means]
 print(s['ref'],n,round(np.abs(x[0]-prev).mean(),2) if prev is not None else '-',round(d.max(),2),d.argmax()+1,(shots[np.argmin(dist)]['ref'],round(min(dist),2)) if means else '-',flush=True)
 means.append(m);prev=x[-1]
assert not p.stdout.read(1) and p.wait()==0
