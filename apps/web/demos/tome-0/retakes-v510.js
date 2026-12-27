import {chamber} from './ajouts-v521.js'
import {forest} from './foret-v520.js'
import {exile} from './exil-v519.js'
import {home} from './retour-v518.js'
import {market} from './marche-v517.js'
import {ride} from './route-v516.js'
import {aube} from './aube-v515.js'
import {grotte} from './grotte-v514.js'
import {examen} from './examen-v513.js'
import {magasin} from './magasin-v512.js'
import {depart} from './depart-v511.js'
import {phone} from './sequences.ts'
const rest=new WeakMap()
function base(node){
 if(!rest.has(node))rest.set(node,{p:node.position.clone(),s:node.scale.clone()})
 return rest.get(node)
}
import {plant} from './weight-v52.js'
import {gesture} from './limbs-v55.js'
import {travel} from './duel-v51.js'
import {dubTour} from './dub-tour.js'
const setups=new WeakMap()
export function retakes({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,shift,pin,sole,smooth},extras){
 const clock=(record.start+u*(record.n-1))/24,t=record.restore==="preuve"?26.25+clock*1.91/49:clock
 const s=(a,b)=>smooth(t,a,b),beat=(a,b,c)=>s(a,b)*(1-s(b,c)),joint=(a,n)=>a.o.getObjectByName(n)
 const hold=(a,b,c,d)=>s(a,b)*(1-s(c,d))
 const blink=(...times)=>Math.max(0,...times.map(q=>hold(q-.082,q,q+.038,q+.195)))
 function face(a,{x=0,y=0,lid=1,iris=1,shut=0,slant=0,up=0,asym=0}){
  for(const [side,d] of [['left',-1],['right',1]]){
   const eye=joint(a,'face-eye-'+side),brow=joint(a,'face-brow-'+side)
   if(!eye)continue
   const ref=base(eye)
   eye.scale.y=(a===K?1.27:a===P?1.22:ref.s.y)*lid*(1-.955*shut)*(1+d*asym*.07)
   const pupil=eye.getObjectByName('eye-pupil')
   if(pupil){
    const r=base(pupil)
    pupil.position.copy(r.p);pupil.position.x+=x*.011;pupil.position.y+=y*.008
    pupil.scale.copy(r.s).multiplyScalar(iris)
   }
   if(brow){
    const r=base(brow)
    brow.position.copy(r.p);brow.position.y+=up*.013+d*asym*.007
    brow.rotation.z=d*slant+asym*.068
   }
  }
 }
 const reach=(a,side,target,alpha)=>gesture({a,side,target,alpha,T,pos,v,joint,save})
 function move(a,keys,time,cycle,width){
  const [x,z,y]=travel(keys,time)
  const pre=travel(keys,time-.2),post=travel(keys,time+.2)
  const speed=Math.min(1,Math.hypot(post[0]-pre[0],post[1]-pre[1])*4)
  save(a.o);a.o.rotation.set(0,y,0)
  const swing=Math.sin(2*Math.PI*time/cycle)*speed
  pin(a,x+.023*swing*Math.cos(y),z-.023*swing*Math.sin(y))
  for(const [sign,k] of [[-1,'left'],[1,'right']]){
   limb(a,'hip-'+k,-.29,sign*.08);limb(a,'knee-'+k,.58);limb(a,'foot-'+k,-.29)
   limb(a,'shoulder-'+k,.09-sign*.31*swing,sign*.14)
   limb(a,'elbow-'+k,-.24-.16*speed)
  }
  shift(a,v(0,.012-sole(a.feet),0))
  const w={active:1,cycle,walk:true,planted:true,mark:(q,side)=>{
   const [x,z,y]=travel(keys,q)
   return v(x+side*width*Math.cos(y),0,z-side*width*Math.sin(y))
  }}
  plant({a,T,v,t:time,w,keys,sole,pos,joint,shift,smooth,bend:0,lift:0,fall:0})
  save(a.h);save(a.b)
  a.b.rotation.set(.022*Math.sin(t*3+x)+.036*speed,.064*swing,.018*swing)
  a.h.rotation.set(.02*Math.sin(t*2+x),0,0)
 }

 const head=a=>pos(a.h),hand=(a,k)=>pos(joint(a,'hand-'+k)),chest=a=>pos(a.b)
 const still=(a,x,z,y)=>move(a,[[0,x,z,y],[80,x,z,y]],t,1,.115)
 const shot=(eye,at,f)=>aim(v(...eye),at,f)
 if(['livre','memoire'].includes(record.restore))return chamber({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='foret')return forest({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='exil')return exile({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot},extras)
 if(record.retour==='retour')return home({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot},extras)
 if(record.retour==='marche')return market({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='route')return ride({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='aube')return aube({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='grotte')return grotte({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='examen')return examen({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='magasin')return magasin({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 if(record.retour==='depart')return depart({...arguments[0],t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot})
 const D=role('lukso-elder')
 if(record.retour==='elder'){
  if(!setups.has(record)){
   const letter=new T.Group();world.add(letter)
   function paper(c,x,y,z,w,h,d,r=0){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}))
    m.position.set(x,y,z);m.rotation.y=r;letter.add(m)
   }
   paper(0xb89564,0,0,0,.378,.029,.227)
   paper(0xffecc4,0,.004,0,.375,.029,.224)
   for(const i of [-1,1])paper(0x926749,.09*i,.020,-.033,.228,.003,.004,-i*.63)
   const wax=new T.Mesh(new T.CylinderGeometry(.032,.035,.01,18),new T.MeshLambertMaterial({color:0xab3025}))
   wax.position.set(0,.026,.032);letter.add(wax)
   const family=world.children.filter(o=>o.userData.role&&![D.o,K.o,P.o].includes(o)&&o.getObjectByName('manga-face'))
   setups.set(record,{letter,family})
  }
  const {letter,family}=setups.get(record)
  const yes=beat(14.1,14.62,15.46)+beat(19.2,19.94,21.36),turn=hold(21.3,22.9,25.9,27.7)
  const offer=s(31,35.9),take=s(38.45,41.72),fold=s(48.4,51.25),bow=beat(65.48,67.1,69.5)
  const nod=beat(23.13,23.72,24.52)+beat(61.2,62.24,64.14)
  const check=beat(49.8,51.8,54.56),look=beat(34.15,38.72,45.68)
  // The final bow is applied after Tour's usual stabilization pass.
  const sockets=record.ref==='P57.07' ? ['left','right'].map(side=>{
   const arm=joint(K,'shoulder-'+side)
   return [arm,arm.position.clone().sub(K.b.position).applyQuaternion(K.b.quaternion.clone().invert())]
  }) : null
  const waist=K.b.position.clone().add(v(0,-.211,0).applyQuaternion(K.b.quaternion))
  move(K,[[0,.5,1.1,3.32],[3,.5,1.1,3.32],[6.84,.12,.19,3.27],[20,.12,.19,3.27],[22.87,.12,.19,4.81],[25.7,.12,.19,4.81],[28.38,.12,.19,3.28],[32,.12,.19,3.28],[34.8,.045,.04,3.19],[49,.045,.04,3.19],[51.8,.045,.04,4.61],[54.8,.045,.04,3.19],[69.73,.045,.04,3.19],[72,.045,.04,5.48],[75.95,-.31,.91,6.12]],t,.9,.103)
  move(P,[[0,-.5,1.1,2.95],[2,-.5,1.1,2.95],[4.5,-.87,1.02,2.57],[69,-.87,1.02,2.57],[72.8,-1.03,1.18,1.96],[76,-1.03,1.18,1.58]],t,1,.102)
  still(D,0,-.8,.08)
  const soften=s(15.8,19.7),doubt=beat(41.8,45.41,49.12)
  K.h.rotation.x+=-.18+.32*beat(1,2,5)+.19*turn+.64*look+.13*check+.35*bow+.24*nod+.25*s(70,73)
  K.h.rotation.y+=.46*beat(20.37,21.64,23.1)+.52*turn+.67*check+.25*beat(69.7,70.8,72.3)-.68*s(73,75.8)
  K.b.rotation.x+=.105*look+.38*bow+.06*beat(44,46.6,48)
  if(sockets){
   // Resolve the waist, collar and skull before solving the two folder grips.
   const q=K.b.quaternion,neck=joint(K,'Cou Kurta')
   K.b.position.copy(waist).add(v(0,.211,0).applyQuaternion(q))
   for(const [arm,mount] of sockets){
    save(arm)
    arm.position.copy(mount).applyQuaternion(q).add(K.b.position)
   }
   K.h.rotation.x+=.34*bow
   const collar=K.b.position.clone().add(v(0,.404,0).applyQuaternion(q))
   K.h.position.copy(collar).add(v(0,.148,0).applyQuaternion(K.h.quaternion))
   save(neck)
   const start=v(0,.334,0),end=K.b.worldToLocal(K.h.localToWorld(v(0,-.103,-.015)))
   neck.position.lerpVectors(start,end,.5)
   neck.scale.y=start.distanceTo(end)+.02
   neck.quaternion.setFromUnitVectors(v(0,1,0),end.sub(start).normalize())
   if(window.measure){
    const error=Math.max(Math.abs(K.h.position.distanceTo(collar)-.148),
      K.b.position.clone().add(v(0,-.211,0).applyQuaternion(q)).distanceTo(waist),
      ...sockets.map(([arm,mount])=>arm.position.clone().sub(K.b.position).applyQuaternion(q.clone().invert()).distanceTo(mount)))
    const report=K.stat.bow??={frames:0,maxError:0}
    report.frames++;report.maxError=Math.max(report.maxError,error)
    if(error>1e-5)throw Error('Tour: articulation P57.07')
   }
  }
  P.h.rotation.x+=.26*nod+.2*beat(36,39,45)-.104*beat(18,20,23)
  P.h.rotation.y-=.53*turn+.28*check+.38*beat(4,6,9)
  P.b.rotation.x+=.09*nod+.1*beat(69,72,76)
  D.h.rotation.x+=.13+.16*yes+.31*beat(28.1,31.25,36)+.18*beat(39,40,43)+.13*beat(56.5,58.4,59.8)
  D.h.rotation.y+=.48*beat(28,30.5,34)-.53*beat(47.7,51.1,55.8)-.25*s(71,75)
  D.b.rotation.x+=.12*beat(31,37.4,41.8)+.065*yes
  face(K,{shut:blink(2,7.7,15.3,21.42,26.8,32.2,40.5,45.12,53.35,61,72.3)+.97*hold(65.6,66,68,69),x:.74*turn+.81*check,y:.57-.98*look,lid:.88+.21*soften+.17*doubt-.25*bow,up:.8*doubt-.36*look,slant:.18-.34*doubt,asym:doubt})
  face(P,{shut:blink(4,12,23.64,31,37.44,47,51.8,62.2,71.9),x:-.64*turn,lid:.93+.16*soften-.25*nod,up:.5*nod,slant:-.16*turn})
  face(D,{shut:blink(5.4,11.24,16,24,31.7,41.8,49,59.2,68.1),lid:.7+.19*soften-.12*yes,slant:.26-.21*soften,up:.58*yes,y:-.54})
  for(const [i,o] of family.entries()){
   const h=o.getObjectByName('manga-face').parent,b=o.getObjectByName('torso')
   save(h);save(b)
   h.rotation.y+=.16*Math.sin(.67*t+i)+.24*(i%2?1:-1)*beat(20+i*.23,23+i*.23,28+i*.23)
   h.rotation.x+=.12*beat(36+i*.13,39+i*.18,44+i*.24)+.17*beat(66+i*.12,68+i*.1,71+i*.12)
   b.rotation.x+=.03*Math.sin(t*1.6+i)
  }
  reach(D,'left',chest(D).add(v(-.28,.13,.43)),hold(11.9,14,19.4,22)+hold(54,56,59,61.2))
  reach(P,'right',chest(P).add(v(-.02,.08,-.19)),hold(16,19,24.6,27.5)+hold(39,42,52,55))
  // The folder follows the donor's grip, then Kurapika's two hands.
  const forward=v(0,0,1).applyQuaternion(K.o.quaternion)
  const dest=chest(K).addScaledVector(forward,.315-.115*fold+.078*bow).add(v(0,.02+.11*fold-.08*bow,0))
  const center=v(.398,.87,-.595).lerp(v(.046,1.054,-.365),offer).lerp(dest,take)
  letter.position.copy(center);letter.rotation.set(.91*(1-offer)+.12*offer-.96*fold,-.72*(1-offer)+(K.o.rotation.y-Math.PI)*take,0,'YXZ')
  const grip=(x,z)=>letter.localToWorld(v(x,-.018,z))
  reach(D,'right',grip(.148,-.064),1-s(38.68,40.14))
  for(const [side,sign] of [['left',1],['right',-1]]){
   reach(K,side,grip(.148*sign,.072),s(35.85+sign*.4,38.32+sign*.27))
  }
  const joy=hold(21.3,22.26,23.71,25.5)
  if(joy){
   for(const [a,side,d] of [[K,'left',1],[P,'right',-1]]){
    const lift=a===K?joy:hold(21.57,22.58,23.96,25.48)
    reach(a,side,head(a).add(v(d*.29,.16+.08*lift,.055)),lift)
   }
  }
  const focus=(a,b,k)=>head(a).lerp(head(b),k)
  if(t<7)shot([1.45-.9*u,3.9-2*u,5.16-2.8*u],v(0,1,.14),43)
  else if(t<11)shot([-1.42,1.51,-1.46],focus(K,P,.28),32-4*u)
  else if(t<16)shot([.68,1.4,.48],head(D).add(v(0,-.104,0)),36-6*u)
  else if(t<21)shot([1.82-.21*u,1.31,-.27],focus(D,K,.51).add(v(0,-.16,0)),35)
  else if(t<26)shot([-1.37,1.48,-1.23],focus(P,K,.5),41-3*u)
  else if(t<30)shot([-1.21,1.39,-.32],head(K).add(v(0,-.055,0)),27)
  else if(t<36)shot([1.32-.28*s(29.65,35.5),1.46,.48],head(D).lerp(center,.62*s(30,34)),33)
  else if(t<39)shot([1.8,1.27,-.18],focus(D,K,.47).add(v(0,-.21,0)),34)
  else if(t<42)shot([.71,1.58,-.26],center,30)
  else if(t<49)shot([.86-.26*s(42,48),1.25,-.8],head(K).add(v(0,-.092,0)),34-6*s(42,48))
  else if(t<55)shot([-.69,1.36,-.98],focus(K,P,.33+.42*s(50.6,52.4)),34)
  else if(t<61)shot([.69,1.37,.37],head(D).add(v(0,-.092,0)),37-5*u)
  else if(t<65)shot([.47,1.38,-.91],head(K).lerp(center,.39-.23*u),32)
  else if(t<71)shot([1.84+.37*u,1.4,-.08],focus(D,K,.5).add(v(0,-.23,0)),37)
  else shot([1.15+u,1.58+u,2.45+1.6*u],v(-.35,1,.1+.38*u),39)
  return
 }
 const B=role('bretelles'),R=role('fourrure')
 if(!setups.has(record)){
  const set=extras(T,world)
  set.watcher.visible=false
  for(const a of set.dust)a.visible=false
  set.shutter.rotation.y=-1.52
  for(const [i,q] of set.crates.entries()){
   q.position.set([-3.17,-3.96,-3.67][i],.27,i===2?3.63:2.6)
   q.rotation.set(i===2?Math.PI:0,.14*i,0)
  }
  set.crowd.position.set(.1,0,-6.17)
  const people=set.crowd.children.map(o=>({o,h:o.getObjectByName('manga-face').parent,b:o.getObjectByName('torso'),feet:['left','right'].map(k=>o.getObjectByName('foot-'+k)),origin:pos(o.getObjectByName('torso')),yaw:o.rotation.y}))
  phone(P.o);const cell=P.o.getObjectByName("Téléphone");world.add(cell)
  setups.set(record,{...set,cell,people,voice:dubTour(set.crowd,record)})
 }
 const {people,crowd,birds,voice,watcher,cell}=setups.get(record)
 const [W,H]=people

 move(K,[[0,-.26,1.98,0],[1.6,-.32,2.38,.05],[2.5,-.32,2.38,1.2],[4.6,-.39,1.94,3.04],[60,-.39,1.94,3.04]],t,.86,.108)
 move(P,[[0,.52,2.38,.04],[1.1,.69,2.63,-.2],[3.6,.95,2.23,-2.94],[30.88,.95,2.23,-2.94],[34.97,.45,-.91,-2.86],[47.85,.45,-.91,-2.86],[48.96,.51,-.71,-.08],[50.42,.73,.65,.16],[52.21,.95,2.23,.23],[53.84,.95,2.23,3.34],[60,.95,2.23,3.34]],t,.64,.102)
 const accuse=beat(22.84,24.27,28.28),surprise=beat(6.48,7.99,10.48),shame=beat(27.5,29.89,32.1),after=s(52.125,58.5)
 K.h.rotation.y+=.57*beat(.58,1.7,3.55)-.49*accuse-.52*beat(30.58,31.86,35.9)-.65*beat(49.88,51.57,54.3)
 P.h.rotation.y-=.53*beat(.07,1.18,2.81)-.67*beat(24,25.9,29)-.51*beat(48.5,50,51.69)
 K.h.rotation.x+=.18*(1-s(3,5))+.17*hold(4,5,11,14)-.16*surprise-.1*accuse+.22*s(51,53)
 P.h.rotation.x+=.13*surprise+.28*beat(24.6,28,30.7)+.42*beat(30.68,31.46,33.92)-.37*hold(34,35.1,46.6,47.43)
 K.b.rotation.x+=.114*accuse-.064*surprise
 face(K,{shut:blink(1.7,5.1,9.3,13.4,19,23.1,29,33,40,47,51.5,55),lid:1+.16*surprise-.16*accuse,slant:.26*accuse,up:.8*surprise,iris:1-.23*surprise,x:-.64*accuse})
 face(P,{shut:blink(1,4,9,15,20,25,30,35,39.86,46,49,53),lid:1-.18*shame,slant:.21*hold(32,34,41,43),y:.72*hold(34,35,46,47)})
 reach(K,'left',chest(K).add(v(.23,.095,-.31)),.92*accuse)
 for(const [i,a] of [L,B,R].entries()){
  const x=[0,-1.98,2.28][i],z=[-1.71,-1.8,-1.22][i],y=[0,1.52,-1.49][i],side=i===1?-1:1
  const start=[9,14.4,20.5][i],sit=i?s(start,start+2.7):1,tuck=s(start+2,start+4.1),up=s(start+4.2,start+6.34)
  const yaw=y*(1-s(start+6.5,start+8.9))
  const path=[[0,x,z,yaw],[55.125+i*.4,x,z,yaw],[58.125+i*.5,x+side*(i?.7:1.04),z-.1,-.27*side],[60,x+side*(i?.7:1.04),z-.1,-.27*side]]
  move(a,path,t,1.2,.15)
  if(up<1){
   const tilt=-1.43*(1-sit)+.39*beat(start+2.3,start+4.51,start+6.34)
   a.o.rotation.set(tilt,yaw,0,'YXZ')
   for(const [k,d] of [['left',-1],['right',1]]){
    const fold=s(start+2.1+d*.23,start+4.1+d*.1)
    const hip=(-1.5-.44*sit-.62*fold)*(1-up)-.29*up,knee=(.27+.44*sit+1.53*fold)*(1-up)+.58*up
    limb(a,'hip-'+k,hip-tilt,d*(.08+.18*(1-up)))
    joint(a,'hip-'+k).rotation.y=(i?0:.83)*(1-tuck)
    limb(a,'knee-'+k,knee);limb(a,'foot-'+k,-(hip+knee)*tuck-.29*(1-tuck))
    limb(a,'shoulder-'+k,.09+.48*beat(start,start+2.5,start+4)-.68*beat(start+3.5,start+4.8,start+6.3),d*.2)
   }
   pin(a,x,z)
   const target=.26+.20*sit-.11*tuck
   shift(a,v(0,Math.max(.012-sole(a.feet),(target-pos(a.b).y)*(1-up)+(.012-sole(a.feet))*up),0))
  }
  const bow=beat(52.725+i*.28,54.025+i*.28,55.575+i*.28)
  a.h.rotation.x+=.42*bow+.26*beat(start,start+2.8,start+6.6)+.14*beat(start+6,start+7.7,start+10)
  a.b.rotation.x+=.28*bow+.12*beat(start+6,start+7,start+12)
  if(i){
   a.h.rotation.y-=side*.42*hold(start+7,start+8,45,50)
   reach(a,i===1?'right':'left',chest(a).add(v(0,-.02,.18)),hold(start+6.3,start+8,45,53))
  }
  face(a,{shut:blink(start+2,18+i,24+i,31+i,38+i,49+i,54+i*.28),lid:.71+.24*up-.26*bow,slant:-.18*(1-up),up:.7*surprise})
 }
 const pleading=hold(1.7,3.5,7.22,9.4)
 reach(L,'left',head(L).add(v(-.28,.03,.35)),pleading)
 L.h.rotation.x+=-.22*pleading+.23*shame+.21*beat(20.3,21.1,22.26)+.27*beat(38,39.7,42)+.14*beat(43,44.3,46)
 L.h.rotation.y+=-.36*shame+.33*beat(32,35.38,39.8)
 reach(L,'left',chest(L).add(v(-.13,.14,.21)),shame)
 for(const [i,a] of people.entries()){
  const {x,z}=a.origin
  still(a,x,z,a.yaw)
  const react=beat(6+i*.3,8+i*.38,13+i*.5)+beat(31+i*.25,34+i*.29,41+i*.24)
  a.h.rotation.y+=(i%2?1:-1)*.34*react
  a.h.rotation.x+=.073+.07*Math.sin(1.1*t+i)+.1*react
  a.b.rotation.x+=.07*react
  face(a,{shut:blink(3+i,15+i,31+i,43+i,52+i*.4),lid:.95+.11*react})
  if(i>1)reach(a,'right',chest(a).add(v(.05,.01,.19)),.76*react)
 }
 reach(H,'left',pos(joint(W,'shoulder-right')).add(v(.025,.025,.02)),.97)
 reach(W,'right',chest(W).add(v(.03,.13,.23)),.96)
 voice(u)
 for(const [i,b] of birds.entries()){
  b.getObjectByName('Cou').rotation.x=.06*Math.sin(t*2+i)
  b.getObjectByName('Tête').rotation.y=.16*Math.sin(t+i)
 }
 const extend=hold(32,35.26,47.43,48.15),listen=hold(39.68,41.55,45.21,47.08)
 const exchange=v(.245,1.159,-1.295)
 const pocket=chest(P).add(v(.125,.03,.179).applyQuaternion(P.o.quaternion))
 cell.visible=t>=31.5&&t<48.18
 cell.position.copy(pocket).lerp(exchange,extend).lerp(joint(L,'manga-face').parent.localToWorld(v(.213,-.065,.058)),listen)
 cell.rotation.set(-.12-.46*listen,-2.7+.9*listen,.05*(1-listen))
 reach(P,'right',cell.position.clone().add(v(-.014,-.068,.048)),hold(30.7,31.5,39.78,40.5)+hold(46.43,47.07,48.22,48.91))
 reach(L,'right',cell.position.clone().add(v(.04,-.026,-.036)),hold(38.1,39.64,47.1,47.6))
 const close=(a,x,y,z,f)=>{const at=head(a).add(v(0,-.087,0));aim(at.clone().add(v(x,y,z)),at,f)}
 if(record.restore==='preuve'){
  const q=clock,n=+record.ref.slice(-2),r=(a,b)=>smooth(q,a,b),arc=(a,b,c)=>r(a,b)*(1-r(b,c))
  const step=r(6,9)-r(42,47)
  move(P,[[0,.95,2.23,-2.94],[6,.95,2.23,-2.94],[9,.64,1.46,-2.94],[42,.64,1.46,-2.94],[47,.95,2.23,-2.94]],q,.85,.105)
  K.h.rotation.y-=.91*(r(5,6.2)-r(31,33))
  K.h.rotation.x+=.22*arc(27,30,33)-.13*arc(44,46,48)
  P.h.rotation.z+=.092*arc(13,15,19)-.056*arc(23,26,29)
  P.b.rotation.x-=.071*(r(18,23)-r(33,36))
  P.h.rotation.x+=-.25*step+.14*arc(15,17,19)+.13*arc(25,27,30)
  P.h.rotation.y+=.17*arc(19,22,25)-.21*arc(43,45,48)
  reach(P,'right',chest(P).add(v(-.14,-.27,-.25)),arc(25,28,31))
  reach(L,'right',chest(L).add(v(.34,.09,.43)),arc(0,2,5)+arc(39,41,44))
  L.h.rotation.y+=.67*arc(10,12,14)-.61*arc(30,33,36)+.18*step
  L.h.rotation.x+=.37*arc(30,35,39)+.22*arc(42,45,48)
  B.h.rotation.y+=.51*arc(25,31,37);R.h.rotation.y-=.49*arc(27,32,36)
  for(const [j,a] of [K,P,L,B,R].entries()){
   const z=(q+j*.71)%4.8
   face(a,{shut:smooth(z,1,1.09)*(1-smooth(z,1.14,1.32)),lid:1-(j===1?.17:.09)*step,slant:j===1?.21*step:.12,up:.61*arc(29,31,34),asym:j===1?.59*arc(14,16,19):.11*Math.sin(q+j),x:j===1?-.36*arc(13,15,18):j===2?.8*arc(30,32,35):0,y:j===1?-.41*arc(14,17,20):0})
   a.h.rotation.x+=.023*Math.sin(2*q+j)
  }
  for(const [j,b] of birds.entries())b.getObjectByName('Cou').rotation.y=.19*Math.sin(q+j)
  for(const [j,a] of people.entries())a.h.rotation.y+=.18*Math.sin(.84*q+j)
  if([0,3,8,9].includes(n))close(L,.63,-.04,1.42-.24*u,33)
  else if(n===1||n===7)shot([3.74,1.78,.41-u*.52],head(P).lerp(head(L),.48).add(v(0,-.29,0)),49)
  else if(n===5)shot([1.37,1.46,-.91],head(P).lerp(head(K),.31),37)
  else if(n===10)close(K,.49,.035,-1.21,32)
  else close(P,.54,.055,-1.13+.09*u,31)
  return
 }
 if(t<5.79)shot([1.51+.38*s(0,5.79),3.48-1.10*s(0,5.79),6.59-.76*s(0,5.79)],v(.05,.81,1.70-2.85*s(.18,5.24)),41)
 else if(t<9.46)close(L,.59,.37,1.67-.35*u,36)
 else if(t<13.7)close(K,.49,.038,-1.28+.18*u,31)
 else if(t<17.3)shot([4.87,2.49,2.13],v(.14,.92,.16),47)
 else if(t<20.58)close(K,.56,.05,-1.24,29)
 else if(t<23.08)close(L,.48,-.1,1.45,34)
 else if(t<26.24)shot([.41,1.4,.15],head(K).lerp(head(P),.34*s(23.4,25.5)),35)
 else if(t<28.16)close(P,-.57,.05,-1.23,32)
 else if(t<30.76)close(L,.56,.01,1.25,32)
 else if(t<35.99)shot([3.44-.49*u,1.57,.51-1.04*u],head(P).lerp(head(L),.29).add(v(0,-.39,0)),46)
 else if(t<39.54)shot([1.11,1.43,-1.94],head(P).add(v(0,-.082,0)),36)
 else if(t<41.78)shot([1.42,1.49,-1.12],cell.position.clone().lerp(head(L),.21),33)
 else if(t<46.7)close(L,1.04,.04,1.1-.16*u,33)
 else if(t<48.18)shot([1.63,1.46,-1.3],exchange,37)
 else if(t<52.125)shot([3.7,2.23,-.76],v(.33,.9,-.85+2.74*u),43)
 else shot([1.65,2.78,6.12-.56*u],v(.06,.91,-1.16),42)
}
