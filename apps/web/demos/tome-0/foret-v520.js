import {footPath,plantBird} from './appuis-v523.js'
import {convoy} from './convoi-v522.js'
import {humanHandRig} from '$lib/tour/humanHandRig.ts'
import {SetBuilder} from './scenery.ts'
import {mount} from './mounts.ts'
import {actor} from './cast.ts'
import {elder} from './returnCast.ts'
import {home} from './places.ts'
import {loaded} from './returnCast.ts'
import {study} from './places.ts'
import {drops,phone} from './sequences.ts'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {castGroup} from './crowd.ts'
import {car,bazaar} from './district.ts'
import {addTree,grassTuft} from '../sarasa/meteor-city/searchForest'
const {sin,cos,PI}=Math,cache=(globalThis.__forest520??=new WeakMap()),tau=2*PI
function ramp(q,a,b){const x=Math.max(0,Math.min(1,(q-a)/(b-a)));return x*x*(3-2*x)}
// Le souvenir remplace douze secondes par soixante. Les gestes restent sur le temps du dialogue.
const travel=(r,t)=>r.restore!=='force'&&r.start>=77*24?t+48:t
const speed=t=>(1.36*(1-ramp(t,5,9))+ramp(t,23,29)*(1.43+.15*sin(t*.17)+1.08*(ramp(t,26,30)-ramp(t,33,38))))*(1-ramp(t,225,231))
const distance=new Float64Array(360*120)
for(let i=1;i<distance.length;i++)distance[i]=distance[i-1]+speed((i-.5)/120)/120
const road=t=>distance[Math.min(distance.length-1,Math.max(0,Math.round(t*120)))]
const bend=z=>.62*sin(.156*z)+.27*sin(.31*z)
const end=road(322)
function path(t,j){
 const z=road(t)-(j===2?5.32:j?2.54+.43*sin(.72+road(t)*.149):0)
 const x=bend(z)+(j===2?-.48:j?1.26+.17*sin(.47*z):-.83)
 return [x,z,Math.atan(.09672*cos(.156*z)+.0837*cos(.31*z)+(j===2?0:j?.0799*cos(.47*z):0))]
}
function decor(T,w,time,arrival){
 const b=new SetBuilder(),mid=road(time),river=road(87),tree=road(145)
 const wood=0x613e28
 b.block(0x899354,0,-.17,mid,125,.31,142)
 for(let i=Math.floor(mid)-44;i<=mid+49;i++){
  const x=bend(i),seed=Math.abs(i*11213+517)
  b.seed=seed
  b.block(0xb79a73,x,-.051,i,5.51,.1,1.28,[0,Math.atan(.096*cos(i*.156)+.08*cos(i*.31)),0])
  for(let k=0;k<12;k++){
   const d=k%2?1:-1,r=2.65+b.rand()*3.4
   grassTuft(b,[x+d*r,.003,i+b.rand()],seed+k*51)
   b.stone(k%3?0xa28763:0xd9bf93,x+(b.rand()-.5)*5,.002,i+b.rand(),.022+b.rand()*.066,.013,.043)
  }
  for(const d of [-1,1]){
   const open=i<7||Math.abs(i-road(29))<9||i>end-13||i>road(201)&&i<road(219)
   if(i%4===0&&!open&&i>5&&i<end-10){
    addTree(b,{x:x+d*(4.7+b.rand()*2),z:i,radius:.28+.25*b.rand(),height:9+b.rand()*5,seed:seed+d},()=>0)
   }
   if(i%5===0&&i<end-15)for(let k=0;k<2;k++){
    const X=x+d*(open?21+k*6:9+b.rand()*7)
    addTree(b,{x:X,z:i+b.rand()*3,radius:.33+b.rand()*.33,height:8+b.rand()*8,seed:seed+k+d},()=>0)
   }
   if(i%3===0)b.stone(i%2?0x85826b:0x626950,x+d*(3.52+b.rand()*1.23),.08,i,.26+b.rand()*.42,.23+b.rand()*.45,.45)
  }
 }
 for(const d of [-1,1])for(let i=-4;i<=4;i++)b.stone(i%2?0x708586:0x829688,d*(35+3*cos(i)),0,mid+i*13,15,12+6*cos(i*17),19,1)

 b.mount(w,'Lukso · piste de retour')
 if(arrival)for(const d of [-1,1])home(w,d*5.9,end+6,1,-d*.94,d===1?0x407471:0x924637)
}
export function buildForest(T,w,scene,sun,r){
 const t=r.start/24,office=r.restore!=='force'&&t>=121&&t<148
 const e={sun,scene,office};cache.set(r,e)
 if(office){
  study(w);const d=elder(w,0,-1.98,.08);phone(d)
  e.flasks=[drops(w,0,0,0),drops(w,0,0,0)]
  for(const [i,f] of e.flasks.entries()){
   const band=new T.Mesh(new T.CylinderGeometry(.061,.061,.014,24),new T.MeshLambertMaterial({color:i?0x276682:0xaa4823}))
   band.position.y=.075;f.add(band)
  }
 }else{
  decor(T,w,travel(r,t),t>=169)
  e.birds=[mount(w,false,0,0,0),loaded(w,0,0,0),loaded(w,0,0,0)]
  for(const o of e.birds)o.traverse(c=>{if(c.name==='Rêne')c.visible=false})
  if(t>=169){actor(w,4,-2,end+6,PI);actor(w,5,2,end+6,PI);castGroup(w,0,[[4,-3,end+8,2.7],[5,3,end+7,-2.83],[6,-1,end+9,3]])}
  const pts=[]
  for(let i=0;i<960;i++)pts.push(26*cos(i*67),7+24*Math.abs(sin(i*11)),road(travel(r,t))+26*sin(i*67))
  e.stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({color:0xfff4ce,size:.087,fog:false}))
  w.add(e.stars)
  const mirror=e.mirror=new T.Group();w.add(mirror)
  const rim=new T.Mesh(new T.TorusGeometry(.117,.012,10,48),new T.MeshLambertMaterial({color:0xffcc75}))
  mirror.add(rim)
  const back=new T.Mesh(new T.CylinderGeometry(.119,.119,.015,48),new T.MeshLambertMaterial({color:0x985230}))
  back.rotation.x=PI/2;back.position.z=-.011;mirror.add(back)
  const handle=new T.Mesh(new T.CylinderGeometry(.015,.021,.146,16),rim.material);handle.position.y=-.18;mirror.add(handle)
  const glass=new Reflector(new T.CircleGeometry(.114,48),{textureWidth:512,textureHeight:512,color:0xfffafa,clipBias:.001})
  glass.position.z=.002;mirror.add(glass)
 }
 actor(w,0,0,0);actor(w,1,1,0)
 scene.fog=new T.Fog(0xc9d9cf,12,54)
}
function light(T,e,t){
 const {scene,sun,stars,moon,mem,city}=e
 const night=mem?0:e.office?0:ramp(t,6,40)-ramp(t,173,180)
 const amber=mem?0:ramp(t,0,8)-ramp(t,13,35)+ramp(t,168,178)-ramp(t,184,199)
 const sky=new T.Color(0xc7deda).lerp(new T.Color(0xffbb79),amber).lerp(new T.Color(0x121e3a),night)
 scene.background=sky;scene.fog.color.copy(sky);scene.fog.near=city?20:11;scene.fog.far=city?80:47
 sun.color.setHex(0xffeed1).lerp(new T.Color(0xffac55),amber).lerp(new T.Color(0x759bea),night)
 sun.intensity=1.52-.91*night
 for(const l of scene.children)if(l.isHemisphereLight||l.isAmbientLight){l.intensity=1.54-.68*night;l.color.setHex(0xfff2db).lerp(new T.Color(0x8097cb),night)}
 if(stars){stars.visible=night>.59;}
}
const lanes=[0,1,2].map(j=>footPath(t=>path(t,j),253))
function birdAt(T,o,t,j,v){
 const [x,z,yaw]=path(t,j),node=k=>o.getObjectByName(k)
 o.position.set(x,0,z);o.rotation.y=yaw
 const stride=j?1.36:1.48,f=road(t)/stride+j*.32,run=ramp(speed(t),1.4,3.4)
 const gait=ramp(speed(t),0,.9),body=node('Bassin'),neck=node('Cou')
 const crouch=j?0:ramp(t,10,13)-ramp(t,21,23)+ramp(t,231,233)-ramp(t,240,242)
 body.position.y=1.186-.49*crouch+.009*sin(t*3+j)+gait*(.022+.018*run)*cos(2*tau*(f-.06))
 neck.rotation.x=.055+.32*crouch+.052*gait*sin(tau*f)+.14*run+.085*sin(t*1.72+j)* (1-gait)
 neck.rotation.y=.095*sin(t*.81+j*2.6)+.22*(1-gait)*cos(t*.83+j)
 node('Tête').rotation.x=-.64*neck.rotation.x+.043*cos(3*t+j)
 if(j)node('Paquetage').rotation.z=.04*sin(tau*f-.37)*gait
 plantBird(T,o,lanes[j],t,j,run,gait)
 return {body,neck,f,run,gait,yaw}
}

