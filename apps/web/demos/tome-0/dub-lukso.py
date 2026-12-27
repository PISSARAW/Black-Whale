from pathlib import Path
import numpy as np, json, os, sys, re, subprocess as sp
from scipy.signal import butter,sosfilt
base=Path(__file__).parent
root=Path(os.environ.get('FILM_DIR','/tmp/lukso-en'))
root.mkdir(exist_ok=True,parents=True)
voices={
'K':'A determined twelve year old boy voiced by a young female anime actor. Bright high boyish androgynous voice, precise consonants, lively articulate and earnest.',
'P':'A gentle preteen boy. Soft, slightly breathy boy soprano, clear rounded vowels, quiet and thoughtful, wry warmth.',
'S':'Young woman in her early twenties. Airy clear lilting mezzo soprano, sincere, gentle and curious.',
'D':'Elderly man in his seventies. Low gravelly resonant bass, weighty and deliberate, quietly authoritative.',
'F':'Middle aged father. Warm mid low baritone, understated tender and direct.',
'M':'Mother in her thirties, warm composed alto, affectionate and intimate.',
'W':'Frail elderly woman, high thin slightly raspy tremulous voice.',
'L':'Young adult male bully. Rough low baritone, arrogant, blunt with a scratchy edge.',
'R':'Young male punk. Sharp nasal high tenor, sneering and cruel.',
'T':'Young male street thug, mid pitched wiry voice with a mocking grin.',
'B':'Adult woman villager, conversational bright voice.',
'V':'Adult female villager, relaxed mellow low alto.',
'H':'Kind young woman, clear mature soprano, concerned.',
'A':'Young adult male shop assistant with glasses, friendly light tenor.',
'E':'Middle aged examiner, medium male tenor, measured and formal.'}
jobs=[]
captions={}
for l in (base/'lukso-en.txt').read_text().splitlines():
 k,text=l.split(' ',1)
 if text.startswith('@'):captions[k]=text;continue
 caps=[]
 for j,line in enumerate(text.split(' ~ ')):
  role,words=line.split(' ',1)
  if os.getenv('V41') and k=='P42.06':role='L'
  fr=k in ('P08.04','P08.05') and role=='S'
  if fr:cap,spoken=words.split('|')
  else:cap,spoken=words,words.replace('|',' ')
  caps.append(cap)
  spoken=spoken.replace('Pairo','Pyro').replace('Kurapika','Koorahpeeka').replace('Shee... la?', 'Shee... lah?')
  jobs.append(dict(key=k,id=k+'_'+str(j),role=role,text=spoken,lang='french' if fr else 'english'))
 captions[k]=' ~ '.join(caps)
(root/'captions.json').write_text(json.dumps(captions))
(root/'lines.json').write_text(json.dumps(jobs,indent=2))
def synth():
 import mlx.core as mx
 from mlx_audio.tts.utils import load_model
 model=load_model('mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit')
 for role in voices:
  for lang in ['english','french']:
   group=sorted([a for a in jobs if a['role']==role and a['lang']==lang and not (root/(a['id']+'.npy')).exists()],key=lambda a:len(a['text']))
   for off in range(0,len(group),10):
    batch=group[off:off+10]
    mx.random.seed(int(os.getenv("TAKE","684"))+ord(role))
    prompts=[voices[role]+(' Weak, thirsty, exhausted, barely able to speak. Native French.' if lang=='french' else ' Natural American English anime dialogue, expressive studio voice, no music.') for a in batch]
    for res in model.batch_generate(texts=[a['text'] for a in batch],instructs=prompts,lang_code=lang,temperature=.45,max_tokens=min(145,42+len(batch[-1]['text']))):
     a=batch[res.sequence_idx]
     x=np.asarray(res.audio,dtype='float32').flatten()
     assert np.isfinite(x).all() and np.max(np.abs(x))>.001
     np.save(root/(a['id']+'.npy'),x)
     print(a['id'],role,round(len(x)/24000,2),a['text'],flush=True)
    mx.clear_cache()
if __name__=='__main__' and 'synth' in sys.argv:synth()

