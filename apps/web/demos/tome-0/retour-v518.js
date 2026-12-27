import {footPath,plantBird} from './appuis-v523.js'
import {stalls} from './convoi-v522.js'
import {mount} from './mounts.ts'
import {loaded} from './returnCast.ts'
import {phone} from './sequences.ts'
import {travel} from './duel-v51.js'
const cache=new WeakMap(),{sin,cos,PI}=Math,tau=2*PI
const ramp=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const walk=(i)=>[[0,i?.53:-.48,60.9,PI],[4,i?.65:-.52,57,PI],[9,i?.61:-.54,52,PI+(i?.34:-.39)],[15,i?.55:-.62,46,PI],[20,i?.51:-.54,40,PI],[25,i?.46:-.47,34,PI],[30,i?.71:-.61,28,PI]]
const gate=i=>[[30,i?.73:-.46,1.19,PI],[35,i?.67:-.49,-4.76,PI],[39,i?.93:.08,-8.07,2.38],[42,i?.86:.04,-8.64,i?3.22:4.29],[45,i?.33:.13,i?-9.82:-9.03,4.42],[50,i?.33:.13,i?-9.82:-9.03,4.42],[54,i?.86:.04,-8.63,i?4.4:2.1],[59,i?.9:-.19,-7.41,i?4.69:1.55],[63,i?.9:-.19,-7.41,i?4.68:1.56],[64,i?.9:-.19,-7.41,i?6.24:.02],[68,i?.86:-.27,-3.39,i?6.28:0]]
const roadK=[[68,.21,12.58,3.14],[74,.02,6.45,3.17],[78,-.31,2.95,3.12],[84,-.31,2.95,2.97],[90,-.23,1.82,3.13],[96,-.23,1.82,2.88],[98,-.25,1.68,1.43],[100,.08,1.31,1.23],[106,.08,1.31,1.23],[111,-.13,1.61,1.56],[114,-.16,1.53,3.1],[128,-.16,1.53,3.14]]
const roadP=[[68,1.34,12.86,3.12],[74,1.09,6.88,3.21],[78,.78,3.25,3.21],[85,.78,3.25,3.24],[90,.72,2.36,3.18],[94,.69,1.49,3.19],[96,.69,1.23,3.19],[97,.69,1.05,3.2],[98,.87,1.58,3.39],[105,.87,1.58,3.39],[110,.76,1.73,4.46],[114,.58,1.68,3.65],[128,.58,1.68,3.65]]
function location(t,j,pen){
 const [X,Z,h]=pen?stalls[j]:[[3.39,4.23,-2.47],[5.44,4.88,-2.71],[2.48,6.42,-2.96]][j]
 const elapsed=Math.max(0,t-64.67-[0,.41,.83][j])
 const q=pen?(elapsed<1?.5*elapsed**2:elapsed-.5):t<76?t-76.5:-.5*(1-ramp(t,76,77))
 return [X+(pen?sin(h)*q:0),Z+(pen?cos(h):-1)*q,pen?h:PI+(h+PI)*ramp(t,73.4,77)]
}
const lanes=[true,false].map(pen=>[0,1,2].map(j=>footPath(t=>location(t,j,pen),pen?68:78)))
function birdAt(T,o,t,j,v){
 const pen=t<68,track=lanes[+!pen][j],elapsed=Math.max(0,t-64.67-[0,.41,.83][j])
 const [x,z,yaw]=location(t,j,pen),distance=track.position(t)
 const velocity=pen?Math.min(elapsed,1):1-ramp(t,76,77)
 const node=k=>o.getObjectByName(k)
 o.position.set(x,0,z);o.rotation.y=yaw
 const stride=j===2?1.48:1.36,f=distance/stride+j*.32,run=0
 const gait=ramp(velocity,0,.9),body=node('Bassin'),neck=node('Cou')
 body.position.y=1.186+.009*sin(t*3+j)+gait*(.022+.018*run)*cos(2*tau*(f-.06))
 neck.rotation.x=.055+.052*gait*sin(tau*f)+.14*run+.085*sin(t*1.72+j)* (1-gait)
 neck.rotation.y=.095*sin(t*.81+j*2.6)+.22*(1-gait)*cos(t*.83+j)
 node('Tête').rotation.x=-.64*neck.rotation.x+.043*cos(3*t+j)
 if(j!==2)node('Paquetage').rotation.z=.04*sin(tau*f-.37)*gait
 plantBird(T,o,track,t,j,run,gait)
 return {body,neck,f,run,gait,yaw}
}
export function home({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,shift,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot},extras){
 const street=t>=68,n=Number(record.ref.slice(-2)),B=street&&role('bretelles'),R=street&&role('fourrure')
 if(!cache.has(record)){
  const e=street?extras(T,world):globalThis.__nancha517.get(record)
  if(street){
   e.crowd.position.z=-11;e.shutter.rotation.y=-1.52;e.watcher.visible=false
   e.dust.forEach(o=>o.visible=false)
   e.crates.forEach((q,i)=>{q.position.set(i===1?-3.96:-3.17,i===2?.82:.27,2.6);q.rotation.y=.14*i})
  }else if(t>=30){
   e.birds.forEach(b=>b.removeFromParent())
   e.birds=[loaded(world,...stalls[0]),loaded(world,...stalls[1]),mount(world,false,...stalls[2])]
  }
  phone(P.o);e.cell=P.o.getObjectByName('Téléphone');world.add(e.cell)
  cache.set(record,e)
 }
 const e=cache.get(record),cell=e.cell
 if(!e.rig){
  const all=street?[K,P,L,B,R]:[K,P]
  e.rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
 }
 const rig=e.rig
 for(const [i,a] of [K,P].entries())move(a,street?(i?roadP:roadK):t<30?walk(i):gate(i),t,i?.74:.81,.106)
 if(!street){
  e.doors.forEach((o,j)=>o.rotation.y=1.51*(1-s(3+j,5+j)))
  if(e.wagon)e.wagon.visible=false
  if(e.truck)e.truck.position.set(13,0,12.84)
  for(const [i,f] of e.extras.entries()){
   const a=role(f.name)
   if(f.keys){a.o.visible=false;continue}
   save(a.h);a.h.rotation.y=.21*sin(i+t*1.1)
   if(f.Z===-10.67)a.h.rotation.y=.42*beat(38,40,44)
   limb(a,'shoulder-right',-.25-.34*sin(t+i),.14)
   limb(a,'elbow-right',-.59-.29*cos(1.51*t+i))
  }
  for(const [i,b] of e.birds.entries()){
   birdAt(T,b,t,i,v)
   if(t>=63)continue
   b.getObjectByName('Cou').rotation.y=.22*cos(t+i)
   b.getObjectByName('Tête').rotation.x=.12*sin(2*t+i)
   if(i===2)continue
   const start=i===1?50:43
   b.getObjectByName('Paquetage').visible=t>=start
  }
 }else{
  e.birds.forEach((o,j)=>birdAt(T,o,t,j,v))
  move(B,[[68,-3.14,-2,1.26],[74,-2.61,-1.56,1.12],[78,-1.38,-1.47,.62],[81,-1.22,-1.18,.39],[88,-1.38,-1.47,.62],[128,-1.38,-1.47,.62]],t,.85,.138)
  move(R,[[68,3.8,-2,-1.1],[74,2.7,-1.81,-.95],[79,1.38,-1.47,-.5],[128,1.38,-1.47,-.5]],t,.91,.148)
  move(L,[[68,.41,-.99,-.48],[77,.41,-.99,-.23],[85,.41,-.99,-.08],[93,.44,-.42,.09],[96.5,.51,.41,.13],[97,.54,.74,.08],[98,.54,.55,.09],[102,.42,-.45,-.08],[114,.41,-.99,-.26],[128,.41,-.99,-.48]],t,.92,.16)
  B.h.rotation.y+=.57*beat(79,80.8,84)-.4*beat(97,100,103)
  R.h.rotation.y-=.53*beat(83,85,89)
  L.b.rotation.x+=.23*beat(95.8,97,98.1)+.14*beat(114,116,119)
  L.h.rotation.x+=.24*hold(78,83,121,128)
  face(L,{slant:.26,asym:beat(114,116,120),lid:.79,shut:blink(75,84,95,108,119)})
  face(B,{asym:.61,lid:.88,shut:blink(78,83,96,101,114,126)})
  face(R,{slant:.18,lid:.86,shut:blink(75,85,98,109,117)})
 }
 const down=hold(97.04,97.72,105.96,108.65),care=hold(98.4,100.3,106,110),anger=s(115.8,122)
 for(const [i,a] of [K,P].entries()){
  const look=hold(5,7,13,16)+beat(55,57,59)
  a.h.rotation.y+=(i?1:-1)*.52*look+.23*beat(38,40,42)-.32*beat(77,78.5,81)
  a.h.rotation.x+=.27*beat(44,47,51)-.26*hold(75,78,95,97)+(i?.29*beat(58,61,64)+.33*down:.34*care-.21*anger)
  a.b.rotation.x+=.16*beat(43,47,51)+(i?1.17*down:.61*care+.13*anger)
  const crouch=i?down:care
  if(crouch){
   for(const k of ['left','right']){
    limb(a,'hip-'+k,-.29-.94*crouch,k==='left'?-.1:.1)
    limb(a,'knee-'+k,.58+1.87*crouch);limb(a,'foot-'+k,-.29-.93*crouch)
   }
   shift(a,v(0,.012-sole(a.feet),0))
  }
  face(a,{shut:Math.max(blink(4+i,12,17+i,23,32+i,42,49+i,58,65,75,84+i,92,104,112+i,120),i?beat(96.9,97.5,99):0),lid:1+.18*beat(76,79,82)-.26*(i?down:anger),up:.54*care,slant:i?-.21*down:.42*anger,iris:1-.23*anger,x:.44*look*(i?1:-1),asym:.34*beat(60,61,63)})
 }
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
 const body=(a,x,y,z)=>a.b.localToWorld(v(x,y,z))
 if(!street){
  reach(K,'left',body(K,-.2,.43,.32),beat(39,40.5,42))
  for(const a of [K,P])for(const side of ['left','right'])reach(a,side,v(-.26,1.29+(side==='left'?.12:0)+.084*sin(4*t),-9.36),hold(43,45,49,50))
 }else{
  reach(B,'right',body(B,.12,.19,.54),beat(77,79,81))
  reach(L,'left',body(L,-.37,.21,.53),beat(84,86,88))
  reach(L,'right',chest(P).add(v(0,.05,-.13)),beat(96.47,96.99,97.46))
  reach(K,'right',pos(joint(P,'shoulder-left')),hold(99,101,105,108))
  for(const k of ['left','right'])reach(P,k,v(.87+(k==='left'?.18:-.18),.07,1.07),down)
 }
 if(street){
  if(!e.iris){e.iris=[];K.h.traverse(m=>{if(m.isMesh&&['Iris','eye-pupil','clash-iris-fibres'].includes(m.name)){m.material=m.material.clone();e.iris.push(m)}})}
  for(const m of e.iris)m.material.color.setHex(0x44332a).lerp(new T.Color(0xe51a30),s(117.5,124))
 }
 const show=hold(91,92.9,96.95,97.57),drop=s(97,97.62)
 cell.visible=t>=91&&t<112
 cell.position.copy(chest(P)).add(v(-.213,.19*show,-.25-.09*show)).lerp(v(.83,.037,.97),drop)
 cell.rotation.set(-.16-1.41*drop,.21*drop,.04)
 reach(P,'right',cell.position.clone().add(v(0,-.074,.039)),hold(90.5,91,97,97.22))
 if(t>=97&&t<112){
  const back=hold(103.8,105.24,110,112)
  reach(P,'right',v(.83,.05,.97).lerp(chest(P).add(v(-.09,.06,-.22)),s(105.96,108.64)),back)
  const grab=s(105.24,105.96),h=hand(P,'right')
  cell.position.lerp(v(h.x,.037,h.z),grab)
  cell.position.y+=(Math.max(.037,h.y-.015)-.037)*s(106.34,106.96);cell.rotation.x+=1.46*s(105.96,108.64)
 }
 const pair=head(K).lerp(head(P),.5).add(v(0,-.26,0))
 const follow=(p,x,y,z,f=42)=>aim(p.clone().add(v(x,y,z)),p,f)
 const close=(a,x,z)=>follow(head(a).add(v(0,-.085,0)),x,.035,z,35)
 switch(n){
 case 0:shot([.28,1.63,52.7+u],v(0,1.61,59-u*2),49);break
 case 1:case 2:follow(pair,.46-u,.24,-2.54,41);break
 case 3:follow(pair,-2.25,1.41,3.33,48);break
 case 4:follow(pair,1.77,.16,-2.52,46);break
 case 5:follow(pair,-.66,.58,3.87,47);break
 case 6:follow(pair,-.66,1.37,4.17,51);break
 case 7:shot([-.91,2.38,-2.83-u],v(-.33,1.36,-9.41),48);break
 case 8:shot([2.17,1.69,-7.07],v(.69,1.25,-9.41),47);break
 case 9:case 10:shot([2.62,1.71,-8.81],v(-.12,1.24,-9.27),39);break
 case 11:shot([-.51,2.45,-4.73],v(-.31,1.42,-9.52),52);break
 case 12:case 13:follow(pair,.21,.12,2.46,39);break
 case 14:follow(pair,-1.47,1.35,4.24,51);break
 case 15:follow(pair.add(v(1.86,.24,1.1)),-6.67,4.63,-5.7,50);break
 case 16:shot([1.22,2.16,7.8-u],v(.31,1,.42),46);break
 case 17:follow(chest(B),.57,.48,2.17,42);break
 case 18:follow(pair,-.62,.21,-2.69);break
 case 19:follow(chest(L),-.74,.54,2.52);break
 case 20:close(K,.52,-1.56);break
 case 21:close(P,.91,-1.53);break
 case 22:shot([3.77,1.35,1.84],v(.34,1-.34*down,1.19),46);break
 case 23:follow(pair,-1.49,.54,-2.16,42);break
 case 24:follow(pair,.88,.85,-2.18,42);break
 case 25:follow(pair,-1.98,.49,-1.33);break
 case 26:shot([3.8,1.64,2.8],v(.1,1,.28),46);break
 case 27:close(L,-.48,1.81);break
 case 28:close(K,.24,-1.51+.28*u);break
 default:shot([1.41,2.37,3.83],v(.12,1,.22),45)
 }
}
