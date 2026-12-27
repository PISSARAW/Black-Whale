import json,numpy as np,mlx.core as mx,sys
from pathlib import Path
from mlx_audio.tts.utils import load_model
root=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
src=root/'.v42';d=root/'.v521';d.mkdir(exist_ok=True)
sys.path.insert(0,str(root/'.v33'))
from pitch import pitch
lines=json.load(open(src/'lines.json'))
jobs=[]
for role,key,words in [('D', 'P57.02_0', ["You can't believe everything you read in a book.", "That's beside the point.", 'I finished it.', 'Well, he is a remarkably brave young man.', 'Never again?']), ('K', 'P15.03_0', ['You read it?', 'How far did you get?', 'You liked it!', 'Then why do you want me to do the opposite?', "Let me take the test. If I fail, I'll never ask again.", 'Never!', "Could you two be a little quieter? I'm trying to study!", 'And the insult?', 'I hit him.', 'I just wanted him to shut up.', "I couldn't?"]), ('M', 'P16.07-A_0', ["It's been a hundred years since anyone hunted us for our eyes.", 'Do you want our children to spend their whole lives hiding?', "The elder has a phone. He knows what's happening outside.", 'And who decided nobody else could be curious?']), ('F', 'P16.06_0', ['And how many times have we moved in those hundred years?', 'I want them to grow up.', "That's his responsibility.", 'Well, I know where he gets it from.']), ('P', 'P55.06_0', ['When?', 'When did he hire you?', "That's strange.", "Half a day ago, even I didn't know I was coming.", 'So how could he have told you to make fun of my legs?', 'Do you remember what happened?', 'Do you remember how hard?', "Dad told me that when our eyes turn scarlet, especially when we're angry, we get much stronger.", 'Sometimes we stop thinking straight.', 'I know.', "You couldn't hear me anymore.", 'I called your name.']), ('L', 'P48.05_0', ['We were just following instructions!', 'A few days ago.', 'We were expecting an adult.', 'Then he called again. Said it was two kids. Cut our pay in half.'])]:
 for i,w in enumerate(words):jobs.append(dict(id='rest'+role+str(i),role=role,text=w,lang='english',ref=key))
(d/'lines.json').write_text(json.dumps(jobs))
m=load_model(str(root/'.v33/base'))
mx.random.seed(573)
for key in dict.fromkeys(j['ref'] for j in jobs):
 group=[j for j in jobs if j['ref']==key and not (d/(j['id']+'.npy')).exists()]
 if not group:continue
 prompt=next(a['text'] for a in lines if a['id']==key)
 for out in m.batch_generate(texts=[a['text'] for a in group],ref_audio=mx.array(np.load(src/(key+'.npy')).astype('f')),ref_text=prompt,lang_code='english',temperature=.32,max_tokens=170):
  a=group[out.sequence_idx];y=np.asarray(out.audio,dtype='f').flatten();np.save(d/a['id'],y);print(a['id'],pitch(y),len(y)/24000,flush=True)
 mx.clear_cache()
