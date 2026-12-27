"""Entrances and exits relative to the locked 24 fps picture. Times in seconds."""
from pathlib import Path
import numpy as np, json,subprocess as sp
# Cue, scene in, trim in, scene out, trim out, source-in, gain, attack, release
def score(sound,T,R,root):
    cues=[
      (1,'dawn',3.3,'bank',-2,0,.36,3.8,4),
      (4,'leaves',-.45,'listen',-1,2.1,.38,.9,1.8),
      (4,'win',-1.6,'question',-1,38,.29,1.2,5),
      # Sheila takes a breath in the clear. Her old theme starts with the gift.
      (6,'P08.05-A',1,'P09.03',-.5,0,.22,2.8,2),
      (5,'P09.04',1.8,'P10.01',-1.5,13,.4,2.4,4),
      (6,'P10.03',-2,'P09.07',-1.5,42,.35,1.7,3.5),
      (5,'P11.02',2,'P11.05',-1.1,74,.24,2.4,3),
      (3,'P05.01',.8,'P06.02',-.7,0,.39,1.4,3),
      (3,'P06.06',-.6,'P02.01',-.7,31,.32,1,2.5),
      (2,'P13.07',-1,'P15.04',-.5,52,.24,3,4),
      (1,'P16.06',.3,'P16.08',2,45,.24,2.5,3),
      (2,'P17.01',-1.5,'P17.04',1,0,.35,1.5,3),
      (3,'P18.02',-.3,'P19.03',-1,18,.29,1.7,2.4),
      (2,'P20.01',.45,'P21.04',-1,105,.24,2.7,2),
      (4,'P23.02',-.5,'P23.07',-.4,12,.31,1.8,2.1),
      (9,'P25.03',2,'P26.06',2,22,.46,2.6,4.7),
      (18,'P27.05',-.6,'P27.07',-.6,3,.22,.9,2.4),
      (4,'P26.07',1.4,'P30.01',-.7,54,.25,2.2,3),
      (11,'P30.01',.8,'P31.07',-.7,0,.42,1.2,2.6),
      (12,'P32.01',1.3,'P33.04',-1,3,.32,1.8,1.4),
      (12,'P33.06',.25,'P34.04',-.1,26,.29,.7,1.2),
      (4,'P37.03',1,'P37.07',-.4,47,.26,2,2.3),
      (11,'P38.01',-.9,'P39.01',-1,71,.34,1.5,2.6),
      (12,'P39.01',.3,'P41.01',-.35,39,.33,.7,1.1),
      (13,'P41.05',-.2,'P42.05',-.6,30,.25,.5,.75),
      # Source accent at 3.2 s lands on the leader's jaw. Stop on Pairo's cry.
      (13,'P44.01',43/24-3.2,'P48.01',.04,0,.51,.22,.3),
      (2,'P49.02',1.1,'P49.08',-.18,112,.19,1,1.2),
      (18,'P53.01',1.3,'P54.04',-.7,95,.29,3.4,4.8),
      (4,'P55.05',.68,'P55.08-A',-1,24,.35,1.7,2.5),
      (9,'P55.11',-1.75,'P56.03-A',.5,158,.31,1.5,2.8),
      (2,'P56.03-A',3,'P57.02',-.35,7,.27,2,2),
      (2,'P57.03',.5,'P57.04-A',-1,126,.25,2,2.8),
      (1,'P58.01',1,'P58.03',-.8,41,.32,2.6,4.4),
      (17,'P59.03-A',1.7,'P60.01',-1.3,12,.31,2,4.4),
      (17,'P62.02',3.1,'P63.01',-.75,85,.42,1.8,3.6),
      (18,'empty',3.8,'P63.04',1,152,.27,5,4.8)]
    log=[];last=0
    for track,a,da,b,db,off,g,att,rel in cues:
        start,end=T(a)+da,T(b)+db
        assert last<=start<end,(a,last,start,end)
        x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(off),'-t',str(end-start),'-i',str(Path(__file__).parent/'score'/f'{track:02}.mp3'),'-ac','2','-ar',str(R),'-f','f32le','-']),'<f4').reshape(-1,2)
        assert len(x)/R>end-start-.1,(a,len(x)/R,end-start)
        t=np.arange(len(x))/R
        env=np.sin(np.clip(np.minimum(t/att,(len(x)/R-t)/rel),0,1)*np.pi/2)**2
        i=round(start*R);sound[i:i+len(x)]+=x*(g*env[:,None])
        log.append([track,start,end,off,a,b]);last=end
    (root/'cues.json').write_text(json.dumps(log,indent=1))