export function forest({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,sole,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const e=cache.get(record),{birds,office,mirror}=e,all=[K,P]
 light(T,e,t)
 if(!e.rig){
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })

  if(office)for(const side of ['left','right']){
   // Les deux pièces du pantalon sont ouvertes au pli du genou.
   const knee=joint(P,'knee-'+side),cloth=knee.getObjectByName('Pantalon bouffant')
   const fold=new T.Mesh(new T.SphereGeometry(.099,24,16),cloth.material)
   fold.name='Pli du pantalon';knee.add(fold)
  }
  e.rig=rig
 }
 if(!e.iris){e.iris=[];K.h.traverse(m=>{if(m.isMesh&&['Iris','eye-pupil','clash-iris-fibres'].includes(m.name)){m.material=m.material.clone();e.iris.push(m)}})}
 for(const m of e.iris)m.material.color.setHex(0x5c3626)
 const {rig}=e,hip=a=>pos(joint(a,'hip-left')).lerp(pos(joint(a,'hip-right')),.5)
 const ride=office?null:birds.map((o,i)=>birdAt(T,o,travel(record,t),i,v))[0]
 const sorrow=hold(35,42,76,88),wonder=hold(95,99,107,112),turn=hold(82,85,89,92)+hold(105,109,116,119)+hold(148,151,161,165)
 const laugh=hold(154,157,161,165),offer=hold(78,88,109,113),inspect=hold(90,95,105,109)
 const D=role('lukso-elder')
 if(office){
  still(D,0,-1.98,.08);D.h.rotation.y=.18*sin(t*1.3);D.h.rotation.x=.14
  const cell=joint(D,'Téléphone');cell.visible=t<129
  if(t<129)reach(D,'right',pos(cell).add(v(0,-.074,.039)),1)
  K.o.visible=t>=129;still(K,.57,.97,-2.67);K.h.rotation.x=.49*s(129,133)
  still(P,t<129?2.54:-.71,t<129?-.41:.56,t<129?-1.42:.42)
  const down=hold(130,135,143,147)
  for(const side of ['left','right']){
   limb(P,'hip-'+side,-.29-1.05*down,side==='left'?-.14:.14)
   limb(P,'knee-'+side,.58+2.03*down);limb(P,'foot-'+side,-.29-.98*down)
  }
  shift(P,v(0,.092-sole(P.feet),0));P.b.rotation.x=.63*down
  P.h.rotation.set(.16+.51*down,-.57*beat(124,126,129)+.47*s(144,147),0)
  face(P,{shut:blink(125,132,142,146),x:-.64*beat(124,126,128),up:.54*beat(125,126,128)})
 }else{
  const [x,z]=path(travel(record,t),0),phase=tau*ride.f
  for(const a of all){
   const k=a===K,d=k?-1:1,r=k?hold(14,17,185,188):hold(17.25,21.5,189,192)
   const X=path(10,0)[0],Z=road(10),off=path(232,0)[0]
   const keys=[[0,d*.56,2.9,0],[5,d*.61,8.52,0],[9,X+d*1.24,Z+.92,-d*1.33],[13,X+d*.84,Z+(k?.13:-.51),-d*1.56],[22,X+d*.84,Z+(k?.13:-.51),-d*1.56],[184,off+d*1.15,end+(k?.13:-.51),d*1.55],[k?188:192,off+d*1.15,end+(k?.13:-.51),d*1.55],[k?189:193,off+d*1.27,end+.12,0],[196,d*.69,end+2.01,0],[199,d*.69,end+2.01,0],[204,d*.58,end+6.78,0]]
   if(r===1)still(a,x,z,0);else move(a,keys,t,k?.78:.85,.105)
   const ground=hip(a)
   a.o.rotation.y+=(ride.yaw-a.o.rotation.y)*r
   for(const [i,key] of ['left','right'].entries()){
    const side=i?1:-1
    for(const [name,rx,rz] of [['hip',-.54,side*1.34],['knee',.96,-side*.68],['foot',-.32,-side*.21]]){
     const m=joint(a,name+'-'+key)
     limb(a,name+'-'+key,m.rotation.x*(1-r)+rx*r,m.rotation.z*(1-r)+rz*r)
    }
   }
   const point=ride.body.localToWorld(v(0,.746,k?.094:-.44))

   const lift=!k&&t<22?hold(17,18.05,19.5,21.5):0
   ground.lerp(point,r);ground.y+=.185*sin(PI*r)+.082*lift-.063*(!k?beat(16.6,17.26,17.97):0);shift(a,ground.sub(hip(a)))
   const tired=beat(4,7,12),lean=sin(phase-(k?0:.67))*(k?.039:.053)*ride.gait
   a.b.rotation.x+=.16*lift+.4*sin(PI*r)+.18*(k?beat(13,14,15):beat(16,17.3,18.6))+r*(.06+lean+(k?.126*sorrow:.075*offer)+.054*laugh*sin(10*t))+(k?0:.19*tired)
   a.b.rotation.y+=r*(k?.29*turn:.13*offer)
   a.h.rotation.set(.033*sin(2*t)+(k?.27*sorrow+.2*inspect-.16*wonder:.23*tired+.14*offer)+.072*laugh*sin(10*t-.48),d*-.62*hold(8,10,12,14)+(k?.86*turn:.26*offer)+.062*sin(1.13*t),.04*cos(t)+.09*laugh)
   if(record.restore==='force'){
    const back=hold(72,73,75,77)+hold(108,112,120,124)
    a.b.rotation.y=k?.19*back:.08
    a.h.rotation.set((k?.21+.32*beat(77,83,90)-.22*back:.13+.12*beat(102,106,109))+.044*sin(t*2.7),k?.64*back:.23+.11*sin(t*.71),.06*sin(t))
    face(a,{shut:Math.max(blink(t-(t+(k?1.31:0))%4.73+.49),k?.82*beat(99,100,101):0),lid:k?.84+.23*back-.18*beat(119,121,125):.94,up:.35*back+.38*beat(109,111,114),slant:k?-.18:-.14,x:k?.63*back:-.18,y:k?-.57:0})
    continue
   }
   face(a,{shut:Math.max(blink(t-(t+(k?1.45:0))%4.36+.56,97.3,103.5),.79*laugh),x:k?.82*turn:-.39*turn,y:k?-.6*sorrow:0,lid:1+(k?.22*wonder-.26*sorrow:-.21*tired),up:.76*wonder,slant:k?-.22*sorrow:-.16*offer,asym:.34*sin(t)})
  }
 }
 for(const {a,len,waist,arms} of rig){
  const q=a.b.quaternion,neck=joint(a,'Cou Kurta'),origin=a.b.position.clone()
  a.b.position.copy(waist).add(v(0,len,0).applyQuaternion(q))
  for(const [arm,m] of arms){save(arm);arm.position.copy(m).applyQuaternion(q).add(a.b.position)}
  if(neck){
   a.o.traverse(m=>{if(m.name==="manga-neck")m.visible=false})
   const collar=a.b.position.clone().add(v(0,.404,0).applyQuaternion(q))
   a.h.position.copy(collar).add(v(0,.148,0).applyQuaternion(a.h.quaternion))
   const lo=v(0,.334,0),hi=a.b.worldToLocal(a.h.localToWorld(v(0,-.103,-.015)))
   save(neck);neck.position.lerpVectors(lo,hi,.5);neck.scale.y=lo.distanceTo(hi)+.02;neck.quaternion.setFromUnitVectors(v(0,1,0),hi.sub(lo).normalize())
   if(Math.abs(a.h.position.distanceTo(collar)-.148)>1e-5)throw Error('Cou Tour')
  }else {
   a.h.position.add(v(0,.36+len,0).applyQuaternion(q).sub(v(0,.36+len,0)))
   const shirt=joint(a,'manga-neck')
   if(shirt&&shirt.parent===a.b.parent){
    save(shirt)
    const lo=a.b.position.clone().add(v(0,.282,0).applyQuaternion(q))
    const hi=a.h.position.clone().add(v(0,-.091,-.012).applyQuaternion(a.h.quaternion))
    shirt.position.lerpVectors(lo,hi,.5)
    shirt.scale.y=(hi.distanceTo(lo)+.028)/.16
    shirt.quaternion.setFromUnitVectors(v(0,1,0),hi.sub(lo).normalize())
   }
  }
 }
 const follow=(p,x,y,z,f=39)=>aim(p.clone().add(v(x,y,z)),p,f)
 const cam=(x,y,z,p,f=39)=>aim(v(x,y,z),p,f)
 const close=(a,x,z,f=35)=>follow(head(a).add(v(0,-.071,0)),x*(1-.09*u),.064,z*(1-.09*u),f)
 const mid=()=>head(K).lerp(head(P),.5)
 if(office){
  const [his,mine]=e.flasks,fall=s(129,130),take=s(135,137.5),swap=s(141,144)
  const low=v(-.48,.158,.85),pocket=chest(P).add(v(-.14,-.07,.15))
  // Les changements de prise se font au raccord, à taille constante.
  his.visible=t>=129;mine.visible=t>=136
  his.position.copy(v(-.46,1.04,-.09)).lerp(low,fall);his.position.y+=.21*sin(PI*fall)
  his.rotation.z=1.57*(fall-take)
  const pickup=low.clone().lerp(chest(P).add(v(.21,-.19,.33)),take).lerp(chest(P).add(v(.26,-.12,-.06)),swap)
  reach(P,'right',pickup,hold(130,135,144,145))
  his.position.lerp(hand(P,'right').add(v(0,-.076,0)),take)
  const palm=pocket.clone().lerp(chest(P).add(v(-.07,-.19,.39)),s(136,139)).lerp(chest(P).add(v(-.12,.13,.32)),s(142,146))
  reach(P,'left',palm,s(134,136))
  mine.position.copy(hand(P,'left')).add(v(0,-.071,0))
  if(t<125)shot([1.54,1.68,.22],head(D).add(v(0,-.08,0)),26-4*u)
  else if(t<129)close(P,-1.44,.37)
  else if(t<132)follow(his.position,.65,.36,.78)
  else if(t<136)follow(head(P).lerp(low,.54+.4*u),.91-.36*u,.38,1.48-.64*u,48)
  else if(t<144)follow(hand(P,'right').lerp(hand(P,'left'),.22+.48*u),.26,.48,1.01,38)
  else follow(head(P).lerp(mine.position,.39),.72,.05,1.16,35)
  return
 }
 if(t>=92&&t<104)ride.neck.rotation.x+=.43*hold(92,95,101,104)
 const lead=pos(ride.body),pack=pos(birds[2].getObjectByName('Bassin'))
 if(record.restore==='force'){
  mirror.visible=false
  const glance=hold(77,81,86,90)
  for(const a of all)for(const [side,d] of [['left',-1],['right',1]]){
   const dest=chest(a).add(v(d*.21,-.13,a===K?.29:.18).applyQuaternion(a.o.quaternion))
   if(a===K&&d===1)dest.lerp(head(K).add(v(.23,-.19,.25)),glance)
   if(a===P&&d===-1)dest.lerp(pos(joint(K,'shoulder-left')),hold(115,119,124,126))
   reach(a,side,dest,1)
  }
  if(t>=77&&t<90)humanHandRig(joint(K,'hand-right'))?.pose('fist',hold(77,80,81,83)+.47*beat(83,84.6,86.5))
  const i=+record.ref.slice(-2),pair=mid().add(v(0,-.16,0))
  if(i===0||i===11)convoy(aim,v,birds,i===0?-4.1:4.1,4.12,1.13-u,60)
  else if([5,8].includes(i))follow(pair,2.1-.22*u,.22,.59,37)
  else if([1,7,10].includes(i))close(K,1.14,.42,31)
  else if(i===4)follow(hand(K,'right').lerp(head(K),.48),-.88,.22,.025,39)
  else if(i===3)follow(lead,3.8,.34,1.4,49)
  else close(P,1.11,.48,34)
  return
 }
 const normal=v(0,0,1).applyQuaternion(K.o.quaternion)
 const handoff=chest(K).add(v(.33,.19,-.17)),raise=s(81,88),receive=s(89,94),lower=s(105,111)
 const grip=chest(P).add(v(.16,-.02,.16)).lerp(handoff,raise).lerp(head(K).add(v(.07,-.21,.43)),receive).lerp(chest(K).add(v(.16,-.07,.21)),lower)
 for(const a of all){
  const k=a===K,seat=k?hold(14,17,185,188):hold(17.25,21.5,189,192)
  for(const [side,d] of [['left',-1],['right',1]]){
   const f=d===1?(k?hold(86,88.6,112,114):hold(78,81,89,91)):0
   const dest=chest(a).add(v(d*.217,-.12,k?.29:.18).applyQuaternion(a.o.quaternion)).lerp(grip,f)
   if(k&&d<0)dest.lerp(head(K).add(v(-.14,-.04,.18)),hold(98,100,102,104))
   if(!k&&d<0)dest.lerp(pos(joint(K,'shoulder-left')),hold(69,73,78,81)+hold(154,157,161,164))
   const brace=k?hold(12.88,13.87,14.18,15.74)+hold(185,186,187.84,188.55):hold(16.42,17.24,17.78,19.52)+hold(189,190,191.9,192.65)
   const support=ride.body.localToWorld(v((k?-1:1)*.52,.68,(k?.13:-.47)+d*.14))
   if(t<22&&(seat||brace)){
    const shoulder=pos(joint(a,'shoulder-'+side))
    const ahead=v(.037*d,-.245,.244).applyQuaternion(a.o.quaternion)
    const forward=shoulder.clone().add(ahead)
    const handTarget=dest.clone().lerp(forward,1-(k?s(15.8,17):s(19.6,21.5)))
    handTarget.lerp(support,brace*.68)
    reach(a,side,handTarget,Math.min(1,seat+brace))
   }else if(seat||brace)reach(a,side,dest.lerp(support,brace),Math.max(seat,brace))
  }
 }
 mirror.visible=t>=79.6&&t<112
 mirror.scale.setScalar(Math.max(.001,hold(79.6,81.4,110.5,112)))
 const center=hand(P,'right').lerp(hand(K,'right'),s(88.6,89)).add(v(0,.177,0))
 mirror.position.copy(center)
 const eye=head(K).add(v(.088,.032,.257))
 const bisector=head(K).sub(center).normalize().add(eye.clone().sub(center).normalize())
 mirror.lookAt(center.clone().add(bisector));mirror.rotateX(1.48*(1-s(80,83))+.49*(1-s(94,97)))
 const F=role('pere'),M=role('mere')
 if(F&&M)for(const [i,a] of [F,M].entries()){
  const d=i?1:-1
  move(a,[[169,2*d,end+6,PI],[190,2*d,end+6,PI],[196,1.12*d,end+2.67,PI+d*.42],[199,1.12*d,end+2.67,PI+d*.42],[204,1.56*d,end+6.46,PI+d*PI]],t,.97,.125)
  a.h.rotation.x=.35*hold(192,195,199,201)
  reach(a,i?'right':'left',pos(joint(i?P:K,i?'shoulder-right':'shoulder-left')),hold(196,197,198,199))
 }
 const pair=mid().add(v(0,-.19,0))
 if(t<5)convoy(aim,v,birds,-5.8,4.55,6.42-u,51,1.55)
 else if(t<9)convoy(aim,v,birds,-6.54,3.38,4.14,51,1.85)
 else if(t<13){
  // Laisser la caméra du côté du chemin, hors du passage du paquetage.
  P.h.rotation.y+=.47+.39*hold(9,10.5,12,13)
  close(P,-.24,1.21)
 }
 else if(t<17)follow(head(K).add(v(0,-.17,0)),-1.69,.34,.69,36)
 else if(t<21)follow(head(P).add(v(0,-.19,0)),1.64,.34,.69,36)
 else if(t<26)follow(pair,2.52,.37,.79,39)
 else if(t<32)convoy(aim,v,birds,7.65,1.93,-.9+u*1.8,41)
 else if(t<37)follow(pair,2.46,.21,1.03)
 else if(t<42)close(K,.91,1.07)
 else if(t<49)follow(pair,1.67,.17,.81)
 else if(t<54)close(K,1.02,.35,29)
 else if(t<59)close(P,.91,.7,32)
 else if(t<65)close(K,1.19,.32,32)
 else if(t<71)follow(lead,-2.81,.35,-5.7,47)
 else if(t<77)follow(pair,-1.77,.16,.55)
 else if(t<82)follow(chest(P),1.25,.25,.38)
 else if(t<87)close(P,1.18,.67)
 else if(t<92)follow(center,1.55,.29,.45,35)
 else if(t<96)follow(head(K).lerp(center,.47),1.24,.19,.41,34)
 else if(t<99){ride.neck.visible=false;aim(eye,center,58-6*u)}
 else if(t<104)close(K,-1.17,.54,31)
 else if(t<109)follow(pair,1.71,.32,.82)
 else if(t<113)close(K,1.28,.6)
 else if(t<118)close(P,1.15,.66)
 else if(t<121)follow(pair,2.25,.12,.51)
 else if(t<156)close(P,1.16,.65)
 else if(t<162)follow(pair,1.96,.28,.7,36)
 else if(t<169)convoy(aim,v,birds,-7.41,1.94+u*1.6,-.93,43)
 else if(t<174)aim(lead.clone().add(v(0,3.8,-8.5)),lead.clone().add(v(0,1.7+14*u*u*(3-2*u),4)),49)
 else if(t<180)convoy(aim,v,birds,4.6,7.5,2.45,51)
 else if(t<185)convoy(aim,v,birds,6.63,2.12,1.5,48,.46)
 else if(t<190)follow(lead,-3.91,.75,1.46,48)
 else if(t<195)convoy(aim,v,birds,-6.7,3.86,.86,58,1.92)
 else if(t<200)follow(pair,1.42,.51,-3.26,46)
 else follow(pair,3.71,1.21,-3.52,46)
}
