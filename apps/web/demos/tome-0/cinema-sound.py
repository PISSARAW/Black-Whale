"""Ambiances stéréo, bruitages et musique du montage cinéma."""
import json, os, subprocess as sp, wave
from pathlib import Path
import numpy as np
root=Path(os.environ.get('FILM_DIR','/tmp/lukso2'))
rows=json.loads((root/'list.json').read_text())
times={}
total=0
for a in rows:
    times[a['ref'][1:]]=total/24
    total+=a['n']
R=24000
rng=np.random.default_rng(413)
u=rng.uniform
sound=np.zeros((total*1000,2),'f')
def axis(duration):
    return np.arange(round(duration*R))/R
def place(t,x,pan=0):
    idx=round(t*R)
    sound[idx:idx+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])
def breeze(a,b,base,gain):
    for chan in [-.84,.84]:
        for start in np.arange(a,b,4):
            t=axis(min(b-start,8))
            env=np.minimum(1,np.minimum(t/4,(t[-1]-t)/4))
            f=np.fft.rfftfreq(len(t),1/R)
            spec=np.fft.rfft(rng.normal(size=len(t)))*np.minimum(1,f/120)**2/(1+(f/base)**2)
            signal=np.fft.irfft(spec,n=len(t))
            place(start,signal*env*gain*u(.7,1.15)/np.std(signal),chan)
def step(t,vol,pan=0,f=96):
    x=axis(.31)
    noise=np.convolve(rng.normal(size=len(x)),np.ones(8)/4,'same')
    pulse=np.sin(6.283*(f*x+.9*(1-np.exp(-50*x))))*np.exp(-27*x)
    place(t,vol*(pulse+.75*noise*np.exp(-25*x))*(1-np.exp(-900*x)),pan)
def chime(t,f,gain,pan):
    x=axis(.43)
    place(t,gain*(np.sin(6.283*f*x)+.45*np.sin(6.283*1.52*f*x))*np.exp(-21*x)*(1-np.exp(-2400*x)),pan)
breeze(0,785,280,.0024)
for a,b in [(0,40),(57,119),(143,156),(170,181),(266,321),(327,349),(460,522),(531,597),(602,785)]:
    breeze(a,b,780,.005)
breeze(81,112,2900,.004)
breeze(344,389,490,.008)
breeze(390,463,650,.003)
for a,b in [(1,23),(73,115),(144,152),(270,296),(668,741),(767,782)]:
    for s in np.arange(a,b,7):
        pan=u(-.85,.85)
        f=u(1940,3100)
        for k in range(rng.integers(2,5)):
            t=axis(u(.105,.18))
            phase=f*u(.87,1.07)*t+u(-1800,1800)*t*t+1.4*np.sin(31*t)
            place(s+u(0,.08)+k*.24,np.sin(6.283*phase)*np.sin(np.pi*t/t[-1])**2*u(.004,.016),pan)
for a,b in [(301,319),(329,343),(618,664)]:
    for s in np.arange(a,b,.72):
        t=axis(.33)
        place(s,.003*np.sin(6.283*3920*t)*np.sin(np.pi*t/t[-1])**2*np.sin(t*82)**8,u(-.75,.75))
for a,b,gap,gain in [(84,89,.54,.04),(110,115,.284,.071),(278,301,.234,.054),(340,345,.245,.048),(347,368,.44,.037),(370,377,.5,.031),(440,444,.48,.034),(508.3,510,.46,.075),(607,617,.49,.038),(766,772,.25,.06)]:
    for k,s in enumerate(np.arange(a,b,gap)):
        step(s+u(-.02,.02),gain*u(.58,1),(-1)**k*.22,u(69,118))
for s in (253.45,646.95):
    chime(s,1630,.043,.1);chime(s+.13,1770,.023,.12)
for s in [425.6,426.1,426.5,427.25,428.1,444.8,446.6,449.7,452.9]:
    for k in range(7 if s<429 else 1):
        p=u(-.6,.6);f=u(1320,2670);a=s+u(0,.44)
        chime(a,f,.038,p);chime(a+.085,f,.018,p)
for s,g in [(387,.15),(510.44,.14),(511.47,.18),(525.32,.33),(527.78,.34),(528.83,.15),(583.75,.09)]:
    step(s,g,0,66);step(s+.025,g*.51,.1,152)
for s in [524.78,527.42]:
    t=axis(.47)
    place(s,.045*np.convolve(rng.normal(size=len(t)),np.ones(14)/5,'same')*np.sin(np.pi*t/t[-1])**4)
with wave.open(str(root/'air.wav'),'wb') as wav:
    wav.setparams((2,2,R,0,'NONE',''))
    wav.writeframes((sound.clip(-1,1)*32767).astype('<i2').tobytes())
# Les silences laissent le dernier geste de chaque scène se terminer.
cues=[
 ('03.05','09.04',1,0,.39),('09.04','11.02',5,0,.47),
 ('05.01','02.06',4,0,.38),('13.01','17.01',3,4,.43),
 ('17.01','22.03',2,9,.39),('23.03','25.01',4,25,.36),
 ('25.04','27.01',9,0,.54),('27.05','30.01',18,12,.32),
 ('30.01','32.04',11,0,.49),('32.05','35.04',12,0,.43),
 ('37.02','39.01',11,54,.36),('39.01','42.05',12,26,.42),
 ('43.02','48.02',13,17,.57),('48.05','51.04',2,70,.30),
 ('52.02','55.01',18,54,.38),('55.06','56.03-A',4,43,.41),
 ('56.03-A','57.07',2,105,.39),('58.01','59.03-A',1,43,.38),
 ('59.07','63.01',17,12,.48),('63.02','63.04',18,142,.31)]
cmd=['ffmpeg','-loglevel','error','-y','-i',str(root/'air.wav')]
fx=['[0:a]aresample=48000[air]']
for i,(a,b,track,offset,gain) in enumerate(cues,1):
    start=max(0,times[a]-(0 if a in ('43.02','59.07','63.02') else 1.15))
    d=times[b]-start
    src=Path(__file__).parent/'score'/f'{track:02}.mp3'
    cmd+=['-ss',str(offset),'-t',str(d+.1),'-i',str(src)]
    fade=.15 if a=='43.02' else 2.2
    fx.append(f'[{i}:a]aresample=48000,atrim=duration={d},asetpts=PTS-STARTPTS,volume={gain},afade=t=in:d={fade},afade=t=out:st={d-3.1}:d=3.1,adelay={round(start*48000)}S:all=1[a{i}]')
fx.append('[air]'+''.join(f'[a{i}]' for i in range(1,len(cues)+1))+f'amix=inputs={len(cues)+1}:normalize=0,volume=1.38,alimiter=limit=0.93:level=false:latency=1,apad,atrim=end_sample={total*2000}[mix]')
sp.run(cmd+['-filter_complex',';'.join(fx),'-map','[mix]','-c:a','aac','-b:a','224k',str(root/'music.m4a')],check=True)
