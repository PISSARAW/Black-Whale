"""Frame-locked Foley and listening perspective. Called by sound-v3 before the limiter."""
import numpy as np
def mix(sound,T,R,step,chime,axis,place,breeze):
 rng=np.random.default_rng(4134)
 def fade(a,b,low,attack=.4,release=.55):
  lo,hi=round(a*R),round(b*R)
  t=np.arange(hi-lo)/R
  sound[lo:hi]*=(1-(1-low)*np.clip(np.minimum(t/attack,(b-a-t)/release),0,1))[:,None]
 def cloth(t,d,g,p=0,w=12):
  x=axis(d);y=np.convolve(rng.standard_normal(len(x)),np.ones(w)/np.sqrt(w),'same')
  place(t,g*y*np.sin(np.pi*x/d)**2,p)
 def ring(t,hz,g,p):
  x=axis(.48);place(t,g*np.exp(-11*x)*(1-np.exp(-1500*x))*(np.sin(2*np.pi*hz*x)+.38*np.sin(2*np.pi*hz*2.39*x)),p)
 # Water laps against two banks. Repeat the same texture without the children's footsteps.
 for key,d in [('bank',T('crack')-T('bank')),('returnBank',T('empty')-T('returnBank'))]:
  for t in np.arange(0,d-.45,1.35):
   x=axis(.38);p=.62*np.sin(t*.43)
   place(T(key)+t,.008*np.sin(6.283*(427*x+147*x*x+2*np.sin(24*x)))*np.sin(np.pi*x/.38)**6,p)
 for k in ('P09.02-B','P10.01','P10.04','P59.03-A'):
  cloth(T(k)-.31,.48,.023,.24,7)
 # Enter the projection room by sound before the cut.
 a=T('P09.02-B')-.82;b=T('P10.01')+.28
 x=axis(b-a);place(a,.006*(np.sin(314.16*x)+.44*np.sin(628.32*x))*np.clip(np.minimum(x,b-a-x)*2,0,1),-.38)
 for t in np.arange(a+.35,b-.4,.48):
  cloth(t,.053,.009,-.44,6)
 for k in ('P01.03','P17.02','P57.04'):
  for i in range(6):cloth(T(k)+.3+.32*i,.19,.014,.17,4)
 # Harness, market approach, wheels in the street.
 for a,b in [('P26.06','P27.05'),('P28.03','P30.01'),('P54.01','P55.01')]:
  for j,t in enumerate(np.arange(T(a),T(b)-.4,.51)):
   step(t,.032,(-1)**j*.39,78);step(t+.116,.021,(-1)**j*.36,117)
   if j%5==1:ring(t+.14,1872,.006,.42)
 for key in ('P30.01','P38.01'):
  x=axis(6);y=.017*np.sin(2*np.pi*(79*x+2.3*x*x)+.7*np.sin(x*25))*np.sin(np.pi*x/6)**2
  place(T(key)-2.4,y,-.55);place(T(key)-1.4,y*.6,.54)
 # Attenuate the room around Pairo. The last spinning coin loses speed and settles.
 a=T('P35.03')
 fade(a+.33,T('P35.05')+.61,.16,.9,1.2)
 cloth(T('P34.07')-.19,.34,.033,-.18)
 for j in range(42):
  d=a+(.59+j*.93/24);p=.74*np.sin(j*2.4);hz=rng.uniform(1510,3450)
  ring(d,hz,.037,p);ring(d+.11,hz,.012,p)
 for j in range(17):ring(a+2.43+1.77*(1-.83**j),2121,.023*(1-j/19),.41)
 cloth(a+4.27,.64,.013,.06,47)
 for k in ('P32.05','P42.02'):
  d=T(k)+.68*(T('P33.02' if k=='P32.05' else 'P42.03')-T(k))
  cloth(d-.16,.48,.056,0,26);step(d,.18,.11,76)
 fade(T('P42.06')+5,T('P44.01')+.12,.25,.68,.26)
 for t in (T('P42.06')+6.85,T('P43.02')-.52,T('P43.02')+.65):
  step(t,.082,0,51);step(t+.156,.048,.03,63)
 for j in (6,16,24,31,67,86,109,137,180,254,271,288,303):
  step(T('P44.01')+j/24,.052,(-1)**j*.26,98)
 for j,g,p in [(43,.27,0),(124,.22,-.48),(154,.24,.46),(76,.12,.02),(170,.13,-.41),(214,.15,.57)]:
  t=T('P44.01')+j/24;cloth(t-.23,.27,.046,p);step(t,g,p,81);step(t+.034,g*.5,p,142)
 fade(T('P52.01'),T('P53.04-A'),.22,1.3,1)
 cloth(T('P52.02')+.61,.47,.046,.15,26)
 fade(T('P63.01'),T('returnBank'),.07)
