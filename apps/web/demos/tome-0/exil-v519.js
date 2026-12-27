import {footPath,plantBird} from './appuis-v523.js'
import {travel} from './duel-v51.js'
import {dubTour} from './dub-tour.js'
import {humanHandRig} from '$lib/tour/humanHandRig.ts'
const cache=new WeakMap(),{sin,cos,PI}=Math,tau=2*PI
const ramp=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
// The saddle clears the children first. Both loaded birds turn inside the road.
const paths=[
 [[0,3.39,4.23,-2.47],[79,3.39,4.23,-2.47],[83,2.39,1.42,-2.69],[86,1.96,.68,-2.11],[91,1.96,.68,-2.11],[94,1.11,.45,-1.47],[97,-.66,1.18,-.78],[100,-1.22,2.93,0],[105,-1.03,6.35,0],[109,-1.03,10.43,0]],
 [[0,5.44,4.88,-2.71],[81,5.44,4.88,-2.71],[86,4.46,2.01,-2.43],[90,4.46,2.01,-2.43],[94,3.87,1.51,-1.87],[97,2.48,1.76,-.85],[100,1.47,3.79,-.12],[105,1.14,8.48,0],[109,1.14,12.6,0]],
 [[0,2.48,6.42,-2.96],[81,2.48,6.42,-2.96],[86,1.98,4.63,-2.62],[92,1.98,4.63,-2.62],[95,1.88,4.05,-1.34],[97,1.78,4.1,-.18],[99,.84,4.98,-.91],[102,-.53,7.39,-.11],[105,-.82,10.62,0],[109,-.82,14.61,0]]]
