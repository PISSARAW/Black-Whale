"""Ambiances stéréo, bruitages et musique du montage cinéma."""
import json, os, subprocess as sp, wave
from pathlib import Path
import numpy as np
root=Path(os.environ.get('FILM_DIR','/tmp/luksov3'))
rows=json.loads((root/'list.json').read_text())
v4=rows[0].get('v4')
times={}
total=0
for a in rows:
    times[a["ref"]]=total/24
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
T=times.__getitem__
end=total/24
breeze(0,end,250,.0023)
for a,b,f,g in [('dawn','P10.02',790,.005),('bank','P08.01',3400,.005),('P09.07','P11.05',680,.004),('P13.02','P01.03',860,.004),('P25.01','P31.01',720,.005),('P30.01','P31.01',430,.008),('P31.01','P34.07',470,.004),('P38.01','P51.06',650,.006),('P53.05','P56.03-A',560,.005),('P58.01','P63.01',750,.006),('returnBank','empty',3400,.005)]:
    breeze(T(a),T(b),f,g)
for a,b in [('dawn','door'),('bank','listen'),('win','crack'),('P09.07','P11.01'),('P05.01','P01.03'),('P25.01','P26.02'),('P58.01','P59.01'),('P61.02','P62.03')]:
    for s in np.arange(T(a)+1,T(b)-1,8.7):
        pan=u(-.85,.85)
        f=u(1940,3100)
        for k in range(rng.integers(2,5)):
            t=axis(u(.105,.18))
            phase=f*u(.87,1.07)*t+u(-1800,1800)*t*t+1.4*np.sin(31*t)
            place(s+u(0,.08)+k*.24,np.sin(6.283*phase)*np.sin(np.pi*t/t[-1])**2*u(.004,.016),pan)
for a,b in [('P26.06','P27.05'),('P28.03','P30.01'),('P54.07','P55.08'),('P55.11','P56.03-A')]:
    for s in np.arange(T(a),T(b),.72):
        t=axis(.33)
        place(s,.003*np.sin(6.283*3920*t)*np.sin(np.pi*t/t[-1])**2*np.sin(t*82)**8,u(-.75,.75))
for a,d,gap,gain in [('race',7,.248,.055),('woods',3,.25,.034),('approach',6,.38,.04),('P11.04',3.9,.26,.061),('P25.04',12,.246,.05),('P26.02',5,.28,.036),('P30.01-A',5,.49,.032),('P31.01',5,.45,.028),('P37.01',4,.51,.035),('P38.03-A',7,.49,.042),('P41.07',1.8,.47,.06),('P53.05',7,.46,.045),('P61.02',9,.25,.051)]:
    for k,s in enumerate(np.arange(T(a),T(a)+d,gap)):
        step(s+u(-.02,.02),gain*u(.58,1),(-1)**k*.22,u(69,118))
for a,d in [('leaves',.51),('eddy',2),('crack',.41),('P10.04',.3),('P11.02',8),('P01.03',1),('P01.03',1.7),('P57.04',1),('P44.01',.3),('P45.02',.47)]:
    x=axis(.39);place(T(a)+d,(.052 if a.startswith('P4') else .015)*np.convolve(rng.normal(size=len(x)),np.ones(14)/5,'same')*np.sin(np.pi*x/x[-1])**4)
for s in (T('P23.08')+1,T('P55.08')+1.6,T('P55.08')+4):
    chime(s,1630,.043,.1);chime(s+.13,1770,.023,.12)
for a,d,n in [('P35.03',.2,19),('P35.03',1,12),('P37.02',.4,2),('P37.02',2.4,2),('P37.03',2,1),('P37.06-A',.22,1)]:
    if v4 and a=="P35.03":continue
    for k in range(n):
        p=u(-.6,.6);f=u(1320,2670);s=T(a)+d+u(0,.84)
        chime(s,f,.036,p);chime(s+.085,f,.018,p)
for a,d,g in [('crack',.48,.085),('crack',.55,.069),('P32.04',1,.14),('P42.01',.32,.16),('P42.02',.7,.18),('P44.02',.16,.33),('P46.01',.3,.34),('P46.02',.46,.14),('P51.06',.69,.105)]:
    if v4 and a.startswith(("P44","P46","P42","P32")):continue
    s=T(a)+d;step(s,g,0,66);step(s+.025,g*.51,.1,152)
cues=[
 ('dawn','bank',1,0,.4),('bet','listen',4,0,.39),('eddy','crack',4,34,.34),
 ('P09.01','P10.01',5,0,.46),('P10.01','P11.04',6,7,.38),
 ('P05.01','P01.03',3,0,.42),('P13.01','P15.02',2,5,.3),
 ('P17.01','P20.04',2,42,.35),('P22.03','P23.07',4,12,.37),
 ('P25.04','P27.01',9,0,.5),('P27.05','P30.01',18,12,.3),
 ('P30.01','P32.04',11,0,.46),('P32.05','P34.07',12,0,.41),
 ('P37.05','P39.01',11,51,.34),('P39.01','P42.05',12,10,.4),
 ('P43.02','P48.02',13,17,.55),('P48.05','P51.04',2,70,.28),
 ('P52.02','P55.01',18,54,.36),('P55.06','P56.03-A',4,28,.39),
 ('P56.03-A','P57.07',2,83,.36),('P58.01','P59.03-A',1,28,.38),
 ('P59.07','P63.01',17,12,.48),('P63.02','P63.04',18,142,.31)]
if rows[0].get('v42'):
    from runpy import run_path
    run_path(str(Path(__file__).with_name('score-v42.py')))['score'](sound,T,R,root)
    cues=[]
for a,b,track,offset,gain in cues:
    start=T(a);d=T(b)-start
    src=Path(__file__).parent/'score'/f'{track:02}.mp3'
    x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-ss',str(offset),'-t',str(d),'-i',str(src),'-ac','2','-ar',str(R),'-f','f32le','-']),'<f4').reshape(-1,2).copy()
    fade=int(R*(.15 if a=='P43.02' else 2.2))
    x[:fade]*=np.linspace(0,1,fade)[:,None]
    x[-3*R:]*=np.linspace(1,0,3*R)[:,None]
    i=round(start*R);sound[i:i+len(x)]+=x*gain
if v4:
    from runpy import run_path
    run_path(str(Path(__file__).with_name('sound-v4.py')))['mix'](sound,T,R,step,chime,axis,place,breeze)
with sp.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','volume=1.38,aresample=48000,alimiter=limit=0.93:level=false:latency=1','-b:a','224k',str(root/'music.m4a')],stdin=sp.PIPE) as proc:
    for i in range(0,len(sound),R*10):proc.stdin.write(sound[i:i+R*10].tobytes())
    proc.stdin.close()
    assert proc.wait()==0
