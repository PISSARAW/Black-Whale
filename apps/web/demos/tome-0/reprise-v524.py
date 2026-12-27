from pathlib import Path
import json,shutil,subprocess as sp,os,sys
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=o/'.v524'; d.mkdir(exist_ok=True)
def rows(src):return json.loads((o/('.v'+str(src))/'scenes.json').read_text())
def run(rs):
 for name in ['tracks','captions']:shutil.copyfile(o/'.v521'/(name+'.json'),d/(name+'.json'))
 (d/'scenes.json').write_text(json.dumps(rs))
 sp.run(['node','render-v3.cjs'],env=dict(os.environ,FINISH_RENDER='1',FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(o/'.v42/src')),check=True)
def audio(i,rs):
 src=o/('.v'+str(i)); times=json.loads((src/'timings.json').read_text())
 raw=np.memmap(src/'mix.raw',mode='r',dtype='f').reshape(-1,2)
 voice=np.load(src/'voice.npy',mmap_mode='r')
 edits=[]
 def line(idx,key,who,rate=1,slot=None):
  a,b=times[idx] if slot is None else slot
  x=sosfilt(butter(2,70,fs=24000,btype='highpass',output='sos'),np.load(d/(key+'.npy')).astype(float))
  j=np.where(abs(x)>.012*max(abs(x)))[0];x=x[max(0,j[0]-1200):j[-1]+2200]
  x=resample_poly(x,100,round(rate*100));x-=x.mean()
  x=.79*np.tanh(x*.145/np.sqrt(np.mean(x[x*x>np.max(x*x)*.001]**2)));x[:300]*=np.linspace(0,1,300);x[-540:]*=np.linspace(1,0,540)
  end=max(b,a+len(x)/24000);print(i,key,a,end,flush=True)
  assert slot or idx==len(times)-1 or end<times[idx+1][0]
  lo=round(a*24000)-2400;hi=round(end*24000)+2400
  bed=raw[lo*2:hi*2].copy();old=resample_poly(voice[lo:hi],2,1)
  gain=np.clip((bed.mean(axis=1)@old)/(old@old+1e-10),.5,1) if slot is None else 1
  bed-=gain*old[:,None];bed[4800:4800+2*len(x)]+=gain*resample_poly(x,2,1)[:,None]
  np.save(d/('patch-'+key),bed);edits.append([lo*2,key])
  block=np.pad(x,(0,(-len(x))%1000)).reshape(-1,1000)
  amp=np.sqrt(np.mean(block**2,axis=1));env=np.convolve(amp,[.14,.72,.14],'same')
  spec=abs(np.fft.rfft(block*np.hanning(1000)))**2
  power=spec.sum(axis=1)+1e-8;air=spec[:,150:].sum(axis=1)/power;bright=spec[:,42:150].sum(axis=1)/power
  jaw=np.clip((env-.004)/.139,0,1)**.72*(1-.71*air);jaw[amp<.005]=0
  width=1+np.clip(bright-.19,-.19,.25)*np.minimum(1,5*jaw)
  track=np.round(np.stack([jaw,width,np.minimum(.94,jaw*.46+air),.26*(jaw<.06),jaw*.65],axis=1),3).tolist()
  for r in rs:
   for j in range(r['n']):
    k=r['start']+j-round(a*24)
    if 0<=k<max(len(track),round((b-a)*24)+1):r['dialogue'][who][j]=track[k] if k<len(track) else 0
 if i==513:
  for j,k in enumerate([1,3,5,7,9,11]):line(k,'k2' if j==4 else 'examK'+str(j),'K',1.08)
 else:
  line(34,'n3','S',.99)
  line(None,'garde','S',.86,(265.16,267.89))
  line(None,'petite2','S',1.14,(269.6,271.5))
  line(44,'caveK8','K',1.08)
  line(45,'caveS9','S',.88)
  line(46,'caveP8','P')
  line(len(times)-1,'r1','K',1.08)
 (d/f'patches{i}.json').write_text(json.dumps(edits))
def make():
 rs=[]
 for i,origin in [(514,10368),(513,47184)]:
  seq=rows(i);audio(i,seq)
  for j,r in enumerate(seq):
   if (i==514 and (4<=j<=8 or 47<=j<=54 or 62<=j<=70 or 76<=j<=88 or 97<=j<=98)) or (i==513 and j<57):
    rs.append(dict(r,at=origin+r['start']*2))
 for r in rows(521):
  k=r.get('restore')
  if k in ['livre','famille','preuve','force'] and r['ref']!='force-03':
   rs.append(dict(r,at={'livre':36936,'famille':42636,'preuve':112776,'force':121318}[k]+2*r['start']))
 for i,origin,lim in [('520/route',66204,74),(520,121318,65),(511,137058,110)]:
  for r in rows(i):
   if (i!=520 or int(r["ref"][-2:])<44) and r['start']<lim*24 and (i!=511 or r['start']>=59*24):rs.append(dict(r,at=origin+2*r['start']))
 return sorted(rs,key=lambda r:r['at'])
if __name__=='__main__':
 rs=make();(d/'plan.json').write_text(json.dumps(rs))
 run([r for r in rs if not sys.argv[1:] or any(r['ref'].startswith(s) for s in sys.argv[1:])])