def mix():
 from scipy.signal import resample_poly
 rows=json.loads((Path(os.getenv('V32_SOURCE','/tmp/v32c'))/'list.json').read_text())
 def process(a,limit):
  role=a['role']
  x=np.load(root/(a['id']+'.npy')).astype('d')
  x=sosfilt(butter(2,70,fs=24000,btype='highpass',output='sos'),x)
  i=np.where(abs(x)>.012*np.max(abs(x)))[0]
  x=x[max(0,i[0]-1200):i[-1]+2400]
  if role=='K':x=resample_poly(x,100,108)
  if len(x)>int(limit*24000):
   speed=len(x)/(limit*24000)*1.025
   x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-af',f'atempo={speed}','-f','f32le','-'],input=x.astype('<f4').tobytes()),'<f4').astype('d')
  x=x[:int(limit*24000)]
  x-=np.mean(x)
  level=np.sqrt(np.mean(x[x*x>np.max(x*x)*.001]**2))
  x=.79*np.tanh(x*(.145 if a['lang']=='english' else .115)/level)
  x[:300]*=np.linspace(0,1,300);x[-540:]*=np.linspace(1,0,540)
  return x
 tracks={};timeline=[];srt=[];frame=0
 def timecode(j):
  m=round(j*1000/24)
  return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
 for row in rows:
  k,n=row['ref'],row['n']
  batch=[a for a in jobs if a['key']==k]
  cap=captions.get(k,'')
  if cap.startswith('@'):srt.append((frame+8,frame+n-8,cap[1:]))
  for j,a in enumerate(batch):
   span=n/len(batch)
   x=process(a,(span-8)/24)
   start=round(j*span+min(28,max(4,(span-len(x)/1000)*.33)))
   if row.get('v4') and k in ('P42.06','P52.02','P52.04','P59.06','P55.07','P57.04-A'):
    start=min(int(span-len(x)/1000)-3,{'P42.06':58,'P52.02':48,'P52.04':36,'P59.06':42,'P55.07':52,'P57.04-A':47}[k])
   stop=start+int(np.ceil(len(x)/1000))
   assert stop<=n
   timeline.append(((frame+start)*1000,x))
   data=tracks.setdefault(k,{}).setdefault(a['role'],[0]*n)
   amp=np.sqrt(np.mean(np.pad(x,(0,(-len(x))%1000)).reshape(-1,1000)**2,axis=1))
   env=np.convolve(amp,[.14,.72,.14],'same')
   # 1000 samples per picture. Consonants narrow the jaw, bright vowels spread the lips.
   spec=abs(np.fft.rfft(np.pad(x,(0,(-len(x))%1000)).reshape(-1,1000)*np.hanning(1000)))**2
   power=spec.sum(axis=1)+1e-8
   air=spec[:,150:].sum(axis=1)/power
   bright=spec[:,42:150].sum(axis=1)/power
   jaw=np.clip((env-.004)/.139,0,1)**.72*(1-.71*air)
   jaw[amp<.005]=0
   width=1+np.clip(bright-.19,-.19,.25)*np.minimum(1,5*jaw)
   data[start:stop]=np.round(np.stack([jaw,width,np.minimum(.94,jaw*.46+air),.26*(jaw<.06),jaw*.65],axis=1),3).tolist()
   srt.append((frame+start-3,frame+min(round((j+1)*span)-1,max(stop+6,start+30)),cap.split(' ~ ')[j].replace('|','\n')))
  frame+=n
 # Keep the listener's lips at rest instead of holding a surprised open mouth.
 for k in ('P50.03','P53.04-A','P55.06','P55.07'):
  if k in tracks:tracks[k].setdefault('K',[0]*len(tracks[k]['P']))
 (root/'tracks.json').write_text(json.dumps(tracks))
 (root/'dub.srt').write_text(''.join(f'{i+1}\n{timecode(a)} --> {timecode(b)}\n{line}\n\n' for i,(a,b,line) in enumerate(srt)))
 print(len(timeline),'lines',frame,'frames',flush=True)
 if "tracks-only" in sys.argv:return
 bg=sp.Popen(['ffmpeg','-v','error','-i',os.getenv('V32_SOURCE','/tmp/v32c')+'/music.m4a','-ac','2','-ar','24000','-f','f32le','-'],stdout=sp.PIPE)
 out=sp.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ar','24000','-ac','2','-i','-','-ar','48000','-c:a','aac','-b:a','192k',str(root/'music.m4a')],stdin=sp.PIPE)
 for i in range(0,frame*1000,240000):
  n=min(240000,frame*1000-i)
  b=np.frombuffer(bg.stdout.read(8*n),'<f4')
  b=np.pad(b,(0,n*2-len(b))).reshape(-1,2)
  gain=np.ones(n)*.88
  y=np.zeros(n)
  for off,x in timeline:
   j=off-i
   if j>=n+7200 or j+len(x)<-12000:continue
   ix=np.arange(n)-j
   gain=np.minimum(gain,.88-.48*np.clip(np.minimum(1+ix/6200,1+(len(x)-ix)/11000),0,1))
   l,h=max(0,j),min(n,j+len(x))
   if h>l:y[l:h]=x[l-j:h-j]
  z=b*gain[:,None]+y[:,None]
  out.stdin.write(np.clip(z,-.97,.97).astype('<f4').tobytes())
 out.stdin.close();bg.stdout.read();assert bg.wait()==0 and out.wait()==0
if __name__=='__main__' and 'mix' in sys.argv:mix()