const lanes=[0,1,2].map(j=>footPath(t=>travel(paths[j],t),110))
function bird(T,o,t,j,v){
 const path=paths[j],node=k=>o.getObjectByName(k)
 const [x,z,yaw]=travel(path,t),cycle=1.26
 const speed=q=>{const a=travel(path,q-.13),b=travel(path,q+.13);return Math.hypot(a[0]-b[0],a[1]-b[1])/.26}
 const road=q=>-q/cycle-j*.32
 const stride=1,f=-road(t),run=0
 o.position.set(x,0,z);o.rotation.y=yaw
 const gait=ramp(speed(t),0,.9),body=node('Bassin'),neck=node('Cou')
 body.position.y=1.186+.009*sin(t*3+j)+gait*(.022+.018*run)*cos(2*tau*(f-.06))
 neck.rotation.x=.055+.052*gait*sin(tau*f)+.14*run+.085*sin(t*1.72+j)* (1-gait)
 neck.rotation.y=.095*sin(t*.81+j*2.6)+.22*(1-gait)*cos(t*.83+j)
 node('Tête').rotation.x=-.64*neck.rotation.x+.043*cos(3*t+j)
 if(j!==2)node('Paquetage').rotation.z=.04*sin(tau*f-.37)*gait
 plantBird(T,o,lanes[j],t,j,run,gait)
 return {body,neck,f,run,gait,yaw}
}
export function exile({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,shift,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot},extras){
 const n=Number(record.ref.slice(-2)),B=role('bretelles'),R=role('fourrure')
 if(!cache.has(record)){
  const e=extras(T,world)
  e.crowd.position.set(.1,0,-6.17);e.shutter.rotation.y=-1.52;e.watcher.visible=false
  e.dust.forEach(o=>o.visible=false)
  e.crates.forEach((q,i)=>{q.position.set([-3.17,-3.96,-3.67][i],.27,i===2?3.63:2.6);q.rotation.set(i===2?PI:0,.14*i,0)})
  e.people=e.crowd.children.map(o=>({o,h:o.getObjectByName('manga-face').parent,b:o.getObjectByName('torso'),feet:['left','right'].map(k=>o.getObjectByName('foot-'+k)),origin:pos(o.getObjectByName('torso')),yaw:o.rotation.y}))
  e.voice=dubTour(e.crowd,record)
  const collar=new T.Mesh(new T.SphereGeometry(1,28,16),new T.MeshLambertMaterial({color:0x9e593b}))
  collar.scale.set(.18,.084,.162);collar.position.set(0,.301,.02);e.people[0].b.add(collar)
  const fruit=joint(e.people[5],'Fruit')
  e.apple=fruit.clone();world.add(e.apple);fruit.visible=false
  e.staff=new T.Mesh(new T.CylinderGeometry(.026,.039,1.51,10),new T.MeshStandardMaterial({color:0x705038}));world.add(e.staff)
  e.iris=[];K.h.traverse(m=>{if(m.isMesh&&['Iris','eye-pupil','clash-iris-fibres'].includes(m.name)){m.material=m.material.clone();e.iris.push(m)}})
  const all=[K,P,L,B,R]
  e.rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,e)
 }
 const e=cache.get(record),{people,rig,apple,staff}=e,[W,H,V,F,M,A,D,C]=people
 const recoil=beat(39.8,40.44,42.4),stun=beat(56.7,57.16,60),hurt=hold(69,75,82,88),nod=beat(90,91.7,93)
 const check=hold(49,50.7,51.58,53.42),turn=hold(96.1,97.91,99.55,101.26)
 move(K,[[0,-.39,1.94,3.04],[38,-.39,1.94,3.04],[39.96,-.39,1.48,3.05],[49,-.39,1.48,3.05],[50.8,-.4,1.52,1.88],[53.5,-.4,1.52,3.14],[61,-.4,1.52,3.14],[62.35,-.4,1.91,3.18],[81,-.4,1.91,3.18],[86,-.4,1.91,2.44],[91,-.4,1.91,2.44],[93.7,-.41,2.48,.04],[96,-.46,4.17,0],[98.1,-.46,5.63,-1.03],[100.8,-.49,8.15,0],[105,-.5,12.67,0],[108,-.5,15,0]],t,.86,.109)
 move(P,[[-1.705,.73,.65,.16],[.085,.95,2.23,.23],[1.715,.95,2.23,3.34],[9,.95,2.23,3.34],[11,.95,2.23,4.09],[14,.95,2.23,3.34],[62,.95,2.23,3.34],[64,.82,2.02,3.59],[80,.82,2.02,3.59],[82,.49,1.56,4.11],[84,.25,1.69,5.11],[91,.25,1.69,5.11],[93.5,.4,2.69,6.31],[96,.45,4.38,6.31],[99,.53,6.98,6.3],[105,.53,12.98,6.29],[108,.53,16,6.29]],t,.79,.103)
 K.h.rotation.x+=.22*(1-s(16.65,18.75))-.094*stun+.38*hurt+.08*nod+.14*s(94,103)
 K.h.rotation.y+=-.71*check+.32*beat(62,63,64.9)-.36*beat(65,66.1,68)+.44*beat(68,69,71.4)-.55*hold(82,84,91,93)-.94*turn
 K.b.rotation.y-=.35*check+.32*turn;K.b.rotation.x+=.104*hurt-.076*stun+.046*beat(6,7,8)
 P.h.rotation.y+=.49*beat(8,10.6,13.7)+.77*beat(48,50,53)+.53*beat(68,71,79)-.17*beat(84,85,87)
 P.h.rotation.x+=.16*beat(83,85,87)+.09*beat(88.3,89.51,90.25)
 face(K,{shut:Math.max(blink(4,8.7,16.9,27.7,35,48,53,60,65.6,71.5,81,85,92,98),hold(75,75.2,75.7,76.1)),lid:1+.16*stun-.26*hurt+.082*beat(17,19,21),slant:.08-.34*hurt-.2*s(57,62),up:.64*stun+.37*check,x:.76*beat(62,62.45,64)-.81*beat(65,65.6,68)+.6*beat(68,68.6,70),y:-.82*hurt,iris:1-.23*stun,asym:.5*hurt})
 face(P,{shut:blink(4.5,9,13,22,32,39,48.27,54,60,72,81.4,86.9,90.5,96,103),lid:1+.17*beat(9,11,13),slant:-.22*hold(10,12,80,87),up:.44*beat(10,12,15),y:-.7*beat(83,85,87)})
 for(const m of e.iris)m.material.color.setHex(0xcf0d28).lerp(new T.Color(0x5c3626),s(83,94))
 for(const [i,a] of [L,B,R].entries()){
  const x=[0,-1.98,2.28][i],z=[-1.71,-1.8,-1.22][i],side=i===1?-1:1
  const path=[[0,x,z,0],[3+i*.4,x,z,0],[6+i*.5,x+side*(i?.7:1.04),z-.1,-.27*side],[105,x+side*(i?.7:1.04),z-.1,-.27*side]]
  move(a,path,t,1.2,.15)
  const bow=beat(.6+i*.28,1.9+i*.28,3.45+i*.28),ache=hold(3+i,5+i,31+i,38+i)
  a.h.rotation.x+=.42*bow+.14*ache+.23*beat(55,59,66)
  a.b.rotation.x+=.28*bow+.105*ache-.087*recoil
  a.h.rotation.y+=side*.96*beat(22+i,26+i,31+i)-.54*beat(33,34.8,36.4)+side*.65*beat(46,49,54)
  face(a,{shut:blink(1.6+i,8+i,20+i,34+i,39+i,61+i,78+i,92+i),lid:.92+.17*recoil,slant:-.17*ache})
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
 reach(B,'right',body(B,-.02,.04,.218),hold(2,4,36,39))
 reach(R,'left',body(R,.05,.09,.21),hold(4,6,13,17))
 reach(L,'left',body(L,-.07,.15,.22),beat(56,60,66))
 const clasp=hold(83.76,85.8,91.4,92.9)
 const grip=pos(joint(K,'shoulder-left')).lerp(pos(joint(P,'shoulder-right')),.5).add(v(0,-.257,-.025))
 reach(P,'right',grip,clasp)
 reach(K,'left',grip.clone().add(v(.019,-.009,.012)),hold(85.1,86.51,91.4,92.9))
 humanHandRig(joint(K,'hand-right'))?.pose('fist',.63*(1-s(5,7.63))+.36*hurt)
 humanHandRig(joint(P,'hand-right'))?.pose('fist',.43*hold(86,86.8,91.3,92.8))
 humanHandRig(joint(K,'hand-left'))?.pose('fist',.31*hold(86.7,87.6,91.4,92.8))
 for(const [i,a] of people.entries()){
  const {x,z}=a.origin,delay=[0,.51,1.4,1.02,2.17,1.88,.8,.42][i]
  const at=[20.85,23.33,30.2,26.8,35,31.12,27.3,28.2][i]
  const retreat=beat(at,at+.55,at+2.6),f=hold(at,at+.54,93,103)
  const step=i===7?.34:i===6?.16:(x>0?1:-1)*.12,away=i===7?1.16:i===6?.15:.37
  const push=[.48,.51,.22,.35,1.12,.15,0,0][i],start=58+delay*2
  move(a,[[0,x,z,a.yaw],[at,x,z,a.yaw],[at+1.29,x+step,z-away,a.yaw],[39.94+delay*.35,x+step,z-away,a.yaw],[41.18+delay*.35,x+step,z-away-.29,a.yaw],[start,x+step,z-away-.29,a.yaw],[start+2.7,x+step,z-away-.29+push,a.yaw],[92,x+step,z-away-.29+push,a.yaw],[96,x+step,z-away-.29+push*1.72,a.yaw],[105,x+step,z-away-.29+push*1.72,a.yaw]],t,1.01,i===7?.077:.117)
  a.h.rotation.x+=.05-.22*retreat-.19*recoil+.042*f*sin(t*3+i)
  a.b.rotation.x+=.07*beat(8+i,12+i,18+i)-.16*retreat-.14*recoil
  a.h.rotation.y+=.4*beat(at+1,at+2.5,at+4)*(i%2?1:-1)
  face(a,{shut:blink(3+i,12+i,at-.87,at+3.1,45+i,59+i,74+i,91+i),lid:(i===0?1.49:1)*(.94+.18*f+.16*retreat),up:.64*f,iris:1-.24*f,slant:-.26*f+.55*hold(44,55,72,92)*(i===0||i===4),asym:.46*f})
  if(i===2||i===3)reach(a,'right',head(a).add(v(.09,-.125,.17)),.86*hold(at,at+1.01,43,47))
 }
 const hide=hold(27,28.5,93,96)+s(98.44,99.56)
 const peek=hold(95,97.3,98.27,99.7)
 C.h.rotation.z+=.21*peek;C.h.rotation.y+=.31*peek
 D.b.rotation.y+=.23*beat(27.5,28.72,31.25)
 H.h.rotation.y+=.61*beat(71,73,75.2);H.h.rotation.x+=.23*beat(71,72.7,74.9)
 M.h.rotation.y-=.53*beat(49,50.12,52.4);M.b.rotation.y-=.26*beat(49,50.12,52.4)
 M.b.rotation.x+=.14*beat(49,50.32,52.23)
 B.h.rotation.y+=.93*beat(34.15,35.18,36.98);B.h.rotation.x+=.22*beat(35.08,36.28,37.14)
 reach(B,'left',chest(B).add(v(.12,.22,.21)),beat(34,35.48,37.23))
 C.h.rotation.y-=.73*hide;C.h.rotation.x-=.33*hide;D.h.rotation.x+=.44*beat(27,28.7,32)
 reach(D,'right',pos(joint(C,'shoulder-left')),hold(26.9,27.69,94,97))
 reach(C,'left',chest(D).add(v(.12,0,-.209)),hide)
 F.h.rotation.y+=.84*s(69.23,70.49);F.h.rotation.x+=.32*s(69.31,70.84)
 reach(H,'left',pos(joint(W,'shoulder-right')).add(v(.022,.02,.02)),.97)
 H.h.rotation.x+=.27*beat(21,22.58,24.49);H.h.rotation.y-=.54*beat(21.3,22.7,25)
 reach(W,'right',chest(W).add(v(.052,.15,.21)),.97)
 const point=hold(44,46.21,59,62.36),help=hold(13,15.51,20.57,21.32)
 limb(W,'shoulder-left',-.13-1.34*point-.96*help-.21*beat(21,21.3,22),-.19-.21*point)
 limb(W,'elbow-left',-.32+.2*point-.38*help)
 W.h.rotation.x+=.14*beat(44,45,46.7)-.14*beat(55,56.2,58.8)
 const raise=hold(49,50.8,84,98)
 reach(M,'right',body(M,.28,.036,.3),raise)
 staff.position.copy(hand(M,'right')).add(v(0,-.09,.015));staff.rotation.z=.36-.65*raise;staff.rotation.x=.18*raise
 const f=joint(A,'Fruit'),q=Math.max(0,t-31.34)
 apple.position.copy(pos(f))
 if(!q)e.release=apple.position.clone()
 if(q>0){
  const start=e.release??v(2.17,.73,-6.23),fall=Math.sqrt(Math.max(.01,2*(start.y-.058)/9.81))
  const roll=s(31.34,34.68)
  apple.position.copy(start).lerp(v(1.66,.058,-5.27),roll)
  apple.position.y=Math.max(.058,start.y-4.905*q*q)+.126*beat(31.34+fall,31.49+fall,31.64+fall)+.04*beat(31.64+fall,31.74+fall,31.84+fall)
  apple.rotation.x=apple.position.z*16
 }
 e.voice(u);e.birds.forEach((o,j)=>bird(T,o,t,j,v))
 const at=(p,x,y,z,fov=39)=>aim(p.clone().add(v(x,y,z)),p,fov)
 const close=(a,x,z,fov=34)=>at(head(a).add(v(0,-.071,0)),x,.041,z,fov)
 const pair=head(K).lerp(head(P),.5).add(v(0,-.28,0))
 const group=(a,b)=>head(a).lerp(head(b),.47).add(v(0,-.12,0))
 switch(n){
 case 0:shot([-4.63,5.2-.84*u,7.28-.56*u],v(1.31,1,1.14),55);break
 case 1:at(hand(K,'right'),.33,.12,-.64,31);break
 case 2:close(P,-.84,-1.47+.28*u);break
 case 3:at(group(W,H),-.35,.08,2.05-.19*u);break
 case 4:close(K,.28,-1.43+.32*u);break
 case 5:at(head(W).add(v(0,.012,0)),-.154,.032,.87-.23*u,29);break
 case 6:at(pos(joint(K,'face-eye-left')).lerp(pos(joint(K,'face-eye-right')),.5),.03,.024,-.71+.12*u,24);break
 case 7:at(group(W,H),-.19,.18,2.28);break
 case 8:at(group(C,D),.82,.15,2.35-.35*u,37);break
 case 9:shot([2.35,.86,-4.18],v(2.14-.44*u,.66-.57*s(31.28,32.45),-6.28+.92*u),41);break
 case 10:at(head(B).add(v(.02,-.18,0)),1.08-.23*u,.03,1.43,36);break
 case 11:close(K,.12,-1.49+.42*u,34);break
 case 12:shot([.28,1.88,-3.38],v(0,1.16,-6.17),58);break
 case 13:at(head(W).add(v(0,-.16,0)),.21,.06,1.83-.32*u,38);break
 case 14:at(chest(M).add(v(.12,.18,0)),-.62+.42*u,.28,2.51,40);break
 case 15:at(pair,-.14,.42,-2.61,42);break
 case 16:close(W,.11,1.32-.47*u,33);break
 case 17:close(K,.13,-1.06,32);break
 case 18:shot([1.47,2.36,5.63],v(.12,1,-1.34),43);break
 case 19:close(K,.24,-1.37,36);break
 case 20:close(F,-.25,1.52,36);break
 case 21:close(H,.36,1.51-.22*u,37);break
 case 22:close(K,.19,-1.24+.32*u,34);break
 case 23:at(pair,1.46,.44,-2.66,42);break
 case 24:at(pair,-.26,.22,-1.9,39);break
 case 25:at(grip,-.14,.186,.84,36);break
 case 26:close(P,-.58,1.01,32);break
 case 27:at(pair,-1.34,.32,-2.76,41);break
 case 28:at(pair.add(v(.83,0,-.7)),.34,4.64,6.48,53);break
 case 29:at(head(C).add(v(-.04,.1,0)),.81,.08,1.48,37);break
 case 30:at(pair.add(v(0,.15,-2.6)),-3.31-2.22*u,5.64+.31*u,5.23,55);break
 }
}
