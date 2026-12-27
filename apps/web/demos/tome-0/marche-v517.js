import {parkedAtNancha} from './route-v516.js'
import {stalls} from './convoi-v522.js'
import {SetBuilder,windowFrame} from './scenery.ts'
import {tent,block,car,beast} from './district.ts'
import {mount} from './mounts.ts'
import {traveller} from './returnCast.ts'
import {castGroup} from './crowd.ts'
import {nanchaRetake} from './sequences.ts'
import {travel} from './duel-v51.js'
const {sin,cos,PI}=Math,cache=(globalThis.__nancha517??=new WeakMap())
const kPath=[[-2,-.77,-1.7,0],[0,-.71,0,0],[2,-.69,1.49,-1.23],[7,-.69,1.49,-1.23],[9,-.44,2.1,0],[14,-.38,7.4,.08],[18,-.21,10,0],[26,-.21,10,.23],[30,.37,12.9,.36],[35,1.38,17.1,.71],[39,1.74,18.3,1.12],[43,1.74,18.3,.12],[49,.43,23.1,-.28],[54,.32,27.7,.06],[58,.16,30.77,.16],[59,.12,31.11,-.36],[64,.12,31.11,-.78],[67,.12,31.11,.02],[72,.37,35.6,.38],[77,2.18,38.38,1.42],[88,2.18,38.38,1.42],[90,2.18,38.38,.08],[95,1.12,42.84,.13],[98,1.84,44.7,1.35],[101,1.84,44.7,-.86],[105,1.84,44.7,-1.16],[107,1.56,45.46,-.32],[113,.11,50.48,0],[118,.11,51.57,0],[127,.11,51.57,0],[132,.6,55.55,.18],[135,.53,58.31,-.27],[137.4,.84,59.58,-.16],[139,.84,59.58,-.43],[142,.79,59.58,-.77],[144,.77,59.85,0],[146,.94,61.25,0],[149.6,.94,63.94,-1.04],[150,.94,63.94,-1.04]]
const pPath=[[-2,-1.9,-1.83,0],[0,-1.84,-.13,0],[2.5,-1.55,1.48,1.28],[7,-1.55,1.48,1.28],[9,-1.57,2.18,0],[14,-1.52,6.69,.09],[19,-1.41,10.64,.06],[26,-1.41,10.64,.1],[32,-1,15.28,-.38],[38,-1.48,18.75,-1.08],[42,-1.48,18.75,.6],[49,-.79,23.11,0],[55,-.75,28.16,.07],[59,-.57,31.05,.44],[67,-.57,31.05,.03],[72,-.63,35.22,.14],[78,1.56,39.56,1.91],[89,1.56,39.56,1.91],[91,1.56,39.56,-.1],[97,.39,43.89,.32],[101,.92,44.65,1.41],[105,.92,44.65,1.41],[107,.52,45.64,-.33],[113,-.92,50.21,0],[117,-1,51.57,0],[120,-1,51.29,0],[128,-1,51.29,0],[134,-.78,56.15,0],[138,-.78,57.31,.61],[140,-.43,58.61,.08],[144,-.18,61.47,0],[148,-.18,63.98,1.58],[150,-.18,63.98,1.58]]
const wood=0x794731,cream=0xffe6b6,blue=0x244454,gold=0xd6a356
function store(T,w,e,r){
 const b=new SetBuilder()
 for(const d of [-1,1]){
  b.block(0xcbb08f,d*6.05,8.48,64,9.5,9.1,10)
  b.block(blue,d*6.1,1.83,58.91,9.4,3.54,.18)
  for(let i=1;i<=4;i++){
   const x=d*(i*2.39-.2)
   windowFrame(b,x,1.79,58.76,1.99,3.15,true)
   for(let y of [6.24,10.71]){
    windowFrame(b,x,y,58.83,1.89,2.86)
    for(let k=-1;k<=1;k++)b.block(gold,x+k*.47,y,58.64,.037,2.85,.055)
    b.block(gold,x,y,58.62,1.91,.042,.044)
   }
   b.block(cream,x,8.48,58.86,1.08,.97,.16)
   b.block(cream,d*(i*2.39+1),6.6,58.73,.27,13.2,.49)
  }
  b.block(cream,d*1.35,6.54,58.78,.26,13.18,.54)
  b.block(0xa32d22,d*8.15,8.8,58.22,1,7.32,.19)
  for(let k=0;k<6;k++)b.block(cream,d*8.15,6.1+k*1.06,58.08,.43,.43,.1,[0,0,.785])
 }
 b.block(0xdac09b,0,8.09,64,2.8,9.9,10)
 for(let y of [6.24,10.71])windowFrame(b,0,y,58.83,2.06,2.86)
 for(let y of [3.58,12.98])b.block(cream,0,y,58.62,22.17,.43,1.11)
 b.block(blue,0,3.46,57.83,7,.21,2.93)
 b.block(gold,0,3.4,56.36,7,.079,.12)
 b.block(blue,0,4.35,58.1,6.8,1.32,.25)
 const c=document.createElement('canvas');c.width=1024;c.height=192
 const ctx=c.getContext('2d');ctx.fillStyle='#213944';ctx.fillRect(0,0,1024,192);ctx.strokeStyle='#e7b963';ctx.lineWidth=7;ctx.strokeRect(8,8,1008,176)
 ctx.font='bold 92px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffeab9';ctx.fillText('N A N C H A',512,109);ctx.font='36px Georgia';ctx.fillText('D E P A R T M E N T   S T O R E',512,160)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(6.75,1.29),new T.MeshBasicMaterial({map}));sign.position.set(0,4.35,57.96);sign.rotation.y=PI;w.add(sign)
 if(e.late){
  const inner=new T.Group();nanchaRetake(inner,true);inner.getObjectByName("Bocal de pièces").visible=false
  for(const o of [...inner.children])if(o.userData.role){
   const f=inside.find(([key])=>o.userData.role===key)
   if(!f||r.retour==='retour'&&['bretelles','fourrure','meneur'].includes(f[0])){o.removeFromParent();continue}
   o.position.set(f[1],o.position.y,f[2]);o.rotation.y=f[3];delete o.userData.role
  }
  inner.position.z=65.5;inner.rotation.y=PI;w.add(inner)
 }else b.block(0x524739,0,1.9,65,6,3.8,.1)
 b.block(0x544d42,0,3.4,59,2.71,.56,.14)
 for(const d of [-1,1]){
  const pivot=new T.Group();pivot.position.set(d*1.24,0,58.93);w.add(pivot);e.doors.push(pivot)
  const frame=new SetBuilder()
  for(let x of [0,1.2])frame.block(blue,-d*x,1.53,0,.064,3.06,.07)
  for(let y of [.08,1.04,3])frame.block(gold,-d*.6,y,0,1.22,.094,.069)
  frame.post(gold,-d*1.08,1.19,-.11,.04,.45)
  frame.mount(pivot,'Poignée')
  const glass=new T.Mesh(new T.BoxGeometry(1.15,2.92,.025),new T.MeshStandardMaterial({color:0x79c4d2,transparent:true,opacity:.26,depthWrite:false}))
  glass.position.set(-d*.6,1.5,0);pivot.add(glass)
 }
 b.mount(w,'Façade et seuil')
}
export function buildMarket(T,w,scene,sun,r){
 const t=r.backdrop??r.start/24,z=travel(kPath,t)[1],e={late:t>=125,doors:[],extras:[],birds:[],boxes:[],indoor:t>=144}
 cache.set(r,e)
 if(e.indoor){
  nanchaRetake(w);w.getObjectByName('Bocal de pièces').visible=false;return
 }
 scene.background=new T.Color(0xcbe1df);scene.fog=new T.Fog(0xdacfb6,15,51);sun.intensity=1.44;sun.color.setHex(0xffedce)
 const b=new SetBuilder()
 b.block(0xc5a477,0,-.165,14,100,.32,90)
 for(let i=0;i<960;i++)b.stone(i%2?0xb19069:0xd9bb90,b.rand()*22-11,-.003,b.rand()*62-4,.04+b.rand()*.14,.009,.038)
 for(let i=0;i<24;i++)b.stone(i%2?0x879a85:0x859796,38*cos(i*2.4),0,29+(e.late&&sin(i*2.4)>.57?81:sin(i*2.4)<-.65?76:54)*sin(i*2.4),13,10+b.rand()*15,14,1)
 function extra(i,x,Z,yaw,keys,kind='wait',group=2){
  if(Math.abs(Z-z)>25&&!keys)return
  const name='nancha-'+e.extras.length
  castGroup(w,group,[[i,x,Z,yaw]])
  const o=w.children.at(-1);o.userData.role=name
  e.extras.push({name,x,Z,yaw,keys,kind,i})
 }
 if(t<32){
  for(const d of [-1,1]){
   const o=mount(w,true,...stalls[d>0?1:0]);e.birds.push(o)
   for(let j=0;j<7;j++)b.post(wood,d*3.4,.74,-19+j*2,.082,1.49)
   for(let y of [.48,1.14])b.block(wood,d*3.4,y,-13,.08,.12,12)
   b.post(wood,d*4.68,2.14,-4,.11,4.28)
   b.block(0x884735,0,4.49,-4+d*1.03,10,.12,2.44,[d*.34,0,0])
  }
  e.birds.push(mount(w,false,...stalls[2]))
  extra(3,2.52,-10.67,-1.7,null,'wait',1)
  e.truck=new T.Group();w.add(e.truck);car(e.truck,0,0,PI/2,0xa84c28,true)
 }
 for(const d of [-1,1]){
  if(z<28)block(w,d*3.04,5,-d*PI/2,d+2)
  for(let i=0;i<5;i++)if(Math.abs(z-16-i*9)<29)block(w,d*12,16+i*9,-d*PI/2,(i+(d>0?1:0))%5)
  for(const [i,Z] of [18,24,38.5,49].entries()){
   if(Math.abs(Z-z)>28)continue
   const x=d*5.26
   tent(w,x,Z,-d*PI/2,i+(d>0?1:0))
   extra(i===2&&d>0?1:[0,3,4,1][i],d*4.64,Z,-d*PI/2,null,i===2&&d>0?'guide':'sell')
   extra(i%2?11:6,d*2.94,Z-1.08,d*PI/2)
   extra([10,7,9,5][i],d*2.89,Z+1.05,d*PI/2)
   extra([4,3,7,10][i],d*7.9,Z+1.54,d*2.7)
   if(i!==2)extra(2,d*7.86,Z-.48,-d*.1)
  }
  if(z<42){
   if(t===48&&d>0){
    const support=new T.Group();support.position.set(6.86,0,29.52);support.rotation.y=-.68;w.add(support)
    e.neck=new T.Group();e.neck.position.set(0,1.35,.56);support.add(e.neck)
    beast(w,6.86,29.52,-.68,true,1,e.neck)
   }else beast(w,d*6.86,29.52,-d*.68,d>0,1)
  }
  if(z>25)car(w,d*7.68,54.76,-d*.55,d>0?0x8e4732:blue)
  for(let j=0;j<6;j++){
   const X=d*(3.25+j*1.34)
   b.beam(wood,[d*2.9,4.2,21],[d*11,4.2,21],.014)
   b.block([0x9d4837,cream,0x417068][j%3],X,3.68,21,1.1,.99,.043,[.06,0,.03])
  }
 }
 if(z<43){
  extra(4,0,0,0,[[9,-1.62,16,0],[24,-1.63,26.8,0],[31,-3.7,28.03,-1.53],[40,-9,28.06,-1.56]])
  extra(10,0,0,0,[[11,8.48,21,-1.57],[17,3.24,21,-1.57],[23,-2.4,21,-1.57],[29,-9,21,-1.57]])
  extra(9,0,0,0,[[12,-9,27.8,1.57],[20,-1.1,27.8,1.57],[26,4.52,27.8,1.57],[31,8.5,27.9,1.57]])
  extra(3,0,0,0,[[14,.94,34,PI],[29,.94,24,PI],[33,.96,21.88,2],[36,3.09,21.91,1.56],[43,8.2,21.84,1.56]])

  extra(5,0,0,0,[[24,-10,14,1.57],[29,-3,14,1.57],[32,3,14,1.57],[37,10,14,1.57]],'child')
  extra(8,0,0,0,[[38,10,21, -1.57],[44,3,21,-1.57],[48,-2.8,21,-1.57],[55,-11,21,-1.57]],'carry')
  extra(6,0,0,0,[[26,2,27,PI],[41,2,21.5,PI],[48,2,14,PI],[60,2,4,PI]])
  extra(9,0,0,0,[[29,-2.26,12,0],[44,-2.26,24,0],[51,-2.26,28,0],[55,-4.1,30,-1.57]])
  extra(3,0,0,0,[[52,11,33,-1.57],[58,4.52,33,-1.57],[63,-1.26,33,-1.57],[72,-11,33,-1.57]],'cart')
  extra(2,0,0,0,[[78,.05,41.7,PI],[88,.05,41.7,PI],[91,-1.6,41.7,1.48],[107,-1.6,41.7,1.48]],'carry')
  const wagon=new SetBuilder()
  wagon.block(wood,0,.54,-1.61,1.13,.14,1.66)
  for(const d of [-1,1]){
   wagon.block(wood,d*.39,.82,-.79,.068,.07,2.19,[-.17,0,0])
   wagon.block(wood,d*.55,.76,-1.63,.092,.42,1.7)
   wagon.post(0x392c22,d*.63,.42,-1.61,.42,.09,.42,[0,0,PI/2])
   wagon.post(gold,d*.69,.42,-1.61,.084,.09,.084,[0,0,PI/2])
   for(let j=0;j<3;j++)wagon.block(j%2?0xc57944:0xe9c27d,d*.24,.92,-1.09-.51*j,.43,.65,.46)
  }
  e.wagon=new T.Group();w.add(e.wagon);wagon.mount(e.wagon,'Charrette')
 }
 if(z>18){
  extra(8,0,0,0,[[68,-10,44,1.57],[76,-4,44,1.57],[85,3.84,44,1.57],[94,10,44,1.57]],'carry')
  extra(5,0,0,0,[[92,7.23,53,-1.57],[101,3,53,-1.57],[106,-4.32,53,-1.57],[112,-10,53,-1.57]])

  store(T,w,e,r)
  extra(10,0,0,0,[[128,-.57,62,PI],[133,-.57,59.42,PI],[136,-1.1,56.9,4.38],[142,-6.27,55.8,4.7]],'exit')
  extra(6,-4.22,57,1.6);extra(9,-3.25,57,-1.7);extra(8,4,55,-1.4)
 }
 b.mount(w,'De la pension au parvis')
 for(let i=0;i<2;i++){
  const o=traveller(w,i,0,0,0)
  o.traverse(m=>{if(['Bretelle du porte-documents','Pochette de Pairo','Rabat en cuir','Attache','Bandoulière de toile','Besace de voyage'].includes(m.name))e.boxes.push([m,i,m.position.clone(),m.scale.clone()])})
 }
}
const inside=[['meneur',.16,-2.95,0],['bretelles',-.86,-2.68,.7],['fourrure',1.31,-3.1,-.54],['temoin',1.62,1.19,1.54],['accompagnatrice',1.44,2,2.9],['aide-lunettes',-1.61,-1.22,-1.57],['aide-moustache',-1.58,2.47,-1.48],['aide-tablier',.77,3.31,3.12],['aide-chale',-1.64,-3.83,-1.34]]
export function market({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still}){
 const e=cache.get(record),n=Number(record.ref.slice(-2))
 const {indoor}=e
 if(!e.rig){
  const all=[K,P,...(indoor?inside.map(([name])=>role(name)):[])]
  e.rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  const mesh=(g,c,parent=world)=>{const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));parent.add(o);return o}
  e.list=mesh(new T.BoxGeometry(.145,.213,.004),0xfff0ce)
  for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.105-.012*(i%3),.005,.006),0x6a4e38,e.list).position.set(-.008,.065-.023*i,0)
  e.bag=new T.Group();world.add(e.bag)
  for(const [w,h,d,y,col] of [[.33,.27,.15,0,0x95623c],[.36,.1,.18,.091,0xc3894b],[.046,.072,.022,.03,0xffc951]])mesh(new T.BoxGeometry(w,h,d),col,e.bag).position.set(0,y,d<.05?.098:0)
 }
 const rig=e.rig
 if(indoor)for(const [i,[name,x,z,y]] of inside.entries()){
  const a=role(name);still(a,x,z,y);a.h.rotation.y=.18*sin(i+t*1.41)*(1-s(148,150))
 }
 for(const [i,f] of e.extras.entries()){
  const a=role(f.name),q=f.Z*.71+f.x+t*1.53
  if(f.keys)move(a,f.keys,t,f.kind==='child'?.61:.91,.117)
  else {
   if(!f.floor)f.floor=.012-sole(a.feet)
   shift(a,v(0,f.floor,0))
  }
  a.h.rotation.y=.25*sin(q)+.34*sin(.33*q)
  a.h.rotation.x=.1+.095*sin(q*.8)
  if(f.kind==='sell'||f.kind==='guide'){
   const point=f.kind==='guide'?hold(81.5,83,86,87):0
   limb(a,'shoulder-right',-.58-.32*cos(q)-point*.79,.12+.99*point)
   limb(a,'elbow-right',-.5+.26*sin(q)+.21*point)
   if(f.kind==='guide')a.h.rotation.y=.07*sin(q)+point*.31
  }
  if(f.kind==='carry'||f.kind==='cart')for(const [k,d] of [['left',-1],['right',1]]){
   limb(a,'shoulder-'+k,f.kind==='cart'?.32:-.47,-d*.074)
   limb(a,'elbow-'+k,f.kind==='cart'?-.17:-.98)
  }
  if(f.kind==='cart'){e.wagon.position.copy(a.o.position);e.wagon.position.y=0;e.wagon.rotation.y=-PI/2}
 }
 if(e.neck)e.neck.rotation.set(.31*beat(48.2,50,52.8),-.41*beat(48,50.7,53),.09*sin(PI*u))
 if(e.truck)e.truck.position.set((t-15.15)*2.12,0,12.84)
 if(e.birds.length)parkedAtNancha(T,e.birds,t,v)
 e.doors.forEach((o,j)=>o.rotation.y=j?1.54*hold(135,137.4,144,146):1.53*hold(130,132,144,146))
 const fright=beat(57.7,59,63),high=hold(111,116,128,131),scan=hold(15,18,53,56),read=hold(99,101,104,106)
 for(const [a,keys,d] of [[K,kPath,1],[P,pPath,-1]]){
  const path=indoor?keys.map(([t,x,z,y])=>[t,-x,65.5-z,y+(a===K?PI:-PI)]):keys
  move(a,path,t,a===K?.84:.88,.104)
  const glance=scan*(.44*sin(t*.71+d)+.22*cos(t*1.14))-.65*d*hold(61,62,66,67)+.47*beat(77,81,84)+.62*beat(83,85,87)-d*.54*hold(136,137,139,140)
  a.h.rotation.y+=glance+.07*sin(2.44*t+d)
  a.h.rotation.x+=.32*hold(2,3,7,9)+.34*read-.57*high-.17*scan+.18*fright+.22*beat(88,88.8,89.7)
  a.b.rotation.y+=.23*glance
  a.b.rotation.x+=.13*read-.11*high-.145*fright+.19*beat(88,88.8,89.7)
  face(a,{shut:blink(3+d,8,13+d,21+d,31,37+d,44,51+d,59.3,65,72,78+d,88.8,95,101,107,116+d,123,128,135+d,143,148),lid:1+.16*scan+.19*high+.21*fright-.14*read,up:.75*fright+.62*high+.5*scan,iris:1-.14*fright,x:glance*.65,y:high*.67-read*.46,asym:.22*sin(t+d)})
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
 const pass=v(-1.12,.99,1.48)
 if(t<8){
  reach(K,'right',pass,hold(1.64,3.8,5,6.2))
  reach(P,'left',pass.clone().lerp(body(P,-.13,.09,.26),s(5,6.15)),hold(3,4.55,7,8))
 }
 for(const [m,i,p,scale] of e.boxes){
  const k=i?Number(t>=6):s(6.2,8.48)
  m.visible=k>0
  m.scale.copy(scale);m.position.copy(p)
  if(m.name.includes('Bretelle')||m.name.includes('Bandoulière'))m.scale.y*=k
  else m.position.y-=(1-k)*.15
 }
 e.bag.visible=t<6
 e.bag.position.copy(hand(K,'right')).add(v(0,-.14,0)).lerp(body(P,0,.033,.212),s(4.7,6))
 e.bag.rotation.y=K.o.rotation.y+(P.o.rotation.y-K.o.rotation.y)*s(4.7,6)
 if(t>6&&t<9)reach(K,'right',body(K,.13,.27,.15),hold(6,7,8,9))
 if(t>35&&t<43)reach(K,'right',v(3.21,1.16,18.3),hold(35.9,37.4,40,42))
 const grip=hold(58,59.15,61.42,62.4)
 if(grip)reach(P,'right',pos(joint(K,'elbow-left')),grip)
 if(t>=97&&t<107)reach(P,'right',body(P,.09,.09,.34),hold(98.8,100.34,104,106))
 if(t>133.7&&t<144){
  const grip=e.doors[1].localToWorld(v(-1.08,1.12,-.11))
  reach(K,'right',grip,hold(133.8,135.02,142,143.5))
 }
 if(indoor)reach(K,'right',v(-1.11,1.04,1.15),s(148.25,149.83))
 e.list.visible=t>99.25;e.list.position.copy(hand(P,'right')).add(v(0,.067,0));e.list.rotation.set(-.49,P.o.rotation.y,0)
 const mid=head(K).lerp(head(P),.5),pair=mid.clone().add(v(0,-.27,0))
 const follow=(p,x,y,z,f=43)=>aim(p.clone().add(v(x,y,z)),p,f)
 const close=(a,d=1)=>follow(head(a).add(v(0,-.096,0)),.72*d,.047,1.46-.18*u,34)
 const both=()=>follow(pair,.33,.23,2.52-.26*u,42)
 const rear=()=>follow(pair,-.36,.41,-3.16,46)
 switch(n){
 case 0:follow(pair,-1.23,.84,3.46-.49*u,47);break
 case 1:follow(e.bag.position,-.16,.27,1.36,42);break
 case 2:follow(head(P).add(v(0,-.11,0)),.59,.07,.63,38);break
 case 3:rear();break
 case 4:aim(v(-.83,1.64,5.75+1.2*u),v(.12,1.46,18),53);break
 case 5:aim(v(-.47,1.38+.53*u,11.02+2.64*u),v(-.02,1.55,24),65);break
 case 6:close(K);break
 case 7:follow(pair,1.36,.61,3.78,46);break
 case 8:rear();break
 case 9:aim(v(.69,1.44,16.91+.6*u),v(3.84,1.29,18.3),39);break
 case 10:close(P,-1);break
 case 11:follow(pair,.15,.69,4.69,49);break
 case 12:aim(v(1.58,1.48,28.14+1.63*u),v(6.44,1.91+.26*u,29.8),49);break
 case 13:follow(pair,.15,.07,2.29,44);break
 case 14:close(P,-1);break
 case 15:follow(pair,-.14,.26,1.18,54);break
 case 16:aim(v(-2.12,2.02,28.41),v(.74-u,1.17,32.42),54);break
 case 17:both();break
 case 18:rear();break
 case 19:follow(pair,-2.81,.41,-1.25,49);break
 case 20:follow(head(P),1.26,.17,-.37,40);break
 case 21:aim(v(1.05,1.39,38.9),v(4.65,1.67,38.5),34);break
 case 22:follow(pair,1.05,.08,1.96,47);break
 case 23:follow(pair,-.74,1.13,3.55,49);break
 case 24:close(K,1);break
 case 25:follow(chest(P).lerp(chest(K),.31),1.31,.41,1.09,43);break
 case 26:both();break
 case 27:rear();break
 case 28:aim(v(-2.15,1.06,46.6+u),v(.1,.42+6.84*s(111.6,115.9),55),56);break
 case 29:follow(pair,.58,-.35,2.58,40);break
 case 30:aim(v(-.6,.93,51.58),v(.06,3.5+5.9*u,59),64);break
 case 31:close(K);break
 case 32:aim(v(-1.6,2.04,48.31+1.91*u),v(.15,2.11,56.6),54);break
 case 33:follow(pair,-.51,.24,-3.14,49);break
 case 34:follow(pair,-.28,.21,2.53,48);break
 case 35:aim(v(-.14,1.51,56.7+1.43*u),v(.28,1.22,61.7),54);break
 case 36:aim(v(-.14,1.58,6.16-.37*u),v(-.21,1.23,1.3),55);break
 case 37:aim(v(.33,2.08+.44*u,5.9-.39*u),mid.add(v(0,-.17,0)),43);break
 }
}
