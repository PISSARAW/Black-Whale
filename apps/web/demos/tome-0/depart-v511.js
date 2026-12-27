import {departureGrove} from './terrain.ts'
import {mount} from './mounts.ts'
import {travel} from './duel-v51.js'
import {elder} from './returnCast.ts'
const cache=new WeakMap()
const {sin,cos,PI}=Math
export function depart({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,shot}){
 const F=role('pere'),M=role('mere'),path=(a,k,c=.89,w=.11)=>move(a,k,t,c,w)
 if(!cache.has(record)){
  const group=new T.Group();world.add(group);group.userData.panel=true
  world.traverse(o=>{if(o.userData.role==='bat')o.visible=false})
  departureGrove(group)
  const bird=mount(group,false,-1.24,1.58,0)
  const saddle=bird.getObjectByName('Harnachement')
  const roll=new T.Group();saddle.add(roll);roll.position.set(0,.27,-.46)
  for(const [x,r,col,h] of [[0,.158,0xd1ad7c,.89],[-.28,.165,0x76462c,.052],[.28,.165,0x76462c,.052]]){
   const o=new T.Mesh(new T.CylinderGeometry(r,r,h,18),new T.MeshLambertMaterial({color:col}));o.rotation.z=PI/2;o.position.x=x;roll.add(o)
  }
  for(const i of [-1,1]){
   const bag=new T.Mesh(new T.BoxGeometry(.23,.36,.4),new T.MeshLambertMaterial({color:0x985830}));bag.position.set(i*.51,-.14,-.38);saddle.add(bag)
   for(const [y,h,c] of [[.11,.12,0xb97e46],[.035,.056,0xe5b249]]){
    const flap=new T.Mesh(new T.BoxGeometry(.018,h,y>.08?.395:.065),new T.MeshLambertMaterial({color:c}));flap.position.set(i*.121,y,0);bag.add(flap)
   }
  }
  const D=elder(group,.37,-3.18,.05)
  const clan=[D,...world.children.filter(o=>o.userData.role&&o.getObjectByName('manga-face')&&![F.o,M.o,K.o,P.o].includes(o))]
  const crowd=clan.map(o=>({o,h:o.getObjectByName('manga-face').parent,b:o.getObjectByName('torso'),feet:['left','right'].map(k=>o.getObjectByName('foot-'+k)),x:pos(o).x,z:pos(o).z,y:o.rotation.y}))
  const leaves=[]
  for(let i=0;i<24;i++){
   const m=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({color:[0x738642,0x91a956,0xb8b45a][i%3]}))
   m.scale.set(.029,.006,.064);group.add(m);leaves.push(m)
  }
  const reinsPair=[-1,1].map(d=>{
   const strip=new T.Mesh(new T.CylinderGeometry(.013,.013,1,7),new T.MeshLambertMaterial({color:0x62371e}))
   group.add(strip);return strip
  })
  const rig=[K,P,F,M].map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,{bird,crowd,rig,leaves,reinsPair})
 }
 const {bird,crowd,rig,leaves,reinsPair}=cache.get(record)
 const node=k=>bird.getObjectByName(k),body=node('Bassin'),seat=node('Assise avant')
 leaves.forEach((m,i)=>{
  const y=(48+i*2.83-t*.35)%6
  m.position.set(-2.2+4.4*sin(i*7.18+t*.27),y,1.6+2.7*cos(i*12.7)+.62*sin(t*.4+i))
  m.rotation.set(i+t*1.7,t*.9+i,sin(t+i))
 })
 const bow=hold(90.5,93.65,98.45,101.4),rise=s(94.45,96.24),swing=s(95.66,97.65),ride=s(94.1,97.76)
 const route=[[0,-1.24,1.58,0],[101,-1.24,1.58,0],[104,-1.07,3.3,.19],[108,-.32,7.45,.19],[111,.18,12.12,.08],[115,.5,20.2,.03],[118,.54,26,.02],[121,.55,32,0],[126,.56,42,0]]
 const [bx,bz,yaw]=travel(route,t)
 const ground=(x,z)=>smooth(Math.hypot(x,z),8,17)*(.85+.65*sin(x*.52+z*.28)+.28*sin(z*1.17))
 bird.position.set(bx,ground(bx,bz),bz);bird.rotation.y=yaw
 const phase=(bz-1.58)*PI/.54,pace=hold(101,102.4,116,118)
 body.position.y=1.328-.62*bow+.012*sin(2*t)-.059*pace-.031*cos(2*phase)*pace
 node('Cou').rotation.x=.06*sin(1.4*t)+.25*beat(8,10,12)+.19*bow+.075*pace*sin(phase)
 node('Tête').rotation.y=.38*sin(t*.79)+.5*beat(12,14,16)
 for(const [side,d] of [['G',-1],['D',1]]){
  const ph=phase+(d<0?PI:0),lift=Math.max(0,sin(ph))
  const z=-.247*cos(ph)*pace-.006,y=body.position.y-.22-.081-.114*lift*pace
  const l=.56936,r=.49873,dist=Math.min(l+r-.001,Math.hypot(z,y))
  const flex=Math.acos(Math.min(1,(dist*dist-l*l-r*r)/(2*l*r)))
  const thigh=Math.atan2(-z,y)+Math.atan2(r*sin(flex),l+r*cos(flex))
  node('Cuisse '+side).rotation.x=thigh-.209
  node('Jarret '+side).rotation.x=.435-flex
  node('Pied '+side).rotation.x=flex-thigh-.226
  node('Aile '+side).rotation.z=d*(.105*pace*sin(ph)+.28*beat(9,10,11.6)+.14*bow)
 }
 path(K,[[0,-.31,1.67,-1.49],[12,-.31,1.67,-1.49],[15,-.14,1.24,-2.62],[18,-.07,1.02,-2.96],[21,-.07,1.02,-3.34],[25,.01,.98,-3.58],[31,.01,.98,-3.58],[34,.01,.98,-2],[36,.01,.98,-4.18],[39,.03,1.23,-4.58],[43,.02,1.66,-4.54],[85,.02,1.66,-4.54],[87,-.08,1.78,-5.22],[90,-.23,1.77,-7.85],[93,-.35,1.71,-7.78],[95.7,-.42,1.71,-6.47],[98,-.42,1.71,-6.28],[126,-.42,1.71,-6.28]])
 path(P,[[0,1.42,-.57,-.51],[30,1.42,-.57,-.51],[36,1.42,-.57,-.7],[39,1.22,.58,-.91],[42,.96,1.45,-1.36],[61,.96,1.45,-1.36],[64,.81,1.52,-1.37],[83,.81,1.52,-1.37],[85,.6,1.54,-1.34],[87,.63,1.54,-1.33],[91,1.12,.84,-1],[98,1.12,.84,-1],[104,.75,1.05,-.56],[110,.64,1.34,-.13],[119,.64,1.34,-.13],[122,.64,1.34,-2.67],[126,-.05,-1.39,-3.1]],.83,.102)
 path(F,[[0,-.47,.76,-.8],[11,-.47,.76,-.8],[15,-.62,.49,.59],[20,-.57,.53,.74],[25,-.57,.53,.74],[30,-.46,.57,.72],[32,-.46,.57,.72],[36,-.89,-.82,.38],[93,-.89,-.82,.38],[100,-.67,-.23,.13],[115,-.67,-.23,.13],[119,-.67,-.23,-2.98],[126,-1.15,-3.71,-3.08]],1,.14)
 path(M,[[0,.31,-.85,-.37],[19,.31,-.85,-.37],[23,.26,.41,-.36],[31,.26,.41,-.36],[35,.13,-.73,.19],[94,.13,-.73,.19],[101,.21,.03,.01],[116,.21,.03,.01],[120,.21,.03,3],[126,.53,-3.42,3.13]],.97,.126)
 const laugh=beat(56.9,58.4,61),think=beat(65.4,68.16,70.2),realize=beat(75.31,77.82,80.8),nod=beat(19.7,20.41,21.18)+beat(28.3,29,30)+beat(80.4,81,81.89)
 const turn=hold(101.6,104.6,106.42,108.52),bye=hold(104,105.5,107.1,108.81)
 const kEyes=beat(49.8,51.57,54.1),push=beat(84,85.6,87.4)
 const soft=hold(77,78.4,79,80.8),listen=hold(72,73,76,77.4)
 P.h.rotation.z+=.084*listen
 K.b.rotation.x+=.047*soft
 K.h.rotation.x+=.2*hold(1,4,10,13)-.25*hold(15,17,29,32)+.28*nod+.085*hold(39,42,84,86)+.13*laugh+.18*soft+.34*beat(90,94,98)-.12*beat(108,111,113)
 K.h.rotation.y+=.46*beat(12,13,16)-.36*beat(20,21,24)+.57*beat(31,32.4,34)-.74*beat(34,35.6,38)-.72*beat(44,45,47)+.32*think-.39*beat(85,86.6,88)+1.37*turn
 K.b.rotation.x+=.08*nod+.13*laugh+.14*beat(91,94.7,97.1)+.09*pace
 K.b.rotation.y+=.58*turn
 P.h.rotation.x+=.15*beat(15,19,23)+.23*beat(47,49,51)+.21*think+.08*laugh-.21*hold(95,99,106,111)+.14*beat(116,118,120)
 P.h.rotation.y+=.53*beat(28,32,36)+.58*beat(67,68.8,70.7)+.27*beat(82,83,84.6)
 P.b.rotation.x+=.12*laugh+.09*push+.1*beat(108,111,114)
 F.h.rotation.x+=.26*hold(2,4,29,34)+.18*beat(18,19.5,20.5)-.12*turn
 M.h.rotation.x+=.21*hold(17,21,30,34)+.11*beat(25,27,29)-.17*turn
 M.b.rotation.x+=.21*hold(22,24,28,30)
 F.b.rotation.x+=.16*beat(3,6,9)+.13*beat(28,30,32)
 face(K,{shut:blink(4,8,13.3,17,20.4,24,29,35,41,46.6,54,62,69,76.8,81,87,94,100,105,110)+.87*hold(58,58.28,58.68,59.16),lid:1+.16*kEyes+.18*realize-.16*hold(79,80,83,84)-.26*laugh,up:.9*kEyes+.6*realize,slant:.18*hold(40,43,47,50)-.14*realize,x:-.64*think,y:.64*hold(15,17,29,32)-.74*soft})
 face(P,{shut:blink(3,7,14.4,22,29,36.8,42,48.6,54.7,58.8,64.9,70.2,75.2,83,91,97,103,112,118),lid:.95-.14*listen-.32*laugh+.12*think,up:.91*beat(50,52,54),asym:kEyes,slant:-.18*think,x:.75*think,y:-.54*think+.57*turn})
 for(const [i,a] of [F,M].entries())face(a,{shut:blink(3+i,9+i,16+i,21+i,26+i,31+i,38+i,47+i,55+i,62+i,70+i,83+i,96+i,103+i,113+i),lid:.93-.16*nod,slant:-.17*nod,y:-.64*hold(15,19,29,32)})
 // Pelvis transfers from foot support to saddle support. The bird kneels first.
 if(t>93){
  const step=hold(93,94.08,95.3,96.65)
  const hips=pos(joint(K,'hip-left')).lerp(pos(joint(K,'hip-right')),.5)
  const target=pos(seat).add(v(0,.079,0))
  const dest=hips.clone().lerp(target,ride)
  dest.y=hips.y+(target.y-hips.y)*rise+.098*beat(95.2,96.1,97.72)
  shift(K,dest.sub(hips));K.o.rotation.y+=yaw*ride
  for(const [side,d] of [['left',-1],['right',1]]){
   const f=d<0?s(93.1,94.42):s(95,96.36)
   const arc=d>0?beat(95.15,96.3,97.7):0
   for(const [k,x,z] of [['hip',-1.41+.84*arc,d*(1.07+.8*arc)],['knee',1.33,-d*.7],['foot',.08,0]]){
    const j=joint(K,k+'-'+side)
    j.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x,0,z)),f)
   }
  }
 }
 // Rebuild the Tour sockets after acting, before any hand constraints.
 for(const {a,len,waist,arms} of rig){
  const q=a.b.quaternion,neck=joint(a,'Cou Kurta'),origin=a.b.position.clone()
  a.b.position.copy(waist).add(v(0,len,0).applyQuaternion(q))
  for(const [arm,m] of arms){save(arm);arm.position.copy(m).applyQuaternion(q).add(a.b.position)}
  if(neck){
   const collar=a.b.position.clone().add(v(0,.404,0).applyQuaternion(q))
   a.h.position.copy(collar).add(v(0,.148,0).applyQuaternion(a.h.quaternion))
   const lo=v(0,.334,0),hi=a.b.worldToLocal(a.h.localToWorld(v(0,-.103,-.015)))
   save(neck);neck.position.lerpVectors(lo,hi,.5);neck.scale.y=lo.distanceTo(hi)+.02;neck.quaternion.setFromUnitVectors(v(0,1,0),hi.sub(lo).normalize())
   if(Math.abs(a.h.position.distanceTo(collar)-.148)>1e-5)throw Error('Cou Tour')
  }else a.h.position.add(v(0,.36+len,0).applyQuaternion(q).sub(v(0,.36+len,0)))
 }
 const at=(a,k)=>pos(joint(a,k))
 reach(F,'left',body.localToWorld(v(.62,.42-.20*beat(4,6.6,8.2),-.49)),hold(0,2.1,10.4,13.7))
 reach(F,'right',body.localToWorld(v(.48,.44,-.45)),hold(2.4,4,7.3,9.3))
 reach(K,'left',body.localToWorld(v(.64,.02+.12*beat(6,7,9),.03)),hold(1,3,11,13))
 reach(F,'right',at(K,'shoulder-right').add(v(0,.044,-.035)),hold(16,18,19.5,21.5)+hold(28.7,30,31,32.8))
 reach(M,'left',chest(K).add(v(.082,.285+.056*beat(23.4,24.36,25.86),-.124)),hold(21.3,23.5,26.8,28.9))
 reach(M,'right',at(K,'shoulder-left').add(v(0,.04,-.04)),hold(22,24,29.24,31.47))
 reach(K,'right',chest(K).add(v(-.14,.135,-.19)),beat(19,20.5,22)+beat(28.3,30,31.6))
 reach(K,'left',chest(K).add(v(.13,.25,.36)),hold(43,44.72,45.68,47.8))
 reach(P,'right',chest(P).add(v(-.26,.14,.12)),hold(49.8,51.9,53.42,55)+hold(61.6,63.4,64.4,65.6))
 reach(P,'left',chest(P).add(v(-.19,.12,-.09)),hold(68,70,75,78))
 reach(P,'right',at(K,'shoulder-left').add(v(.059,.025,.02)),hold(83.34,84.86,85.73,87.11))
 const reins=(d)=>body.localToWorld(v(.22*d,.765,.293))
 reach(K,'left',body.localToWorld(v(.47,.58,-.06)).lerp(reins(-1),swing),s(91.4,93.44))
 reach(K,'right',body.localToWorld(v(.53,.56,.27)).lerp(reins(1),swing),s(92,94.59)*(1-bye))
 const wave=(a,h,phase)=>{if(h<=0)return;const arm=joint(a,'shoulder-right'),el=joint(a,'elbow-right')
  arm.rotation.z+=(2.43+.21*sin(phase)-arm.rotation.z)*h
  arm.rotation.x+=(-.31-arm.rotation.x)*h;el.rotation.z=(.47+.4*sin(phase+.73))*h;el.rotation.x-=.23*h}
 reach(K,'right',head(K).add(v(.085+.064*sin(t*5),.109+.058*sin(5*t),-.485+.035*sin(t*4.4))),bye);wave(P,hold(102.7,104.53,113.8,117.83),t*4.8+.41*sin(2*t))
 for(const [i,r] of reinsPair.entries()){
  const d=i?1:-1,start=body.localToWorld(v(.25*d,.721,.138))
  const end=hand(K,i?'right':'left').lerp(start,1-s(96.5,97.72)*(i?1-bye:1))
  r.visible=start.distanceTo(end)>.004
  if(r.visible){
   r.position.lerpVectors(start,end,.5);r.scale.y=start.distanceTo(end)
   r.quaternion.setFromUnitVectors(v(0,1,0),end.sub(start).normalize())
  }
 }
 wave(M,hold(101,103,109,113),t*3.4);wave(F,hold(103,104.9,107.8,110),t*2.6)
 for(const [i,a] of crowd.entries()){
  const {x,z,y}=a,delay=.46*i,side=x<0?-1:1
  path(a,[[0,x,z,y],[94+delay,x,z,y],[99+delay,x*.91,z+.43,y*.59],[114+delay,x*.91,z+.43,y*.59],[117+delay,x*.91,z+.43,y+side*2.8],[126,x*.86,z-3.1,y+side*2.8]],1.08,.12)
  a.h.rotation.y+=.19*sin(t*.71+i)+.33*side*beat(4+i,8+i,11+i)
  a.h.rotation.x+=.09*sin(t*.98+i)-.19*turn
  if(i)wave(a,hold(101+delay,103+delay,108+delay,112+delay),t*(2.9+i*.33)+i)
  reach(a,'left',chest(a).add(v(-.07,.05,.22)),.86*beat(5+i,9+i,14+i)+.81*beat(32+i,35+i,40+i))
 }
 const atHead=(a,x,y,z,f,dy=-.065)=>{const h=head(a).add(v(0,dy,0));aim(h.clone().add(v(x,y,z)),h,f)}
 const pair=(a,b,k=.5,y=-.16)=>head(a).lerp(head(b),k).add(v(0,y,0))
 const cam=(x,y,z,at,f)=>aim(v(x,y,z),at,f)
 const e=smooth(u)
 if(t<5)cam(2.55-.82*e,3.98-1.84*e,5.64-.79*e,v(-.33,2.76-1.38*e,.48),45)
 else if(t<9)cam(.28,2.06,1.63+.14*u,body.localToWorld(v(.57,.39,-.45)),36)
 else if(t<13)cam(1.86-.24*u,1.72,3.32,pair(K,F,.18,-.07).lerp(pos(node('Tête')),.47),46)
 else if(t<17)cam(1.1+.71*u,2.4,5.47,pair(F,M,.55,-.42),41)
 else if(t<21)cam(.71,1.52,1.82,pair(F,K,.23,-.096),36)
 else if(t<24)cam(1.12,1.48,.28,head(K).add(v(0,-.09,0)),36)
 else if(t<29)cam(1.42-.16*e,1.41,1.58,pair(M,K,.54,-.14),36)
 else if(t<33)cam(1.83,1.68,-.08,pair(K,F,.35,-.19),37)
 else if(t<38)cam(1.24,1.62,3.59,pair(K,P,.23+.24*e),39)
 else if(t<43)cam(.86+u,1.24,4.85,pair(K,P,.5,-.4),42)
 else if(t<48)cam(1.06,1.34,2.96-.19*u,head(K).add(v(0,-.16,0)),34)
 else if(t<50.5)cam(.31,1.36,3.51,pair(K,P,.54,-.135),34)
 else if(t<54.5)atHead(P,-1.05+.14*e,.03,.69,33)
 else if(t<59)atHead(K,.82,.04,1.14+.09*u,30)
 else if(t<62)cam(.57,1.51,3.44,pair(K,P,.5,-.16),34)
 else if(t<66.5)atHead(P,-.95,.01,.58,31)
 else if(t<69)atHead(K,.72,.08,1.03,29)
 else if(t<73.5)cam(.34,1.39,3.23-.31*e,pair(K,P,.55,-.103),34)
 else if(t<76)atHead(P,-.78,.023,.55,32)
 else if(t<84)atHead(K,.94-.11*s(76,82),.057,.51-.09*s(76,82),29,-.025)
 else if(t<89)cam(.98+.66*u,1.49,3.38+.94*e,pair(K,P,.5,-.26),39)
 else if(t<93)cam(2.67,1.53,3.21,v(-.55,1.25,1.36),40)
 else if(t<96)cam(1.66,1.16+.43*e,2.82,head(K).add(v(0,-.43,0)),45)
 else if(t<98)atHead(P,-1.06,.24,.87,34)
 else if(t<101)cam(2.17,1.65+.74*e,3.92,pos(body).add(v(0,.45,0)),42)
 else if(t<104)cam(2.15,1.13,5.7+.66*u,v(-.4,1.4,1.6+.64*u),43)
 else if(t<108)cam(bx+1.94,2.66,bz-1.94,head(K).add(v(0,-.25,0)),32)
 else if(t<111)cam(-.95,2.65,5.65+2.45*u,v(.13,1.13,.14),34)
 else if(t<114)cam(bx+2.08,head(K).y+.18,bz+.62,head(K).add(v(0,-.17,0)),32)
 else if(t<117)cam(1.24+2.42*e,2.07,5.21,v(.43,2.15,18.3),27)
 else if(t<120)atHead(P,-.46,.06,1.53+.31*e,33,-.12)
 else if(t<123)cam(-.46,1.64,4.71,v(.22,1.04,-.58),40)
 else cam(.47-.055*e,1.27,2.57-.17*e,v(.29,1.3,11),41)
}
