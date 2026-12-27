import {mount} from './mounts.ts'
import {retakes} from './retakes-v510.js'
import {rejet} from './rejet-v58.js'
import {continuityPass} from '/continuity-v56.js'
import {survey,gesture,walkCrowd} from '/limbs-v55.js'
import {blocking,signals,audience,aftermath} from '/staging-v54.js'
import {phrase,exchange} from '/choreo-v53.js'
import {weight,plant} from '/weight-v52.js'
import {travel,momentum,beats} from '/duel-v51.js'
import {humanHandRig} from '$lib/tour/humanHandRig.ts'
import {reach as grip} from '/returnCast.ts'
import {loaded,women} from '/returnCast.ts'
import {castGroup} from '/crowd.ts'
// The entire scene is evaluated from absolute time, including the off-camera cast.
function extras(T,world){
 const g=new T.Group();world.add(g);g.userData.panel=true
 const birds=[loaded(g,3.39,4.23,-2.47),loaded(g,5.44,4.88,-2.71),mount(g,false,2.48,6.42,-2.96)]
 const crowd=new T.Group();g.add(crowd)
 women(crowd,0,0)
 castGroup(crowd,1,[[2,-1.3,0,.25],[4,1.4,-.33,-.38],[5,-2.35,-.2,.3],[7,2.35,-.3,-.4]])
 castGroup(crowd,2,[[6,-3.15,-.14,.42],[5,-2.89,.57,.07]])
 crowd.position.set(.1,0,-5.7)
 const crates=[]
 const shutter=new T.Group();g.add(shutter);shutter.position.set(-4.72,4.23,1.04)
 block(g,0x211d20,-5.15,4.23,.4,.06,1.05,1.34)
 for(let j=0;j<7;j++)block(shutter,0x8c6441,0,j*.14-.42,-.64,.09,.13,1.28)
 const watcher=new T.Group();g.add(watcher);castGroup(watcher,1,[[3,0,0,1.55]])
 watcher.position.set(-5.04,2.67,.4)
 block(g,0xc69e76,-4.96,3.04,.4,.16,1.41,1.63)
 block(g,0x785034,-4.91,3.74,.4,.23,.09,1.63)
 function block(p,c,x,y,z,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}))
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m
 }
 for(let i=0;i<3;i++){
  const q=new T.Group();g.add(q);crates.push(q)
  block(q,0x714124,0,0,0,.69,.5,.56)
  for(const z of [-.29,.29])for(let j=-1;j<2;j++)block(q,0xb87d43,0,.165*j,z,.71,.15,.035)
  for(const x of [-.32,.32])block(q,0xd19c5d,x,0,0,.072,.54,.64)
 }
 const dust=Array.from({length:36},(_,i)=>{const q=new T.Mesh(new T.IcosahedronGeometry(.012+i%5*.006),new T.MeshBasicMaterial({color:0xb99770}));g.add(q);return q})
 return {g,birds,crowd,crates,dust,shutter,watcher}
}
const cache=new WeakMap()
export function fightV5({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth}){
 if(record.retour)return retakes(arguments[0],extras)
 if(record.rejet)return rejet(arguments[0],extras)
 if(!cache.has(record))cache.set(record,extras(T,world))
 const {birds,crowd,crates,dust,shutter,watcher}=cache.get(record)
 const B=role('bretelles'),R=role('fourrure'),fast=record.duel,t=record.finale?.[Math.round(u*(record.n-1))]??(record.clock+u*(record.n-1)*(fast?record.span/record.n:1))/24
 const s=(a,b)=>smooth(t,a,b),p=(a,b,c)=>s(a,b)*(1-s(b,c)),sin=Math.sin,pi=Math.PI
 const hit=(x,w=.18)=>Math.exp(-(((t-x)/w)**2))
 const joint=(a,key)=>a.o.getObjectByName(key)
 const kicks=[6,9,12.4,19,23,26,32.2,39,42,49,54,59,62.5,76.4,82.2,88]
 const cast={K,B,R,L}
 const shock=(fast?beats.map(b=>b[0]):kicks).reduce((n,x)=>n+hit(x,.11),0)
 function path(keys,time=t){
  if(fast)return travel(keys,time)
  let j=1;while(j<keys.length-1&&time>keys[j][0])j++
  const [a,...x]=keys[j-1],[b,...y]=keys[j],q=smooth(time,a,b)
  return x.map((n,i)=>n+(y[i]-n)*q)
 }
 // x, z, heading. Body reactions layer on top of planted contact positions.
 function body(a,keys,lean=0,bend=0,guard=0,fall=0,roll=0,lift=0){
  if(fast){
   const insert=(...marks)=>{keys.push(...marks);keys.sort((a,b)=>a[0]-b[0])}
   if(a===K)insert([4.7,-.19,1.52,4.52],[7.93,-.16,1.39,4.87],[11.63,.24,.63,4.66],[25.36,-1.89,2.29,1.75],[28.58,-1.93,2.02,1.42],[30.47,-.88,1.66,1.65],[31.37,-.69,1.22,1.13],[40.44,-.06,.87,2.95],[51.46,-1.21,.04,1.91],[56.76,-.25,-.11,2.59],[60.63,-.11,-.39,2.92],[61.57,-.03,-.57,2.73])
   if(a===B)insert([4.68,-.75,1.43,1.46],[7.93,-.72,1.51,1.71],[11.63,-.4,.62,1.58])
   if(a===R)insert([21,-.04,.24,-.87],[25.36,-1.26,2.14,-1.38],[28.58,-1.25,2.11,-1.62],[30.47,-.31,1.73,-1.61],[31.37,-.12,1.51,-1.91])
   if(a===L)insert([51.46,-.57,-.31,-.86],[56.76,.18,-.71,-.68],[60.63,.12,-.91,-.43])
   if(record.choreo){
    if(a===R)insert([12.7,2.1,.14,-1.23],[15.66,.84,.64,-1.84],[16.36,1.14,1.14,-2.14])
    if(a===K){
     keys.find(k=>k[0]===12.4)[1]=.36
     keys.find(k=>k[0]===32.2)[1]=-.66
    }
    if(a===K)insert([15.65,.13,.42,2.11],[28.01,-2.34,2.14,1.44],[48.52,-.65,1.48,2.68],[49.62,-.91,.54,1.85])
   }
   if(a===R)keys.splice(keys.findIndex(k=>k[0]===21),1)
  }
  if(record.staging){
   blocking(a,{...cast,P},keys)
   if(a===R){
    keys.splice(keys.findIndex(k=>k[0]===69),4,[86.8,1.97,.23,-1.5],[88.65,2.1,-.06,-1.48],[91,2.1,-.06,-1.48],[92.4,2.22,-.44,-1.48],[95.2,2.22,-.44,-1.48],[98.1,2.26,-.98,-1.49],[101,2.26,-.98,-1.49],[103,2.28,-1.22,-1.49],[141,2.28,-1.22,-1.49])
   }
   if(a===B){
    bend+=.48*p(74.29,76.52,77.86)
    roll-=.39*p(73.55,75.03,76.82)
   }
  }
  const exit=record.departure&&(a===P||a===K)&&t>=125
  if(exit){
   // A pause, a look down the road, two pivot steps, then forward travel.
   const route=a===P?[[129,.27,-.49,4.14],[131.7,.27,-.49,4.14],[132.65,.32,-.44,5.08],[133.6,.41,-.36,6.27],[134.3,.41,-.36,6.32],[139.7,.52,2.38,6.32],[141,.52,2.38,6.32]]:
   [[129,-.27,-.93,2.09],[133,-.27,-.93,2.09],[134,-.24,-.84,1.08],[135,-.25,-.73,.02],[135.45,-.25,-.73,.02],[140.55,-.26,1.98,0],[141,-.26,1.98,0]]
   keys.splice(keys.findIndex(k=>k[0]>=129),keys.length,...route)
  }
  let [x,z,y]=path(keys),prev=path(keys,t-.05),next=path(keys,t+.05)
  const m=fast?momentum(a,cast,t,p):null
  if(m){
   x+=m.forward*sin(y)+m.side*Math.cos(y);z+=m.forward*Math.cos(y)-m.side*sin(y)
   lean+=m.lean;roll+=m.tilt;bend=Math.min(.94,bend+m.flex);guard=Math.min(1.02,guard+m.guard)
  }
  const w=record.weight?weight(a===K?'K':a===B?'B':a===R?'R':a===L?'L':'P',t,s,p):null
  if(record.staging&&a===P){
   w.active=.93*s(0,1.3)*(1-s(63.75,66))
   w.dip+=.31*p(42.4,44.82,46.63)+.25*p(62.5,63.4,64.7)
   w.back+=.22*p(42.6,44.8,46.7)-.16*p(62.54,63.41,64.58)
  }
  if(record.staging)aftermath(a,{...cast,P},w,t,s,p)
  if(w){
   if(record.choreo){
    phrase(a,cast,w,p)
    if(a===K)roll-=.32*p(42.85,43.72,45.68)
   }
   y+=w.hips;lean+=w.back;bend=Math.min(.94,bend+w.dip)
   x-=w.retreat*sin(y);z-=w.retreat*Math.cos(y)
  }
  // Stagger the legs, shoulders and head on the two different landings.
  const floorBeat=a===B?12.4:32.2
  const tumble=record.weight&&(a===B||a===R)?p(floorBeat,floorBeat+.67,floorBeat+2.35):0
  if(tumble){
   roll+=(a===B?-.23:.28)*tumble
   lean+=.25*tumble
   bend+=.23*p(floorBeat,floorBeat+.38,floorBeat+.97)
  }
  if(record.limbs){
   if(a===R)w.active=Math.max(w.active,1-s(11,14))
   if(a===L)w.active=Math.max(w.active,1-s(33,36))
   if(a===K||a===P)w.active=1
   w.cycle=a===P?.81:a===K?.91:.79
   w.walk=true
  }
  const gettingUp=record.departure&&a===B&&t>=71&&t<77
  if(gettingUp){
   // Roll onto the elbow, sit, pull both heels in, then push over the feet.
   const sit=s(72.5,74.9),push=s(75.16,76.94)
   x=-2+.4*push;z=.11-.10*push;y=1.25+.55*s(74.5,77)
   fall=1-sit
   roll=-.20*p(71.8,73.6,75.2)
   lean=.89*p(74.15,75.58,77)
   bend=0;guard=.06*s(76,77)
   w.active=s(76.62,77)
  }
  const speed=Math.min(1,Math.hypot(next[0]-prev[0],next[1]-prev[1])*5)
  let distance=0
  for(let i=1;i<keys.length;i++){const [f,m,n]=keys[i-1],[e,g,h]=keys[i];distance+=Math.hypot(m-g,n-h)*s(f,e)}
  if(fast)distance=keys.slice(1).reduce((d,k,i)=>d+Math.hypot(k[1]-keys[i][1],k[2]-keys[i][2])*Math.max(0,Math.min(1,(t-keys[i][0])/(k[0]-keys[i][0]))),0)
  if(record.limbs&&t>65)w.cycle=a===P?.51:a===B?.57:.72
  if(exit){
   const lead=a===P, start=lead?134.3:135.45, stop=lead?139.7:140.55
   const walk=s(start-.4,start+.55)*(1-s(stop-.6,stop+.1))
   const phase=2*pi*(t-start)/(lead?1.12:1.04)
   w.cycle=lead?1.12:1.04
   w.mark=(time,sign)=>{
    const [cx,cz,angle]=travel(keys,time)
    return v(cx+sign*.109*Math.cos(angle),0,cz-sign*.109*sin(angle))
   }
   const sway=.026*walk*sin(phase)
   x+=sway*Math.cos(y);z-=sway*sin(y)
   w.spine+=.073*walk*Math.cos(phase)
   w.bank+=.033*walk*sin(phase)
  }
  const cycle=record.limbs?2*pi*t/w.cycle:distance*5.4,q=sin(t*3+x)*.018
  save(a.o);save(a.b);save(a.h)
  a.o.rotation.set(-1.43*fall,y,roll,'YXZ')
  a.b.rotation.set(lean+q,m?.turn||0,0)
  a.h.rotation.set(-.42*lean+.035*sin(2*t+x),.066*sin(1.7*t+x),0)
  if(m)a.h.rotation.y-=.68*m.turn
  for(const side of ['left','right']){
   const sign=side==='left'?-1:1,step=sign*speed*Math.cos(cycle)
   const fwd=fast?Math.cos(y)*(next[1]-prev[1])+sin(y)*(next[0]-prev[0]):1
   const cross=fast?Math.cos(y)*(next[0]-prev[0])-sin(y)*(next[1]-prev[1]):0
   const scale=Math.max(.035,Math.hypot(fwd,cross))
   limb(a,'hip-'+side,step*.59*fwd/scale-1.13*bend-.14*speed-.28*fall,sign*(.09+.13*bend)+step*.29*cross/scale)
   limb(a,'knee-'+side,.07+1.94*bend+.68*speed*Math.max(0,sign*sin(cycle))+.33*fall)
   limb(a,'foot-'+side,-.72*bend-.34*step)
   limb(a,'shoulder-'+side,-.14-(record.limbs?.42*(1-.66*guard)*Math.sign(fwd)*Math.min(1,Math.abs(fwd)/.025):.51)*step-.61*guard+q+(m?.pull[sign>0?1:0]||0)*.64,sign*(.16+.23*guard+.42*fall))
   limb(a,'elbow-'+side,-.22-1.24*guard-.39*speed)
  }
  if(record.continuity&&a===P){
   const free=(1-s(22.5,24.5)+s(28,30))*(1-s(110,115)+s(123,128))
   for(const [sign,side] of [[-1,'left'],[1,'right']]){
    joint(P,'elbow-'+side).rotation.x+=free*(.18-.08*speed)
    joint(P,'shoulder-'+side).rotation.x+=free*(.07-.065*sign*sin(t*2.7))
   }
  }
  if(exit){
   const blend=s(128,130),lead=a===P,start=lead?134.3:135.45
   const pace=s(start-.38,start+.7)*(1-s(lead?139:140,lead?139.9:140.8))
   const swing=pace*sin(2*pi*(t-start)/w.cycle-.13)
   for(const [sign,side] of [[-1,'left'],[1,'right']]){
    const sh=joint(a,'shoulder-'+side),el=joint(a,'elbow-'+side)
    sh.rotation.x+=(.13-sign*.30*swing-sh.rotation.x)*blend
    sh.rotation.z+=(sign*.14-sh.rotation.z)*blend
    el.rotation.x+=(-.025-.14*pace-el.rotation.x)*blend
   }
  }
  if(tumble){
   const catching=a===B?'left':'right',other=a===B?'right':'left'
   joint(a,'knee-'+catching).rotation.x+=.66*tumble
   joint(a,'hip-'+catching).rotation.x-=.37*tumble
   joint(a,'shoulder-'+other).rotation.x-=.88*tumble
   joint(a,'elbow-'+other).rotation.x-=.46*tumble
   joint(a,'shoulder-'+catching).rotation.z+=(a===B?-.51:.51)*tumble
   a.h.rotation.x+=.33*p(floorBeat+.36,floorBeat+1,floorBeat+2.35)
  }
  if(w&&w.active>0){
   const pivot=v(0,a===K?.211:.155,0)
   a.b.rotation.set(lean+q,m.turn+w.spine,w.bank,'YXZ')
   const offset=pivot.clone().applyQuaternion(a.b.quaternion).sub(pivot)
   a.b.position.add(offset)
   a.h.rotation.x-=.33*lean
   a.h.rotation.y+=w.look-.76*(w.hips+w.spine)
   a.h.rotation.z-=.64*w.bank
   for(const [i,side] of ['left','right'].entries()){
    const sign=i?1:-1,sh=joint(a,'shoulder-'+side),el=joint(a,'elbow-'+side)
    sh.rotation.x+=w.active*(sign*w.lead*.21-.28*w.cover[i]+.37*w.draw[i])
    sh.rotation.z+=sign*w.active*(.22*w.draw[i]+.12*w.cover[i])
    el.rotation.x-=w.active*(.32+.25*w.cover[i]+.19*w.draw[i]+sign*.13*w.lead)
   }
   for(const b of [a.h,joint(a,'shoulder-left'),joint(a,'shoulder-right')]){
    if(b.parent===a.b.parent){save(b);b.position.add(offset)}
   }
  }
  for(const socket of [a.h,joint(a,'shoulder-left'),joint(a,'shoulder-right')]){
   if(socket.parent!==a.b.parent)continue
   save(socket);socket.position.sub(a.b.position).applyQuaternion(a.b.quaternion).add(a.b.position)
   socket.quaternion.premultiply(a.b.quaternion)
  }
  if(gettingUp){
   const blend=s(71.5,72.5)*(1-s(76.56,77))
   a.h.rotation.x+=.38*p(71.6,73.4,75.4)
   for(const [sign,side] of [[-1,'left'],[1,'right']]){
    const tuck=s(72.55+sign*.28,75.1+sign*.18)
    const rise=s(75.16,77)
    const thigh=(-1.71-.54*tuck-.48*s(72.82,74.18))*(1-rise)-.08*rise
    const calf=(.4+1.91*tuck)*(1-rise)+.14*rise
    const set=(name,angle)=>{const r=joint(a,name+'-'+side).rotation;r.x+=(angle-r.x)*blend}
    set('hip',thigh+1.43*fall)
    set('knee',calf)
    set('foot',-(thigh+calf)*tuck)
    set('shoulder',-.19-.58*p(74.25,75.48,76.9))
    set('elbow',-.29-.54*p(72.5,74,75.53))
   }
  }
  pin(a,x,z)
  shift(a,v(0,(.014-sole(a.feet))*(1-fall)+(.26-pos(a.b).y)*fall+lift,0))
  if(record.staging&&!record.limbs&&t>65)w.cycle=a===P?.51:a===B?.57:.72
  if(w)plant({a,T,v,t,w,keys,sole,pos,joint,shift,smooth,bend,lift,fall})
  const low=sole(a.feet);if(low<0)shift(a,v(0,.01-low,0))
 }
 const down=s(62.5,63.6),drag=p(73,75.6,76.8),fear=s(68,73),release=s(121,132)
 body(B,[[0,-1.38,-1.47,.62],[2,-1.54,.21,1.08],[4,-.86,1.18,1.23],[6,-.55,1.5,1.57],[7,-.93,1.8,1.9],[9,-.35,1.34,2],[11,-.74,.61,1.31],[12.4,-.27,.45,1.7],[13.2,-1.8,.14,1.4],[32,-2,.11,1.25],[71,-2,.11,1.25],[77,-1.6,.01,1.8],[82.2,-.84,-.64,1.8],[83.55,-1.98,-1.69,1.53],[141,-1.98,-1.8,1.52]],.4*hit(9)+.32*p(77,81,83),.82*p(73.65,75.8,78)+.56*p(82.2,82.67,83.25),.72*p(1,6,13)+.6*p(76,82,83),s(12.4,13.3)-.15*p(15,18,24)-s(73,77)+s(82.2,83.55),-.17*p(12.4,13,15)-.34*p(73,74.9,77)+.31*p(82.25,82.68,83.5))
 body(R,[[0,1.38,-1.47,-.5],[8,1.88,-.92,-.8],[14,2.43,.57,-1.55],[17,1.61,1.08,-1.93],[19,.85,.48,-1.41],[21,.48,-.38,-.94],[23,.11,.44,-1.28],[25,-.94,1.84,-1],[27,-1.59,2.5,-1.54],[30,-.47,2.22,-1.55],[32.2,-.07,1.46,-1.22],[33.4,1.97,.23,-1.5],[69,2,.14,-1.52],[91,2.39,-.74,-1.48],[102,2.26,-1.55,-1.49],[141,1.97,-1.81,-1.52]],.26*p(17,19,20)+.37*p(22,23,24)+.5*p(29,32,33),.47*p(20,21,22),.7*p(10,20,34),s(32.2,33.4)-.14*p(37,39,45)-.095*p(88,97,103),.17*p(31,32,34))
 body(L,[[0,.41,-.99,-.48],[8,.3,-1.7,.04],[18,-.4,-1.9,.26],[31,.19,-1.8,-.25],[36,.46,-.53,-.42],[39,.26,.12,-.36],[42,.18,.43,-.34],[46,.54,-.27,-.47],[49,.06,.45,-.58],[52,-.72,-.06,.53],[54,-.71,-.41,.9],[57,.35,-.93,-.62],[59,.25,-.58,-.52],[61,.26,-.97,-.55],[62.5,.1,-1.07,-.38],[64,0,-1.71,0],[74,0,-1.71,0],[76,0,-1.77,0],[77,0,-1.84,0],[141,0,-1.71,0]],.38*hit(42,.42)+.45*hit(49,.5)-.38*hit(59,.35)-.46*hit(62.8,.31)+.17*down-.24*hit(76.5,.26)-.26*hit(88.2,.26),.31*p(37,42,45)+.29*p(50,54,57),.88*s(34,37)*(1-down)+fear*.8)
 if(down){
  for(const side of ['left','right']){
   limb(L,'hip-'+side,-1.47*down,side==='left'?-.26:.26);limb(L,'knee-'+side,.62*down)
  }
  if(record.staging){
   const fold=s(62.65,64.12)
   for(const side of ['left','right']){
    const leg=joint(L,'hip-'+side)
    leg.rotation.order='YXZ'
    leg.rotation.y+=.83*fold
    leg.rotation.x-=.47*fold
    joint(L,'knee-'+side).rotation.x+=.09*fold
   }
  }
  shift(L,v(0,((record.staging?.46:.59)+.14*drag-pos(L.b).y)*down,0))
  if(sole(L.feet)<0)shift(L,v(0,.01-sole(L.feet),0))
 }
 const wind=p(84,87.4,87.97)+s(104,111)*(1-s(117,126))
 const kneel=p(42,43.6,46.6),stun=p(9,9.7,11.3),turn=s(119,122)*(1-s(129,134))
 body(K,[[0,-.16,1.53,3.14],[3,-.13,1.54,4.27],[5.6,-.13,1.5,4.66],[6.35,.2,.96,4.33],[8,.11,.93,4.68],[9,.23,1.07,4.91],[9.85,.88,.84,4.52],[11.3,.46,.54,4.7],[12.4,.21,.4,4.7],[14,.06,.37,4.57],[16,.06,.37,1.7],[19,.22,.57,1.74],[20,-.26,1.24,2.4],[22,-.64,.8,2.07],[23,-.52,.62,1.95],[24,-1.34,1.67,1.91],[26,-2.36,2.54,1.71],[27,-2.36,2.54,1.71],[29,-1.62,1.7,1.4],[31,-.85,1.14,1.36],[32.2,-.54,1.23,1.18],[33.5,-.05,1.47,1.98],[36,-.28,1.32,2.82],[39,.04,.68,2.89],[41,-.09,1.21,2.82],[42,-.01,1.05,2.88],[43.5,-.85,2.66,2.8],[46,-.85,2.66,2.8],[49,-.41,.84,2.44],[50,-1.12,.21,1.65],[52,-.72,.59,3.1],[54,-.22,.06,3.95],[55,-.77,.67,3.48],[57,-.62,.42,2.65],[59,-.09,-.1,2.67],[60,-.4,.14,2.66],[62.5,-.07,-.57,2.86],[64,-.2,-.24,3],[67,-.39,.12,3.06],[70,-.39,.12,3.06],[74,-.24,-1.03,2.82],[77,-.27,-1.1,2.83],[80,-.28,-1.11,3.52],[82.2,-.32,-1,4.18],[84,-.23,-1.05,2.88],[88,-.22,-1.17,2.83],[96,-.24,-1.12,2.83],[103,-.24,-1.12,3.66],[106,-.24,-1.12,2.84],[117,-.24,-1.12,2.84],[119,-.27,-.98,3.12],[123,-.27,-.98,2.5],[129,-.27,-.93,2.09],[135,-.38,.22,1.29],[141,-.39,.76,.62]],
 .48*stun+.32*kneel+.45*hit(49,.56)+.37*hit(6,.38)+.42*hit(26,.51)+.17*hit(74,.86)+.31*hit(76.4,.38)+.53*hit(88,.28)+.15*p(89,96,110)-.19*wind+.15*release,
 .65*stun+.91*kneel+.6*hit(6,.32)+.41*hit(12.4,.43)+.57*hit(21,.53)+.61*hit(49,.54)+.35*hit(61.9,.37)+.33*hit(63,.38)+.49*hit(88,.4),.84*s(3,5)*(1-s(62,66)),0,.16*hit(21,.38)-.19*hit(49,.42),.34*hit(62.5,.28))
 body(P,[[0,.58,1.68,3.65],[5,1.05,2.18,4.18],[11,1.54,2.34,3.88],[16,1.94,2.89,3.65],[21,2.5,2.93,2.98],[27,2.73,3.12,.51],[30,2.32,2.58,-1.37],[52,1.75,2.4,-2.53],[68,1.42,2.34,-2.63],[81,1.21,2.02,-2.86],[89,.91,1.91,-2.76],[111,.78,1.7,-2.8],[114,.58,1.26,-2.72],[116.55,-.45,-.62,-3.22],[119,-.47,-.48,-3.58],[123,-.12,-.47,-3.1],[128,.27,-.49,-2.35],[135,.5,.49,-2.02],[141,.35,.97,-1.79]],.18*hit(26,.46)+.34*p(113,116,119)+.24*hit(119,.42),.27*hit(119,.6),.61*p(21,25,30)+.43*s(71,88)*(1-release))
 K.h.rotation.x+=.26*p(42,44,47)+.18*s(64,70)-.24*p(97,102,105)+.16*release
 K.h.rotation.y+=.51*p(13,15,16)-.47*p(95,102,105)-.74*turn
 P.h.rotation.x-=.17*p(22,25,29)+.23*p(115,120,127)
 L.h.rotation.x-=.31*p(72,77,80)+.33*hit(88,.55)
 B.h.rotation.y+=.41*p(90,95,101)
 function reach(a,side,target,alpha){
  if(record.limbs&&alpha>0)return gesture({a,side,target,alpha,T,pos,v,joint,save})
  if(alpha>0)touch(a,side,pos(joint(a,'hand-'+side)).lerp(target,alpha))
 }
 function contact(a,side,b,at,height=.58,width=1){
  const k=p(at-.47*width,at,at+.39*width)
  if(k>0)reach(a,side,pos(b.b).lerp(pos(b.h),height).lerp(pos(a.b),.19),k)
 }
 if(fast){
  for(const [at,who,sg,h,kind] of beats){
   if(record.choreo&&(at===12.4||at===32.2))continue
   if(Math.abs(t-at)>.77)continue
   const a=cast[who],b=who==='K'?(at<15?B:at<35?R:L):K,side=sg===1?'right':'left'
   const goal=pos(b.b).lerp(pos(b.h),h)
   if(kind==='duck'||kind==='slip')goal.y+=.36
   else {
    // Stop at the costume surface. Use the incident angle from the fist side.
    const normal=pos(joint(a,'shoulder-'+side)).sub(goal);normal.y*=.25
    goal.addScaledVector(normal.normalize(),b===L?.213:b===K?.158:.18)
   }
   if(record.weight){
    const arc=p(at-.41,at-.18,at)*.095+p(at,at+.22,at+.6)*.116
    goal.add(v(sg*arc,.05*arc,0).applyQuaternion(a.o.quaternion))
   }
   reach(a,side,goal,record.weight?p(at-.37,at,at+.61):p(at-.34,at,at+.49))
   if(kind==='block')reach(b,sg===1?'left':'right',pos(joint(a,'hand-'+side)),p(at-.37,at+.025,at+.46))
  }
  if(record.staging&&t>79){
   reach(B,'right',pos(K.h).add(v(.05,.07,.07)),p(81.13,81.89,82.47))
   reach(K,'left',pos(joint(B,'elbow-right')),p(81.5,81.96,82.59))
   contact(K,'right',B,82.2,.23,1.36)

  }
 }else for(const [a,side,b,at,h] of [[B,'right',K,6,.86],[B,'left',K,9],[K,'right',B,12.4,.23],[R,'left',K,19],[R,'right',K,21,.85],[R,'left',K,23],[K,'left',R,32.2,.35],[K,'right',L,39,.2],[L,'right',K,42],[L,'left',K,49],[K,'left',L,54,.22],[K,'right',L,59,.25],[K,'right',L,62.5,.46],[K,'right',B,82.2],[K,'right',L,88,.78]])contact(a,side,b,at,h)
 for(const side of ['left','right']){
  if(!record.staging)reach(P,side,pos(birds[0].getObjectByName('Cou')).add(v(0,-.26,-.39)),p(23,26.8,29.3))
  reach(L,side,pos(joint(K,'shoulder-'+side)),(fast?p(39.16,39.59,40.16):p(38.85,39.4,40.5))+p(41.55,42,42.38))
 }
 if(record.choreo)exchange({K,B,R,L,T,t,v,p,s,pos,joint,reach,shift,sole})
 reach(K,'left',pos(L.b).lerp(pos(L.h),.52).add(v(-.1,0,.13)),s(72.8,74)*(1-s(76.4,77.1))+s(85,86.8)*(1-s(89,90)))
 if(record.staging&&wind){
  const upper=joint(K,'shoulder-right'),lower=joint(K,'elbow-right')
  upper.rotation.x+=(-2.03-upper.rotation.x)*wind
  upper.rotation.z+=(.78-upper.rotation.z)*wind
  lower.rotation.x+=(-1.24-lower.rotation.x)*wind
 }else if(wind){
  limb(K,'shoulder-right',-.14-1.89*wind,.16+.62*wind)
  limb(K,'elbow-right',-.22-1.02*wind)
 }
 if(record.staging)contact(K,'right',L,88,.78,1.21)
 const hold=s(116,116.65)*(1-s(120,123))
 reach(P,'right',pos(joint(K,'elbow-right')),hold)
 reach(P,'left',pos(joint(K,'shoulder-left')),hold)
 for(const [i,o] of birds.entries()){
  const startle=p(22+i,24+i,28+i)+p(86+i,88+i,92+i)
  o.getObjectByName('Cou').rotation.set(.08*sin(2*t+i)-.41*startle,.24*sin(t+i)+.35*startle,0)
  o.getObjectByName('Tête').rotation.x=.12*sin(t*3+i)+.37*startle
 }
 for(const [i,q] of crates.entries()){
  const tumble=s(26,27)
  q.position.set(-3.17-(i===1?.79:0)-.5*tumble*(i===2),.27+(i===2?.55*(1-tumble):0),2.6+(i===2?1.03*tumble:0))
  q.rotation.set(i===2?pi*tumble:0,.14*i,0)
 }
 for(const [i,d] of dust.entries()){
  const last=kicks.filter(k=>k<=t).at(-1)??-10,h=t-last
  d.visible=h<.68
  if(d.visible){d.position.copy(pos(K.b));d.position.y=.02+h*(.68+i%3*.25)*(1-h/.68);d.position.x+=Math.cos(i*2.4)*(.22+h*(i%4+.4)*.43);d.position.z+=sin(i*2.4)*(.23+.91*h);d.scale.setScalar(1-h/.68)}
 }
 crowd.position.z=-11+5.25*s(67,94)-.42*s(101,103)
 for(const [i,o] of crowd.children.entries()){
  const flinch=p(100+i*.2,101.7+i*.2,105+i*.2)
  o.rotation.x=-.11*flinch
  const head=o.getObjectByName('manga-face')?.parent
  if(head)head.rotation.y=.09*sin(t+i)+.28*flinch
  for(const [j,side] of ['left','right'].entries()){
   const sh=o.getObjectByName('shoulder-'+side)
   if(sh&&i>=2){save(sh);sh.rotation.x-=.29*flinch+.21*s(88+i,93+i)}
   const hip=o.getObjectByName('hip-'+side)
   if(record.staging&&t>=66&&hip){
    const phase=s(67,94)*16*pi-s(101,103)*2*pi
    const gait=(j?1:-1)*Math.sin(phase)
    save(hip)
    hip.rotation.x=(i===7?.31:.23)*gait
    const knee=o.getObjectByName('knee-'+side)
    if(knee){save(knee);knee.rotation.x+=.24*Math.max(0,(j?1:-1)*sin(phase-.65))*Math.min(1,Math.abs(gait)*3)}
   }else if(hip&&i>=2)hip.rotation.x=(j?1:-1)*.21*sin(5*t+i)*(s(68,73)-s(89,94))
  }
 }
 // Link the witness's hands to the pendant, and the fallen men to the ground.
 const woman=crowd.children[0]
 const forearm=woman.getObjectByName('elbow-left'),arm=woman.getObjectByName('shoulder-left')
 arm.rotation.set(-.42-.26*s(94,103),0,-.17)
 forearm.rotation.set(-1.69,0,.62)
 if(record.departure&&t>71&&t<77){
  reach(B,'left',v(-2.13,.052,.42),s(71.9,73.35)*(1-s(74.98,75.95)))
  reach(B,'right',pos(joint(B,'knee-right')).add(v(.01,.085,.02)),p(73.55,75.32,76.96))
 }else if(t>73&&t<77)reach(B,'left',v(-1.83,.07,.37),p(73,74.9,77))
 if(t>87&&t<104){
  const effort=p(87,92,95)+p(95,98,104)
  if(record.continuity){
   const rise=s(87,88.18)*(1-s(102.72,104))
   const thigh=joint(R,'hip-left'),calf=joint(R,'knee-left')
   thigh.rotation.x+=(-.26-.63*effort-thigh.rotation.x)*rise
   thigh.rotation.z+=(.18-thigh.rotation.z)*rise
   calf.rotation.x+=(.42+.86*effort-calf.rotation.x)*rise
  }else{
  limb(R,'knee-left',.42+.86*effort)
  limb(R,'hip-left',-.26-.63*effort,.18)
  }
  R.b.rotation.x+=.23*effort
  R.h.rotation.x+=.41*effort
  if(record.departure){
   // Keep the near arm clear of the dirt as he tries to prop himself up.
   const brace=s(92.1,94.6)*(1-s(100.2,103.6))
   for(const [sign,side] of [[-1,'left'],[1,'right']]){
    const sh=joint(R,'shoulder-'+side),el=joint(R,'elbow-'+side)
    sh.rotation.x+=(-.19-.065*effort-sh.rotation.x)*brace
    sh.rotation.z+=(sign*(.32+.045*effort)-sh.rotation.z)*brace
    const fold=sign>0?s(94,97.8):0
    el.rotation.x+=(-.12-.33*fold-el.rotation.x)*brace
    el.rotation.z+=(-sign*1.72*fold-el.rotation.z)*brace
   }
  }
  const reachWeight=record.departure?effort*(1-s(92,94.6)+s(100.2,103.6)):effort
  reach(R,'left',pos(R.b).add(v(.23,-.25,.34)),reachWeight)
  reach(R,'right',pos(R.b).add(v(-.21,-.24,-.31)),reachWeight)
 }
 P.h.rotation.y+=.36*p(65,67.1,69.8)
 P.h.rotation.x+=.17*p(65,66.6,69)
 reach(P,'right',pos(P.b).add(v(-.16,.22,-.2)),p(65.5,68,71))
 if(record.departure){
  P.h.rotation.y+=.49*p(130.8,131.97,133.7)-.45*p(138.65,139.9,141.9)
  K.h.rotation.y-=.50*p(132.45,133.68,135.2)
  K.h.rotation.x-=.33*s(132,135.5)
 }
 if(t>=63){
  const panic=s(64,72)
  L.h.rotation.y+=.32*p(69,72,74)-.34*p(83,85,87)+.27*p(104,106,108)
  L.h.rotation.x-=.19*panic
  for(const side of ['left','right']){
   const eye=joint(L,'face-eye-'+side)
   if(eye)eye.scale.y=1+.22*panic
   const goal=pos(L.h).add(v(side==='left'?-.23:.23,-.15,.33))
   reach(L,side,goal,panic*(.56+.26*sin(t*3.4))*(1-s(115,120)))
  }
 }
 shutter.rotation.y=-1.52*s(90,91.23)
 watcher.visible=t>90.26;watcher.position.y=2.67-.18*(1-s(90.36,91.38))
 const adult=crowd.children[6],child=crowd.children[7]
 child.position.set(-2.78-.41*s(91,93),0,.76-.45*s(91,93))
 adult.rotation.y=.42-.27*s(91,93)
 grip(adult,'right',pos(child.getObjectByName('shoulder-right')),[1,-1,0])
 for(const [sign,side] of [[-1,'left'],[1,'right']]){
   const fist=humanHandRig(joint(K,'hand-'+side))
   fist?.pose('fist',(.85+.15*wind)*(1-s(129,131)))
   for(const a of [K,L,P]){
    const brow=joint(a,'face-brow-'+side)
    if(brow){save(brow);brow.rotation.z=sign*(a===K?.45-.69*s(118,127):a===L?.24-.54*s(59,67):-.17-.15*s(66,72))}
   }
 }
 if(t>=108&&t<119){
  const elbow=joint(K,'elbow-right')
  if(!elbow.getObjectByName('Doublure de toile')){
   const cloth=elbow.getObjectByName('Manche froncée')
   const fold=new T.Mesh(new T.SphereGeometry(.077,20,16),cloth?.material||new T.MeshLambertMaterial({color:0xfaf5eb}))
   fold.name='Doublure de toile';fold.position.y=-.004;fold.scale.y=1.28;elbow.add(fold)
  }
 }
 if(record.staging&&t<66){
  signals({K,P,L,B,R,t,p,s,v,pos,joint,reach,birds})
  audience({crowd,t,s,p,save})
 }
 if(record.staging){
  if(window.measure)(K.stat.witness??=[]).push([t,...[K,B,R,L,P].map(a=>pos(a.b).toArray()),sole(P.feet)])
 }
 if(record.limbs)walkCrowd({crowd,t,T,v,pos,sole,shift,save,smooth,plant,joint})
  if(record.finale){
  // The sleeve, eyes and breath carry the previous impact into the next exchange.
  B.h.rotation.y+=.49*p(.65,1.48,2.52)-.28*p(9.15,9.82,10.72)
  R.h.rotation.x+=.18*p(13,13.8,15.2)+.13*p(31.5,32.22,33.18)
  L.h.rotation.y+=.3*p(32.4,33.4,34.9)-.23*p(43,44.1,46)
  K.h.rotation.x+=.12*p(23,23.5,24.5)+.19*p(42.4,44,47)+.14*p(119,123,128)
  P.h.rotation.y+=.25*p(24,25.1,26.8)-.22*p(63,64.7,66.1)
  for(const [a,at,w] of [[K,9,.036],[B,13,.045],[R,32.4,.046],[L,62.8,.058],[P,89,.03]]){
   const f=s(at,at+.55)*(1-s(at+7,at+10))+s(87,88)*(1-s(103,104))*(at<87?1:0)
   a.h.rotation.x+=w*f*sin((t-at)*3.7)
  }
  const pain=p(43.1,44.58,47.51)
  if(pain)reach(K,'left',pos(K.b).add(v(.1,-.07,.19).applyQuaternion(K.o.quaternion)),.86*pain)
 }
 if(record.continuity)continuityPass({T,K,P,B,R,L,crowd,watcher,t,pos,sole,shift,v,save,record,u})
 if(record.staging&&window.measure&&!window.building)survey({K,P,B,R,L,crowd,watcher,t,pos,sole})
 if(fast&&window.measure&&!window.building){
  const marks=K.stat.marks??=[]
  K.stat.steps??=[]
  K.stat.steps.push([t,...[K,B,R,L].map(a=>a.feet.map(f=>[...pos(f).toArray(),sole([f])]))])
  const other=t<15?B:t<35?R:L
  const gap=pos(K.b).distanceTo(pos(other.b))
  if(gap<(K.stat.gap??10)){K.stat.gap=gap;K.stat.when=t}
  for(const [at,who,sg,h,kind] of beats){
   if(Math.abs(t-at)>.5*record.span/(24*record.n)+.0001)continue
   const a=cast[who],b=who==='K'?other:K,side=sg===1?'right':'left'
   const kick=record.choreo&&(at===12.4||at===32.2)
   const hand=pos(joint(a,(kick?'foot-':'hand-')+side)),target=kick?(at===12.4?pos(joint(B,'knee-left')):pos(R.b)):pos(b.b).lerp(pos(b.h),h)
   marks.push([at,kind,+gap.toFixed(2),+hand.distanceTo(target).toFixed(3),+hand.distanceTo(pos(joint(b,sg===1?'hand-left':'hand-right'))).toFixed(3)])
  }
 }
 const idx=Number(record.ref.split('-')[1])
 function shot(at,offset,fov=39){
  const eye=at.clone().add(v(...offset).multiplyScalar(record.finale||record.departure&&idx>=42&&t>=131?1:1-.081*smooth(u)))
  if(fast&&t<66){
   const sweep=record.finale?0:(smooth(u)-.5)*(idx%2?1:-1)*.16
   const ray=eye.clone().sub(at)
   eye.x+=ray.z*sweep;eye.z-=ray.x*sweep
   eye.lerp(at,.038*shock)
   fov-=1.4*shock
  }
  eye.y+=shock*.032;aim(eye,at,fov,idx===10&&(!fast||t<28.25)?1.63:idx===16?.75:.04)
 }
 function single(a,delta=0,dist=1.48,fov=34){
  const angle=a.o.rotation.y+delta
  shot(pos(a.h).add(v(0,-.08,0)),[dist*Math.sin(angle),.07,dist*Math.cos(angle)],fov)
 }
 const duo=(a,b,off,fov=40)=>shot(pos(a.b).lerp(pos(b.b),.5).add(v(0,.15,0)),off,fov)
 if(record.finale){
  if(t>=2.95&&t<10.95){duo(K,B,[.57-.37*s(3,11),.28,3.54],42);return}
  if(t>=10.95&&t<13.64){duo(K,B,[.32,.11,3.83],43);return}
  if(t>=21&&t<27){duo(K,R,[.62+.77*s(21,27),.37,4.03],44);return}
  if(t>=30&&t<33.45){duo(K,R,[.43,.34,4.16],44);return}
  if(t>=38.28&&t<45){duo(K,L,[3.98,.39,1.09-.76*s(38,45)],44);return}
  if(t>=57&&t<63.57){duo(K,L,[3.48-1.72*s(57,61.2),.67+.55*s(57,61.2),1.35+1.94*s(57,61.2)],43);return}
  if(t>=114.3&&t<121){duo(P,K,[-3.56+.83*s(115,121),.4,.39],44);return}
 }
 if(record.staging){
  if(idx===0){
   if(t<1.78)shot(v(.04,1.24,-1.34),[.05,.94,2.77],51)
   else shot(v(-.05,.93,.21),[3.74,1.92,1.24],45)
   return
  }
  if(idx===5){
   if(t<14.24)shot(v(.78,1.37,-1.51),[.84,.48,2.29],44)
   else shot(v(.53,.87,.02),[-.43,.93,4.37],43)
   return
  }
  if(idx===10&&t<28.25){shot(v(2.94,1.31,3.61),[-2.47,.16,-1.72],47);return}
  if(idx===12&&t<(record.finale?33.98:33.89)){shot(v(1.34,1.09,-9.41),[-.51,.13,3.51],39);return}
  if(idx===12){
   if(t<33.98)shot(v(.27,.91,.11),[.32,2.13,5.4],44)
   else shot(v(.24,1.24,-1.67),[.13,.14,2.63],41)
   return
  }
  if(idx===13){shot(pos(L.b).add(v(0,.25,0)),[1.23,.11,2.68+1.62*s(35,39)],41);return}
  if(idx===16){shot(v(-.17,.82,2.71-.78*s(46,48)),[.26,.69,3.41],42);return}
  if(record.departure&&idx>=42&&t>=131){
   const back=s(record.finale?131:132,141)
   shot(v(.05,.81,-.65+back*2.35),[1.46,1.02+back*1.65,3.54+back*1.35],41);return
  }
  if(idx===42&&t<131){
   shot(pos(joint(K,'hand-right')).add(v(0,.01,0)),record.finale?[-.086,.16,-.51]:[-.83,.07,.29],record.finale?33:35);return
  }
  if(idx===38){shot(v(-.03,.96,.53-.84*s(115,116.7)),[-3.63,.43,.27],44);return}
  if(idx===22&&t>63.57&&t<65.04){shot(v(-.37,1.04,-10.65),[.52,.12,3.62],40);return}
 }
 switch(idx){
 case 0:shot(v(.16,1,.43),[4.9,1.43,1.9],46);break
 case 1:if(record.choreo){duo(B,K,[.56,.16,2.77],39);break}single(B,-.91,1.69);break
 case 2:duo(K,B,[.49,.18,3.3],39);break
 case 3:duo(K,B,[.38,.49,3.4],41);break
 case 4:if(record.choreo){shot(v(-.14,.72,.48),[.55,-.24,3.21],42);break}duo(K,B,[.33,-.1,3.56]);break
 case 5:if(record.choreo){shot(v(-.53+1.39*s(13.16,14.95),.83,.38),[-1.28,1.05,3.98],43);break}shot(v(-.53,.81,.38),[1.76,.49,3.26]);break
 case 6:if(record.choreo){duo(K,R,[.39,.14,3.91],43);break}single(R,.64,2);break
 case 7:duo(K,R,[.38,.68,3.71],43);break
 case 8:duo(K,R,[-.69,.55,3.64],46);break
 case 9:shot(v(-2.01,1,2.4),[2.1,.35,3.86],42);break
 case 10:
  if(fast&&t>=28.25)duo(K,R,[.44,.34,3.85],40)
  else shot(v(3,1.48,3.59),[-2.65,.23,-2.61],47)
  break
 case 11:if(record.choreo){shot(v(-.29,.87,1.55),[-.91,-.26,3.81],43);break}duo(K,R,[-.16,-.17,4.16],40);break
 case 12:shot(v(.2,.87,.51),[.36,3.16,4.52],44);break
 case 13:single(L,.45,2.24,39);break
 case 14:duo(K,L,[3.55,.19,1.05],43);break
 case 15:duo(K,L,[4.3,.51,-.47],43);break
 case 16:if(record.choreo){shot(v(-.85+.22*s(46,48),.82,2.57-.87*s(46,48)),[2.57,.24,-1.54],41);break}single(K,-.87,1.56);break
 case 17:if(record.choreo){duo(K,L,[2.24,2.13,2.83],42);break}duo(K,L,[3.41,.63,2.13],41);break
 case 18:if(record.choreo){duo(K,L,[2.65,2.25,2.74],40);break}duo(K,L,[3.92,.52,1.47],43);break
 case 19:duo(K,L,[3.59,-.14,1.85],43);break
 case 20:duo(K,L,[2.88,.18,1.11],41);break
 case 21:if(record.choreo){duo(K,L,[3.64,-.39,1.36],44);break}duo(K,L,[3.41,-.24,.72],45);break
 case 22:shot(v(0,.95,-.75),[4.2,1.56,1.96],45);break
 case 23:single(P,.14+.33*u,1.77-.35*u);break
 case 24:duo(K,L,[3.27,.31,.83],44);break
 case 25:duo(K,L,record.departure?[2.67,.51,.85]:[2.24,.42,.71],39);break
 case 26:single(B,-.47,2.37,42);break
 case 27:duo(K,B,[.37,.39,3.92],40);break
 case 28:single(L,.64,1.73);break
 case 29:duo(K,L,[2.84,.32,.16],44);break
 case 30:
  if(t<91.5)shot(v(-5,4.21,.4),[2.62,-.51,-.42],35)
  else shot(v(-2.93,1.15,crowd.position.z+.46),[.52,.1,2.62],39)
  break
 case 31:shot(v(0,1,-1.2),[-2.15,1.23,-3.39],39);break
 case 32:shot(pos(R.b).add(v(.38,0,0)),[-.24,1.12,2.32],42);break
 case 33:single(K,.44,1.18,32);break
 case 34:shot(pos(crowd.children[0].getObjectByName('manga-face')).add(v(.21,-.06,0)),[.02,.08,1.83],35);break
 case 35:shot(pos(L.h).add(v(.1,-.04,0)),[1.1,.24,1.15],33);break
 case 36:L.o.visible=false;shot(pos(K.h).add(v(-.04,-.04,0)),[-.36,-.21,-1.13],41);break
 case 37:single(P,.41,1.76);break
 case 38:duo(P,K,[-3.39,.37,.45],43);break
 case 39:duo(P,K,[-2.43,.38,-.31],42);break
 case 40:duo(P,K,[1.82,.47,-.74],35);break
 case 41:single(P,.65,1.38);break
 case 42:
  if(t<131)shot(pos(joint(K,'hand-right')).add(v(0,-.045,0)),[-.59,.18,-.21],30)
  else duo(K,P,[.51,.59,2.32],39)
  break
 case 43:duo(K,P,[.1,.65,3.8],43);break
 default:shot(v(0,.68,-.29),[.04,3.97,5.06],42)
 }
}
