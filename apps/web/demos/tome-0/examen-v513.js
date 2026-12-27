import {trunk} from './ajouts-v521.js'
import {humanHandRig} from '$lib/tour/humanHandRig.ts'
// The map, workbook and tests share a physical writing surface. Ink and pen use the same path.
const cache=new WeakMap()
const {PI,sin,cos}=Math
function props(T,world,v,home,room){
 const group=new T.Group();world.add(group)
 function mesh(geo,color,parent=group){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide}))
  parent.add(m);m.castShadow=true;m.receiveShadow=true;return m
 }
 function box(w,h,d,c,x,y,z,parent){
  const m=mesh(new T.BoxGeometry(w,h,d),c,parent);m.position.set(x,y,z);return m
 }
 function sheet(kind,w,h){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=960
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=mesh(new T.PlaneGeometry(w,h),0xffffff);m.material.map=map;m.material.side=T.FrontSide
  const back=mesh(m.geometry,0xf6e6c6,m);back.material.side=T.BackSide;back.position.z=-.0005
  m.rotation.x=-PI/2
  const ink='#253e4a',red='#a24b35',green='#508977'
  const text=(x,y,str,size=31,c=ink)=>{ctx.fillStyle=c;ctx.font='bold '+size+'px Georgia';ctx.fillText(str,x,y)}
  const line=(x,y,X,Y,c,l=3)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke()}
  ctx.fillStyle='#ffefc9';ctx.fillRect(0,0,768,960)
  ctx.strokeStyle='#c39855';ctx.lineWidth=4;ctx.strokeRect(26,26,716,908)
  text(66,109,['THE ROAD NORTH','TRAVEL NOTES','I   /   ANSWER IN FRENCH','II   /   THE WORLD'][kind],43)
  line(65,139,700,139,red,6)
  const paths=[]
  if(kind===0||kind===3){
   text(67,207,kind===3?'How can you cross the river?':'Follow the river upstream.',34)
   ctx.fillStyle='#ded9a5';ctx.fillRect(66,247,635,421)
   for(let j=0;j<52;j++){
    const x=94+(j*147%568),y=289+(j*91%323)
    if(Math.abs(x-370)<114)continue
    ctx.fillStyle=j%3?green:'#8b9a65';ctx.beginPath();ctx.moveTo(x-13,y);ctx.lineTo(x,y-34);ctx.lineTo(x+13,y);ctx.fill()
   }
   for(let i=0;i<420;i++){
    const x=370+sin(i*.018)*61;line(x-52,247+i,x+52,247+i,'#699ba0',2)
   }
   for(let i=0;i<6;i++){
    ctx.fillStyle='#817865';ctx.beginPath();ctx.ellipse(255+i*21,493+sin(i)*10,9,6,0,0,2*PI);ctx.fill()
   }
   for(let i=0;i<10;i++)line(368+i*14,305,368+i*14,338,'#925735',10)
   text(75,741,kind===3?'A   By bridge         B   By ferry':'pont     /     bac     /     gué',33)
   text(75,801,kind===3?'Other observations':'Ask for directions',27,red)
   line(75,883,694,883,'#ba9b69',2)
  }else{
   const questions=['A greeting','Asking for water','Asking for directions','Finding a doctor','Asking for help','Saying thank you']
   for(let i=0;i<6;i++){
    const y=208+120*i;text(62,y,(i+1)+'    '+questions[i],29,red);line(89,y+66,694,y+66,'#c7ae88',2)
    if(kind===1)text(93,y+53,['Bonjour.','De l’eau, s’il vous plaît.','Quel chemin prendre ?','Où est le médecin ?','Aidez-moi.','Merci.'][i],33)
   }
  }
  if(kind===1){ctx.fillStyle='#ffefc9';ctx.fillRect(92,763,560,39);ctx.fillRect(92,883,560,39)}
  const base=ctx.getImageData(0,0,768,960)
  const answers=kind===2?['Bonjour','De l’eau, svp','Quel chemin ?','Où est le docteur ?','Aidez-moi','Merci']:kind===1?['Aidez-moi','Merci']:['Par le gué']
  // The ink front and the physical nib share one clock, including pen lifts.
  function pen(p){
   ctx.putImageData(base,0,0)
   ctx.font='italic 40px Georgia';ctx.fillStyle='#253e57'
   const u=Math.min(answers.length-.000001,Math.max(0,p*answers.length))
   const row=Math.floor(u),phase=u-row
   const margin=102,y=i=>kind===2?260+120*i:kind===1?780+120*i:865
   const len=i=>Math.min(545,ctx.measureText(answers[i]).width)
   const f=Math.min(1,phase/.78),lift=Math.max(0,(phase-.78)/.22)
   const move=lift*lift*(3-2*lift),next=Math.min(answers.length-1,row+1)
   for(let i=0;i<=row;i++){
    ctx.save();ctx.beginPath()
    ctx.rect(margin-5,y(i)-42,i===row?5+f*(len(i)+4):562,60);ctx.clip()
    ctx.fillText(answers[i],margin,y(i),545);ctx.restore()
   }
   map.needsUpdate=true
   const x=margin+len(row)*f*(next===row?1:1-move)
   const py=y(row)+(y(next)-y(row))*move-9+8*sin(f*answers[row].length*PI*2)
   return m.localToWorld(v((x/768-.5)*w,(.5-py/960)*h,.003+.024*sin(PI*lift)))
  }
  return {m,pen}
 }
 const cup=new T.Group();group.add(cup)
 const mug=mesh(new T.CylinderGeometry(.065,.049,.128,22),0x35736d,cup)
 mesh(new T.CylinderGeometry(.056,.056,.003,22),0x65391f,cup).position.y=.065
 const loop=mesh(new T.TorusGeometry(.04,.009,8,18),0x35736d,cup);loop.position.x=.062
 const pen=new T.Group();group.add(pen)
 mesh(new T.CylinderGeometry(.008,.008,.204,9),0xc4812a,pen).position.y=.126
 mesh(new T.CylinderGeometry(.008,.001,.025,9),0x282522,pen).position.y=.0125
 mesh(new T.CylinderGeometry(.009,.009,.031,9),0x99463b,pen).position.y=.217
 const a=sheet(home?0:2,home?.315:.326,home?.385:.404),b=sheet(home?1:3,home?.315:.326,home?.385:.404)
 if(home){
  box(.68,.038,.419,0x334955,-.08,.87,-.391)
  box(.65,.037,.399,0xf5ddb7,-.08,.903,-.391)
  box(.012,.006,.395,0xad8752,-.08,.923,-.391)
  for(const [page,x] of [[a,-.24],[b,.08]]){page.m.position.set(x,.926,-.391);page.m.rotation.order='YXZ';page.m.rotation.y=PI}
  const glow=new T.PointLight(0xffbf69,0,4);glow.position.set(-.6,1.42,-.22);group.add(glow)
  const candle=mesh(new T.CylinderGeometry(.039,.039,.19,16),0xfaddac);candle.position.set(-.59,.94,-.22)
  const flame=mesh(new T.SphereGeometry(.02,12,8),0xffcf68);flame.material.emissive.setHex(0xffa726);flame.position.set(-.59,1.062,-.22)
  return {a,b,cup,pen,glow,flame,candle}
 }
 return {a,b,cup,pen}
}
export function examen({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const F=role('pere'),M=role('mere'),D=role('lukso-elder'),E=role('examinateur')
 const home=t<67||t>=78&&t<98,out=t>=67&&t<78||t>=98&&t<117,room=t>=117&&t<222
 const all=world.children.filter(o=>o.userData.role).map(o=>role(o.userData.role)).filter(Boolean)
 if(!cache.has(record)){
  if(record.restore==='famille')trunk(world)
  // Close the reverse angle of the circular hall, outside the existing window bays.
  if(!out){
   const back=new T.Group();world.add(back)
   for(let j=-5;j<=5;j++){
    const wall=new T.Group();back.add(wall);wall.rotation.y=j*.303
    for(const [x,y,z,w,h,d,c] of [[0,2,4.21,1.34,4,.13,0xc3a17a],[.633,2,4.12,.11,4,.15,0x71442d],[0,.77,4.14,1.35,.12,.12,0x71442d],[0,2.85,4.14,1.35,.12,.12,0x71442d],[0,1.93,4.11,.53,.53,.075,j%2?0x2a645c:0x9f4d39],[0,1.93,4.04,.26,.26,.055,0xeabe76]]){
     const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));wall.add(m);m.position.set(x,y,z);if(w===h)m.rotation.z=PI/4
    }
   }
  }
  const cape=joint(K,'Pèlerine bleue')
  if(cape&&(room||home)){
   cape.scale.x=1.13;cape.scale.z=1.12
   // Taper only the covered end of the sleeve beneath the shoulder cape.
   for(const side of ['left','right']){
    const sleeve=joint(K,'shoulder-'+side).getObjectByName('Manche de toile')
    if(!sleeve)continue
    sleeve.geometry=sleeve.geometry.clone()
    const points=sleeve.geometry.attributes.position
    for(let i=0;i<points.count;i++){
     const y=points.getY(i),f=1-.78*smooth(y,-.16,-.042)
     points.setXYZ(i,points.getX(i)*f,Math.min(y,-.015),points.getZ(i)*f)
    }
    sleeve.geometry.computeVertexNormals()
   }
  }
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,{rig,items:home||room?props(T,world,v,home,room):null})
 }
 const {rig,items}=cache.get(record)
 const walk=(a,k,c=.9)=>move(a,k,t,c,a===K||a===P?.105:.125)
 const sit=(a,x,z,height,yaw=PI)=>{
  still(a,x,z,yaw)
  for(const [j,k] of ['left','right'].entries()){
   limb(a,'hip-'+k,-1.49,(j?1:-1)*.067)
   limb(a,'knee-'+k,1.58+(a===K?.22*sin(3.46*t+PI*j)*(1-s(11,14)):.02*sin(t+j)))
   limb(a,'foot-'+k,-.1)
  }
  shift(a,v(0,height-chest(a).y,0))
 }
 const at=(a,side)=>pos(joint(a,'shoulder-'+side))
 const grip=(a,side,p,w)=>{if(w>0)reach(a,side,p,w)}
 const think=hold(181,185,190,192),read=hold(131,132,145,147)+hold(175,177,190,192)
 const q=hold(27,29.3,39.7,42),write=s(132,145.5)
 if(record.restore==='famille'){
  sit(K,-.08,-1.01,.83,0)
  walk(F,[[0,-1.7,-.92,1.14],[23,-1.7,-.92,1.14],[26,-1.71,-1.17,1.55],[48,-1.71,-1.17,1.55],[53,-1.51,-1.17,1.57],[64,-1.51,-1.17,1.57]])
  walk(M,[[0,1.78,-1.49,-1.22],[27,1.78,-1.49,-1.22],[32,1.31,-1.17,-1.33],[50,1.31,-1.17,-1.33],[54,1.08,-1.13,-1.41],[64,1.08,-1.13,-1.41]])
  const listen=hold(23.6,25.5,28.6,30.7),snap=hold(54,55.7,60,62)
  K.b.rotation.x+=.22-.19*snap
  K.h.rotation.x+=.4-.17*listen-.63*snap
  K.h.rotation.y+=-.46*listen+.19*beat(17,19,21)-.81*snap+1.54*hold(57,58,60,62)
  F.h.rotation.x+=.58-.51*hold(10,12,16,19)-.45*hold(22,24,28,30)-.49*hold(37,39,46,48)-.32*s(49,52)
  F.b.rotation.x+=.18*(1-s(19,23))
  F.h.rotation.y+=.26*hold(23,24,27,30)
  M.h.rotation.y+=-.23*hold(25,27,31,34)+.22*s(52,55)
  M.h.rotation.x+=.07+.28*beat(24,27,32)+.28*s(50,53)
 }else if(home){
  if(t<90)sit(K,-.08,-1.01,.83,0)
  else still(K,.94,-1.34,.03)
  walk(F,[[0,-1.81,-.95,1.34],[12,-1.81,-.95,1.34],[16,-1.46,-1.22,1.62],[39,-1.46,-1.22,1.62],[43,-1.29,-1.37,1.65],[54,-1.29,-1.37,1.65],[59,-1.92,-.65,1.38],[90,-1.92,-.65,1.38]])
  walk(M,[[0,1.63,-1.38,-1.31],[23,1.63,-1.38,-1.31],[28,.74,-1.15,-1.2],[42,.74,-1.15,-1.2],[46,1.64,-1.22,-1.27],[79,1.64,-1.22,-1.27],[90,1.66,-1.23,-1.65],[92,1.52,-1.23,-1.67]])
  K.h.rotation.y+=-.87*hold(10,12,25.9,27)+.86*hold(26,28,40,43)-.81*hold(43,45,54,56)+.61*hold(90,91,95,97)
  K.b.rotation.y+=K.h.rotation.y*.34
  K.h.rotation.x+=.45-.67*(hold(10,12,26,28)+hold(28,30,40,43)+hold(43,45,54,56))+.16*beat(78,83,85)-.56*s(89,91)
  K.b.rotation.x+=.28*(1-s(9,12))+.29*hold(55,57,84,86)+.08*beat(36,37.5,39)
  for(const [i,a] of [F,M].entries()){
   a.h.rotation.x+=.22+.12*beat(17,19,21)+.16*beat(38,39.4,41)+.13*beat(53,54,55)
   a.h.rotation.y+=.21*(i?1:-1)*beat(34,36,39)
   a.b.rotation.x+=.12*beat(13,16,19)+.13*beat(34,36,39)+.15*beat(91,93,95)
  }
 }else if(out){
  const morning=t>90
  for(const [i,a] of all.filter(a=>a!==K&&a!==P).entries())still(a,[-2.36,-1.69,2.38][i],[2.4,2.53,.22][i],[1.35,-1.4,-1.35][i])
  for(const [i,a] of [K,P].entries()){
   const x=i?.68:-.27
   if(morning)walk(a,[[98,x,6.7,3.14],[100,x,5.64,3.14],[105,x,1.49,3.16],[108,x,.13,i?4.5:2.06],[110,x,.13,i?4.5:2.06],[111,x,.13,3.14],[114,i?.67:-.56,i?.12:-1.12,3.18],[117,i?.67:-.56,i?.12:-1.12,3.18]],.86)
   else walk(a,[[66,x,-1.1,0],[69,x,.62,0],[74,x,3.6,0],[79,x,6.75,0]],.89)
   a.h.rotation.y+=(i?-1:1)*(.73*hold(68,69.8,76.8,78)+.24*hold(106,108,109.8,111))
   a.b.rotation.y+=a.h.rotation.y*.26
  }
  K.h.rotation.x+=.21*beat(112,114,116)
  K.b.rotation.x+=.044*beat(113,114,116)
 }else if(room){
  sit(K,1.13,1.676,.881)
  for(const [i,k] of ['candidate','candidat-clair','candidat-brun'].entries()){
   const a=role(k);sit(a,i===1?1.13:-1.13,i===2?1.68:-.25,1.095)
   a.h.rotation.x+=.34*hold(131+i,133+i,191,194)+.26*hold(199,201,211,213)
   a.h.rotation.y+=(i===1?-.7:-.96)*beat(147+i*.32,150+i*.3,154+i)+.31*sin(.82*t+i)
   a.b.rotation.x+=.14+.06*sin(2*t+i)
  }
  still(D,-.63,-2.37,.43)
  walk(E,[[117,.61,-2.36,-.26],[119,.61,-2.36,-.26],[121,.03,-1.77,-.03],[124,.02,.22,.11],[126,.07,1.07,1.04],[130,.07,1.07,1.04],[132,.01,.77,.13],[147,.01,.77,.13],[150,.01,.77,.81],[153,.12,1.13,1.41],[168,.12,1.13,1.41],[172,.05,.87,1.16],[178,.05,.87,1.16],[181,.02,.42,.49],[197,.02,.42,.49],[202,.15,1.16,1.32],[209,.15,1.16,1.32],[211,.07,.91,3.34],[221,.07,.91,3.34]])
  E.h.rotation.x+=.22+.33*hold(124,126,129,130)+.31*hold(152,154,165,166)+.36*hold(201,203,209,211)
  E.h.rotation.y+=.88*hold(147.9,148.7,150,152)-.6*beat(164,166,169)+.28*beat(204,206,208)
  E.b.rotation.x+=.31*hold(125,126,128,129)+.32*hold(152,153,155,157)+.35*hold(201,203,207,209)
  D.h.rotation.x+=.09+.13*beat(147,150,154)+.18*beat(197,199.4,202)+.16*beat(212,213,215)
  D.h.rotation.y+=-.32*beat(154,158,162)-.27*beat(200,204,209)
  K.b.rotation.x+=.235*read-.14*think+.08*beat(147,148,149)-.1*beat(215,218,221)
  K.h.rotation.x+=-.13+.53*read+.055*think+.17*beat(155,158,160)+.43*beat(218,220,222)
  K.h.rotation.y+=.53*hold(125,127,130,132)+.62*hold(146,148,164,166)+.45*hold(190,192,198,200)+.65*hold(201,203,209,211)+.19*think*sin(t*3)
 }else{
  still(D,0,-1.92,.1);still(K,.66,.85,3.47);still(P,-1.28,2.06,2.79)
  still(F,1.95,-2.31,-.67);still(M,2.52,-1.74,-.99);still(E,-.96,-1.92,.58)
  D.h.rotation.x+=.12*beat(229,232,235)
  K.h.rotation.x+=.12*beat(227,229,231)-.15*s(232,235)
  P.h.rotation.y+=-.47*s(233,236)
 }
 for(const [i,a] of all.entries()){
  const phase=i*1.72
  a.h.rotation.x+=.019*sin(t*2.35+phase)
  a.h.rotation.y+=.026*sin(t*1.58+phase)
  const f=a===K?think:0,shock=a===E?beat(148,148.75,152):a===D?beat(197,199,202):a===K?beat(232,235,239):0
  face(a,{shut:Math.max(blink(...Array.from({length:44},(_,j)=>j*5.67+.51+phase%4)),a===K?Math.max(hold(84.32,84.68,85.22,85.56),blink(38,51,115,146.8,184.6,191.2,218,234.53)):0),lid:(a===D?.78:1)-.23*f+.19*shock,up:.9*shock+.42*beat(38,39,41),slant:.18*f+(a===D?.16:0),asym:f*.68,x:record.restore==='famille'?(a===K?-.71*hold(23,24,28,30):a===M?-.43*hold(24,25,30,32):.39*hold(22,23,26,29)):a===K?.62*read*sin(t*2.8):.19*sin(t+phase),y:a===K?-.41*read:0})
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
 const right=(a,p,w)=>grip(a,'right',p,w),left=(a,p,w)=>grip(a,'left',p,w)
 const local=(a,x,y,z)=>a.b.localToWorld(v(x,y,z))
 const cupAt=(a,k)=>items.cup.position.copy(hand(a,k)).add(v(-.05,.031,.013))
 const pencil=(point,w,rest)=>{
  const pen=items.pen
  const fingers=humanHandRig(joint(K,'hand-right'))
  fingers?.pose('fist',.97*w)
  if(fingers&&w>.001){
   const index=fingers.fingers[0]
   index.proximal.rotation.x+=.22*w
  }
  const dir=v(home?.34:-.33,.75,home?-.52:.55).normalize()
  const pick=point.clone().addScaledVector(dir,.066)
  right(K,rest.clone().add(v(-.067,0,0)).lerp(pick,w),Math.max(w,home?hold(59.45,60,66,66.65)+hold(81.35,81.65,84.85,85.14):hold(129.6,130.4,146.82,147.44)+hold(175.35,176,190,190.51)))
  pen.position.copy(rest).lerp(point,w)
  if(room)pen.position.y+=.043*Math.sin(PI*w)
  const axis=hand(K,'right').sub(pen.position).normalize().lerp(dir,.65).normalize()
  pen.scale.y=1-.21*w
  pen.quaternion.setFromUnitVectors(v(0,1,0),(home?v(-1,0,.1):v(.045,0,-1)).normalize().lerp(axis,w).normalize())
 }
 if(record.restore==='famille'){
  const {a,b,cup,flame,glow}=items
  flame.visible=false;glow.intensity=0
  b.m.position.set(.079,.926,-.391)
  a.m.rotation.y=PI;a.m.rotation.x=-PI/2
  left(K,v(-.24,.947,-.54),1)
  const pause=hold(23,24,29,30)+hold(54,55,61,62)
  const ink=(Math.min(23,t)+Math.max(0,Math.min(24,t-30))+Math.max(0,t-62))/49
  pencil(b.pen(ink).add(v(0,.084*pause,0)),1,v(.52,.855,-.52))
  left(M,local(M,-.19,.07,.29),1);cupAt(M,'left')
  right(M,local(M,.17,.19,.4),beat(5,7,10)+beat(18,20,23)+beat(32,34,38)+beat(44,46,49))
  right(F,v(-1.38,1.24,-.36+.044*sin(t*4)),1-s(19,22))
  left(F,v(-1.18,1.27,-.55),1-s(9,12))
  right(F,local(F,.2,.13,.33),beat(38,40,43)+beat(49,51,54))
  const center=head(K).add(v(0,.02,0))
  const tight=(a,d)=>aim(head(a).add(v(d*(1.12-.13*u),-.03,.81)),head(a).add(v(0,-.08,0)),33)
  const n=+record.ref.slice(-2)
  if([0,5,9].includes(n))aim(v(.36-.55*u,1.66,3.54-.37*u),center,39)
  else if([1,4,8].includes(n))aim(center.clone().add(v(.37,.32,1.32-.19*u)),center.add(v(0,-.11,0)),36)
  else if(n===2||n===6)tight(F,1)
  else tight(M,-1)
  return
 }else if(home){
  const {a,b,cup,flame,candle,glow}=items
  const dark=hold(56,65,84,86),turn=beat(56.3,57.56,59.15)+beat(78.1,79.7,81.4)
  flame.visible=dark>.01;glow.intensity=dark*(2.5+.14*sin(t*24))
  candle.scale.y=1-.52*s(59,85);candle.position.y=.845+.095*candle.scale.y
  flame.position.y=.868+.19*candle.scale.y;flame.scale.y=1.41+.19*sin(17*t)
  a.m.rotation.y=PI;a.m.rotation.x=-PI/2
  b.m.rotation.z=turn*1.41;b.m.position.set(-.079+.159*cos(turn*1.41),.926+.159*sin(turn*1.41),-.391)
  const trace=v(-.31+.142*s(1,8),.94,-.55+.128*s(2,7))
  left(K,trace,1-s(9,12))
  right(K,v(.086,.95,-.556),hold(1,3,10,12))
  right(K,local(K,.26,.23,.27),beat(16,18.5,20.5)+beat(24,25.4,26.8))
  right(F,local(F,.17,.08,.54),hold(12.1,13.4,15.8,17)+beat(21,22.7,24)+beat(43,46,49))
  left(F,local(F,-.19,.25,.3),beat(24,26,28))
  left(M,local(M,-.15,.06+.2*q,.33),.7+.3*q)
  cupAt(M,'left')
  if(t>=78){cup.position.set(.56,.91,-.41);left(M,local(M,-.22,-.38,.13),1)}
  right(M,local(M,.13,.19,.34),beat(34,35.6,37))
  right(K,local(K,.11,.08,.17),beat(37,39,41))
  left(K,v(-.19,.94,-.54),hold(44,45,48,50)+hold(55,56,65,66)+hold(78,79,84,86))
  right(K,v(-.08+.29*cos(turn*1.41),.95+.29*sin(turn*1.41),-.52),hold(55,56,59,60)+hold(78,78.5,81,82))
  pencil(b.pen(.48*s(60.94,64.91)+.52*s(82.54,84)),hold(60,61,65,66)+hold(81.65,82.54,84,84.85),v(.52,.855,-.52))
  right(K,head(K).add(v(.105,-.035,.203)),beat(84,84.9,86))
  right(M,local(K,.125,.23,.137),hold(90.6,92.1,93.72,95.3))
  left(K,local(K,-.14,.18,.16),beat(95.2,96.3,97.8))
 }else if(out){
  right(K,local(K,.25,.21,.23),beat(73.3,74.9,77.1)+beat(104,105.3,106.8))
  left(P,local(P,-.25,.18,.22),beat(69.7,71.2,72.7)+beat(108,109.5,111))
  right(K,v(-.31,1.22,-1.7),s(115.35,116.91))
 }else if(room){
  const {a,b,cup}=items
  humanHandRig(joint(E,'hand-left'))?.pose('book',.68)
  humanHandRig(joint(E,'hand-right'))?.pose('book',.68)
  const lay=s(125.1,127.6),pickup=s(153.2,156.4),review=s(202,204.56),pass=s(174,175.8)
  const table=v(1.091,.841,1.207-.115*hold(175,177.8,198,200)),carry=local(E,.21,.13,.38)
  const edge=v(.656,.841,1.135)

  a.m.rotation.order='YXZ';a.m.rotation.y=-1.42*(1-lay)-1.44*pickup
  a.m.rotation.x=-PI/2+1.09*(1-lay)+.96*pickup
  a.m.position.copy(carry).lerp(table,lay).lerp(edge,s(151,153)).lerp(carry,pickup)
  a.m.position.y+=.083*beat(125,126.6,127.6)
  b.m.position.copy(local(E,-.19,-.02,.32)).lerp(table,pass).lerp(edge,s(200,202)).lerp(local(E,-.19,.07,.39),review)
  b.m.rotation.order='YXZ';b.m.rotation.y=-1.23*(1-pass)-1.35*review
  b.m.rotation.x=-PI/2+1.16*(1-pass)+.92*review
  // The examiner stacks the unissued page below the language paper.
  if(t<124.4)b.m.position.lerp(a.m.position.clone().add(v(0,-.021,-.015)),1-s(122,124.4))
  const corner=(m,x,y)=>m.localToWorld(v(x,y,.007))
  right(E,corner(a.m,.138,-.11),1-hold(127.6,129,152,153.4))
  left(E,corner(b.m,-.14,-.095),1-hold(175.8,177.1,201,202.8))
  const tip=a.pen(write),other=b.pen(s(183.9,188.4))
  const writing=hold(130.4,132,145.5,146.82),mark=hold(182.4,183.9,188.4,190)
  pencil(t<170?tip:other,writing+mark,v(.883,.85,1.30))
  left(K,corner(a.m,-.135,-.14),hold(128,130,152,152.82))
  left(K,corner(b.m,-.135,-.14),hold(175,177,200.3,201.6))
  right(K,head(K).add(v(-.32,.16,-.14)),hold(190.15,191.78,195,196.6))
  right(K,v(1.045,.859,1.19),hold(196.7,197.7,199,200.25))
  // The other candidates keep working while the examiner checks the answer.
  cup.visible=false
  for(const [i,k] of ['candidate','candidat-clair','candidat-brun'].entries()){
   const c=role(k),x=i===1?1.13:-1.13,z=i===2?1.04:-.89
   right(c,v(x-.07+.066*sin(t*3+i),1.04,z+.14+.02*cos(11*t)),.87)
   left(c,v(x+.17,1.03,z+.14),.91)
  }
  right(D,local(D,.34,.15,.37),beat(120,122,125)+beat(170,172,174)+beat(213,215,217))
 }else{
  right(D,local(D,.32,.28,.41),s(230.4,233.75))
  left(K,local(K,-.14,.12,.17),beat(226,228.5,230))
 }
 const n=Number(record.ref.slice(-2))
 const cam=(x,y,z,at,f=39)=>aim(v(x,y,z),at,f)
 const pair=(a,b)=>head(a).lerp(head(b),.5).add(v(0,-.17,0))
 const close=(a,x,y,z,f=34,dy=-.065)=>{const at=head(a).add(v(0,dy,0));aim(at.clone().add(v(x,y,z).multiplyScalar(1-.076*u)),at,f)}
 const page=(m,h,x,z,f=35)=>{const at=pos(m);aim(at.clone().add(v(x,h,z)),at,f)}
 switch(n>=49?n+1:n){
 case 0:cam(.83-.44*u,1.94,2.38-.6*u,head(K).add(v(0,-.16,0)),44);break
 case 1:page(items.a.m,.73,-.17,-.23,38);break
 case 2:close(K,-.27,.05,.79);break
 case 3:close(F,.94,-.12,.59,38,-.16);break
 case 4:close(K,-.72,.27,.54);break
 case 5:cam(.01,1.59,1.19,pair(F,K),38);break
 case 6:close(K,-.67,.24,.52,38);break
 case 7:cam(-.33,1.44,.45,head(M).lerp(pos(items.cup),.51),36);break
 case 8:close(K,.66,.16,.56);break
 case 9:close(M,-.74,-.08,.44);break
 case 10:close(K,.54,.07,.52,36);break
 case 11:cam(.14,1.63,1.78,v(-.24,1.23,-1),41);break
 case 12:cam(.36,1.48,.67,pair(F,K),39);break
 case 13:close(K,-.49,.12,.76,36);break
 case 14:cam(.57,1.49,-.25,v(-.08,1.02,-.41),42);break
 case 15:cam(-.78,1.25,-.21,head(K).lerp(hand(K,'right'),.51),41);break
 case 16:cam(-.43,1.15,.42,v(-.48,1.08,-.36),28);break
 case 17:case 18:{const a=pair(K,P);aim(a.clone().add(v(n===17?-.39:.42,.24,1.74)),a,39);break}
 case 19:cam(-.49,1.68,-.08,v(0,.99,-.42),41);break
 case 20:close(K,.41,.13,.82,35);break
 case 21:cam(.43,1.48,.53,head(K).add(v(0,-.15,0)),35);break
 case 22:cam(.54,1.43,-.17,pair(K,M),44);break
 case 23:close(M,-.71,-.09,.52,37);break
 case 24:cam(1.45,2.28,9.85-u*2.35,pair(K,P).add(v(0,-.27,0)),42);break
 case 25:cam(-2.01,2.12,-.66+u*.47,pair(K,P).add(v(0,-.26,0)),36);break
 case 26:close(P,-.84,.12,-.67,37);break
 case 27:cam(-1.9,1.56,.25,head(K).add(v(0,-.16,0)),38-5*u);break
 case 28:cam(2.42,2.53,3.54-.37*u,v(.13,1.12,-.32),46);break
 case 29:close(D,-.24,.06,1.08,38,-.12);break
 case 30:cam(2.12,1.66,2.63,pair(E,K),45);break
 case 31:close(K,-.31,.16,-.81,37,-.13);break
 case 32:page(items.a.m,.86,.011,.04,32);break
 case 33:cam(.47,1.27,.64,head(K).lerp(hand(K,'right'),.49),38);break
 case 34:cam(-.54,1.92,2.49,v(.27,1.18,.41),49);break
 case 35:if(t<147.88)page(items.a.m,.87-.04*u,.009,.04,32);else close(K,-.32,.11,-.83,37);break
 case 36:close(E,.83,-.06,.68,39);break
 case 37:cam(1.53,1.41,2.77,pair(E,K),41);break
 case 38:close(E,.9,-.08,.56,36,-.16);break
 case 39:close(E,.83,.03,.35,38,-.1);break
 case 40:close(D,.59,.02,1.24,36);break
 case 41:close(K,-.33,.13,-.76,33);break
 case 42:cam(.32,1.45,-.66,head(D).add(v(0,-.14,0)),34);break
 case 43:cam(2.27,1.77,1.52,v(.77,1.12,1.12),41);break
 case 44:page(items.b.m,.988-.12*s(180,184),-.013,.057,32);break
 case 45:close(K,.39,.09,-.63,31);break
 case 46:{
  const push=s(188,190.94),ford=items.b.m.localToWorld(v(-.029*push,-.008*push,.002))
  aim(ford.clone().add(v(.001,.68-.33*push,.047-.02*push)),ford,32-4*push);break
 }
 case 47:close(K,-.18,.05,-.61,32);break
 case 48:close(K,-.39,.15,-.69,39);break
 case 49:close(K,-.52,.14,-.68,34);break
 case 50:close(D,.45,.05,1.15,34);break
 case 51:cam(.57,1.62,.16,v(.7,1.16,1.23),43);break
 case 52:close(E,.64,.04,-.66,39,-.15);break
 case 53:cam(1.72,1.64,.12,pair(E,K),41);break
 case 54:close(E,-.37,.03,-.83,36);break
 case 55:close(D,.55,.06,1.23,37);break
 case 56:close(K,-.21,.08,-.83,36);break
 case 57:cam(-.4,2.33,4.14-.42*u,v(0,1.2,-.54),43);break
 case 58:close(K,-.69,.13,-.7,37);break
 case 59:close(D,.39,.03,1.3,36,-.16);break
 case 60:cam(3.14,1.64,.18,pair(K,D),44);break
 }
}
