import {footPath,plantBird} from './appuis-v523.js'
import {convoy} from './convoi-v522.js'
import {SetBuilder} from './scenery.ts'
import {mount} from './mounts.ts'
import {actor} from './cast.ts'
import {elder} from './returnCast.ts'
import {home} from './places.ts'
function cliff(w){
 const b=new SetBuilder()
 b.block(0x596745,0,-11,0,85,.3,85)
 b.block(0x736148,0,-5.51,-8.17,40,10.94,16)
 b.block(0x80934d,0,-.075,-8,40,.15,16)
 for(let i=-16;i<=16;i++){
  for(let j=0;j<9;j++)b.stone([0x736454,0x897562,0x655645][(j+Math.abs(i))%3],i,-.79-j*1.24,-.35+.1*sin(i+j),.93,.78,.39,1)
  if(i%3===0)addTree(b,{x:i,z:-5-b.rand()*4,height:10,radius:.4,seed:55+i},()=>0)
  for(let j=0;j<10;j++)grassTuft(b,[i+b.rand(),0,-.1-b.rand()*3],i*13+j)
 }
 b.mount(w,'Lukso · escarpement')
}
import {castGroup} from './crowd.ts'
import {car,bazaar} from './district.ts'
import {addTree,grassTuft} from '../sarasa/meteor-city/searchForest'
const {sin,cos,PI}=Math,cache=(globalThis.__route516??=new WeakMap()),tau=2*PI
function ramp(q,a,b){const x=Math.max(0,Math.min(1,(q-a)/(b-a)));return x*x*(3-2*x)}
const speed=t=>ramp(t,28,34)*(1.26+.2*sin(t*.24)+2.32*(ramp(t,121,126)-ramp(t,144,151))-.41*ramp(t,155,173)+.38*ramp(t,255,269))*(1-ramp(t,314,321))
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
function decor(T,w,time){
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
   const open=i>road(62)&&i<road(113)||i>road(138)&&i<road(157)||i>road(265)
   if(i%4===0&&!open&&i>road(38)&&i<end-16){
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
 if(Math.abs(mid-river)<48){
  b.block(0x599a9d,7.61,.006,river,6.43,.017,63)
  for(let j=0;j<180;j++)b.block(0xb1d5be,4.6+6*b.rand(),.017,river+58*(b.rand()-.5),.016,.005,.14+.72*b.rand())
  for(let j=0;j<22;j++)b.stone(0x736d59,10.64,.15,river+j*2.7-29,.66,.68,1.37)
 }
 if(Math.abs(mid-tree)<58){
  addTree(b,{x:bend(tree)-4.5,z:tree,height:17,radius:1,seed:42},()=>0)
  for(let i=0;i<18;i++)b.stone(i%2?0xb45d28:0xd59531,-4.5+3*cos(i*8),10+1.6*sin(i),tree+3*sin(i*8),2.6,2.4,2.96,1)
  const z=road(133.2)
  b.beam(wood,[-5,4.16,z],[1.7,3.14,z],.148)
  for(let j=0;j<12;j++)b.stone(j%2?0x58723c:0x72873c,-2+j*.35,3.7+.23*sin(j),z,.63,.36,.53,1)
 }
 if(time<61)for(let j=0;j<4;j++)b.block(wood,-1.69-.23*j,.34-.085*j,-.58,.24,.68-.17*j,1.17)
 if(time<61)for(const d of [-1,1])home(w,d*4.85,-6,1,-d*.6,d===1?0x407471:0x924637)
 if(time>255){
  b.block(wood,-.54,.34,end+2.01,.57,.68,.38)
  b.block(0xb28152,-.54,.69,end+2.01,.61,.038,.41)
  for(const d of [-1,1])for(let j=0;j<9;j++){
   const x=d*(7+j%3*5),z=end+8+Math.floor(j/3)*8,h=3+j%4*1.6
   b.block(j%2?0xd4ad84:0xd9c4a0,x,h/2,z,4.85,h,5.24)
   b.block(0x775c44,x,h,z,5.04,.24,5.51)
   for(let k=0;k<3;k++)for(let y=1.6;y<h;y+=2.1)b.block(0x3e5360,x+(k-1)*1.44,y,z-2.64,.81,.94,.096)
  }
  for(const d of [-1,1])for(let i=0;i<7;i++){
   if(d===-1&&i>=4)continue
   const z=end-10+2*i
   b.post(wood,d*3.4,.74,z,.082,1.49)
   for(const y of [.48,1.14])b.block(0x886141,d*3.4,y,z+1,.083,.12,2.14)
  }
  for(const k of [-1,1])b.post(wood,k*4.68,1.72,end+5,.11,3.44)
  for(const d of [-1,1])b.block(0x884735,0,3.65,end+5+d*1.03,10,.12,2.44,[d*.34,0,0])
  for(let j=0;j<4;j++)b.block(wood,2.08+.23*j,.34-.085*j,end-.2,.24,.68-.17*j,1.82)
 }
 b.mount(w,'Route · Lukso – Nancha')
}
export function buildRide(T,w,scene,sun,r){
 const t=r.start/24,mem=t>=194&&t<219,city=t===297||t===307
 const env={sun,scene,mem,city}
 cache.set(r,env)
 if(mem)cliff(w)
 else if(city){
  const town=new T.Group();bazaar(town);w.add(town)
  for(const o of town.children)if(['kurapika','pairo'].includes(o.userData.role))o.visible=false;else if(o.userData.role)o.position.y+=.007
  env.town=town
 }else{
  decor(T,w,t)
  env.birds=[mount(w,false,0,0,0),mount(w,true,0,0,0),mount(w,true,0,0,0)]
  for(const bird of env.birds)bird.traverse(o=>{if(o.name==='Rêne')o.visible=false})
  if(t<56)elder(w,-2.36,1.13,2.5)
  if(t>=316)castGroup(w,1,[[3,2.7,end+2.7,-2.6]])
  if(t>=266&&t<285){
   env.truck=new T.Group();car(env.truck,0,0,PI,0x805847,true);w.add(env.truck)
  }
  const pts=[]
  for(let j=0;j<400;j++)pts.push(34*cos(j*53),4+26*Math.abs(sin(j*11)),road(t)+35*sin(j*53))
  env.stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({color:0xfff4ce,size:.091,fog:false}))
  w.add(env.stars)
  env.moon=new T.Mesh(new T.SphereGeometry(1.37,20,12),new T.MeshBasicMaterial({color:0xffedc5,fog:false}));w.add(env.moon)
 }
 actor(w,0,0,0);actor(w,1,1,0)
 scene.fog=new T.Fog(0xc9d9cf,12,54)
}
function light(T,e,t){
 const {scene,sun,stars,moon,mem,city}=e
 const night=mem?0:ramp(t,151,179)-ramp(t,251,277)
 const amber=mem?0:ramp(t,99,143)-ramp(t,147,178)+ramp(t,249,265)-ramp(t,267,283)
 const sky=new T.Color(0xc7deda).lerp(new T.Color(0xffbb79),amber).lerp(new T.Color(0x121e3a),night)
 scene.background=sky;scene.fog.color.copy(sky);scene.fog.near=city?20:11;scene.fog.far=city?80:47
 sun.color.setHex(0xffeed1).lerp(new T.Color(0xffac55),amber).lerp(new T.Color(0x759bea),night)
 sun.intensity=1.52-.91*night
 for(const l of scene.children)if(l.isHemisphereLight||l.isAmbientLight){l.intensity=1.54-.98*night;l.color.setHex(0xfff2db).lerp(new T.Color(0x8097cb),night)}
 if(stars){stars.visible=night>.59;moon.visible=night>.45;moon.position.set(1,14,road(t)+31)}
}
const lanes=[0,1,2].map(j=>footPath(t=>path(t,j),355))
function birdAt(T,o,t,j,v){
 const [x,z,yaw]=path(t,j),node=k=>o.getObjectByName(k)
 o.position.set(x,0,z);o.rotation.y=yaw
 const stride=j?1.36:1.48,f=road(t)/stride+j*.32,run=ramp(speed(t),1.4,3.4)
 const gait=ramp(speed(t),0,.9),body=node('Bassin'),neck=node('Cou')
 body.position.y=1.186+.009*sin(t*3+j)+gait*(.022+.018*run)*cos(2*tau*(f-.06))
 neck.rotation.x=.055+.052*gait*sin(tau*f)+.14*run+.085*sin(t*1.72+j)* (1-gait)
 neck.rotation.y=.095*sin(t*.81+j*2.6)+.22*(1-gait)*cos(t*.83+j)
 node('Tête').rotation.x=-.64*neck.rotation.x+.043*cos(3*t+j)
 if(j)node('Paquetage').rotation.z=.04*sin(tau*f-.37)*gait
 plantBird(T,o,lanes[j],t,j,run,gait)
 return {body,neck,f,run,gait,yaw}
}
function fittings(T,w){
 const bars=[]
 for(let i=0;i<24;i++){
  const m=new T.Mesh(new T.CylinderGeometry(.013,.013,1,6),new T.MeshStandardMaterial({color:0x502719}))
  m.userData.rein=true;w.add(m);bars.push(m)
 }
 const card=new T.Group();w.add(card)
 const c=document.createElement('canvas');c.width=640;c.height=460
 const g=c.getContext('2d');g.fillStyle='#ffedc5';g.fillRect(0,0,640,460)
 g.lineWidth=7;g.strokeStyle='#ad7743';g.strokeRect(16,16,608,428)
 g.fillStyle='#694831';g.font='bold 34px Georgia';g.fillText('LUKSO',48,97);g.fillText('NANCHA',404,399)
 for(let i=0;i<44;i++){const x=37+i*137%539,y=127+i*57%216;if(Math.abs(x-y*1.35)<78)continue;g.fillStyle='#778158';g.beginPath();g.moveTo(x,y-21);g.lineTo(x-13,y);g.lineTo(x+13,y);g.fill()}
 g.beginPath();g.moveTo(132,28);g.bezierCurveTo(57,288,579,112,541,356);g.lineWidth=18;g.strokeStyle='#438699';g.stroke()
 g.setLineDash([12,9]);g.lineWidth=6;g.strokeStyle='#a73f28';g.beginPath();g.moveTo(90,112);g.bezierCurveTo(132,312,418,174,486,355);g.stroke()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const paper=new T.Mesh(new T.PlaneGeometry(.42,.302),new T.MeshLambertMaterial({map,side:T.DoubleSide}));paper.rotation.x=-PI/2;card.add(paper)
 const rock=new T.Mesh(new T.DodecahedronGeometry(.098),new T.MeshLambertMaterial({color:0x91826a}));w.add(rock)
 const bag=new T.Group();w.add(bag)
 for(const [w,h,d,y,col] of [[.33,.27,.15,0,0x95623c],[.36,.1,.18,.091,0xc3894b],[.046,.072,.022,.03,0xffc951]]){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col}));m.position.set(0,y,d<.05?.098:0);bag.add(m)
 }
 const leaves=[0xcb481f,0xebad22].map(color=>{const a=new T.Mesh(new T.SphereGeometry(.16,12,6),new T.MeshLambertMaterial({color}));a.scale.set(.46,.058,1);w.add(a);return a})
 return {rock,card,bars,leaves,bag}
}
export function ride({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const e=cache.get(record),n=Number(record.ref.slice(-2)),{mem,city,birds,truck}=e
 light(T,e,t)
 if(city){
  K.o.visible=P.o.visible=false
  for(const a of [K,P])a.h.position.copy(a.b.position).add(v(0,.552,0).applyQuaternion(a.b.quaternion))
  for(const a of e.town.children)if(a.userData.role&&a.visible){
   const h=a.getObjectByName('manga-face')?.parent
   if(h)h.rotation.y=.35*sin(t*1.73+a.position.x)
  }
  if(n===72)aim(v(12-6*u,21-5*u,32-8*u),v(0,2,-3),46)
  else aim(v(-9+4*u,8-1.6*u,19-4*u),v(1,1,-1),49)
  return
 }
 const D=role('lukso-elder'),G=role('client-bonnet'),all=[K,P]
 if(!e.rig){
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  e.rig=rig;Object.assign(e,fittings(T,world))
 }
 const {rig,card,rock,bars,bag,leaves}=e
 const ride=mem?null:birdAt(T,birds[0],t,0,v)
 if(ride){birdAt(T,birds[1],t,1,v);birdAt(T,birds[2],t,2,v)}
 const hip=a=>pos(joint(a,'hip-left')).lerp(pos(joint(a,'hip-right')),.5)
 const phase=ride?ride.f*tau:0,run=ride?ride.run:0
 const sleep=mem?0:hold(167,178,258,263)+.68*beat(157,160,163)
 const duck=hold(131.6,132.54,133.7,134.84),look=hold(82,84,91,94)
 const gear=hold(5,7,322,324),offK=s(322,325),offP=s(327,331)
 const setHip=(a,p)=>shift(a,p.clone().sub(hip(a)))
 if(D){
  still(D,-2.36,1.13,2.52)
  D.h.rotation.x=-.27+.056*sin(t*2.2);D.h.rotation.y=-.12+.32*s(28,34)
  limb(D,'shoulder-right',-.06-1.11*hold(18,19,21.5,23),.24)
  limb(D,'elbow-right',-.25-.43*hold(18,19,21.5,23))
 }
 if(G){
  move(G,[[316,2.69,end+2.72,-2.57],[324,2.69,end+2.72,-2.57],[333,2.42,end-.39,-2.31],[342,2.52,end-1.67,-1.7],[355,2.52,end-1.67,-1.7]],t,.99,.12)
  limb(G,'shoulder-right',-.13-1.14*hold(332,335,342,344),.21)
 }
 if(truck)truck.position.set(4.22,0,road(274)+(274-t)*3.49)
 for(const a of all){
  const k=a===K,d=k?1:-1
  if(mem){
   if(k)move(a,[[194,.26,-1.61,0],[198,.25,-.13,0],[200,.24,.68,0],[203,.21,1.19,0],[219,.22,2.73,0]],t,.74,.1)
   else move(a,[[194,-.61,-2.46,.33],[198,-.61,-1.35,.27],[201,-.49,-.41,.44],[205,-.31,-.23,.56],[209,-.28,.97,.45],[219,-.29,2.21,.42]],t,.68,.1)
   const tip=k?s(198,201):s(199,203)
   a.o.rotation.order='YXZ'
   a.o.rotation.x=k?-.24*tip-.86*s(206,211):1.21*tip+1.23*s(206,211)
   a.h.rotation.x=k?-.38*tip:-.26*tip
   const dest=hip(a)
   dest.y=k?.74-1.57*s(198,201)-8.6*s(206,218.9):.72-.51*tip-9.57*s(206,218.9)
   dest.x+=d*.16*s(209,214)+(k?.16:-.31)*hold(197,201,207,212)
   a.o.rotation.z=d*(.26*tip+.97*s(208,215))-(k?.61:.18)*hold(198,201,207,211)
   setHip(a,dest)
  }else{
   const down=k?offK:offP,on=k?1:s(3.2,8.7),r=on*(1-down)
   const x=path(t,0)[0],z=path(t,0)[1]
   const X=k?x-1.31:x-1.26,Z=k?z+.28:z-.49
   if(t>=320){
    move(a,k?[[320,X,Z,1.57],[325,X,Z,1.57],[329,-2.46,end+1.24,.12],[334,-1.19,end+2.55,1.39],[338,.13,end+2.69,1.12],[344,-.87,end+3.26,-1.46],[348,-.87,end+3.26,0],[355,-.71,end+9,0]]:
    [[320,X,Z,1.57],[331,X,Z,1.57],[339,-2.18,end+2.72,.24],[347,-1.98,end+3.25,.84],[355,-1.84,end+8.87,0]],t,.84,.105)
   }else still(a,x-1.94,z-.58,1.54)
   const base=hip(a)
   a.o.rotation.y+=(ride.yaw-a.o.rotation.y)*r
   for(const [i,key] of ['left','right'].entries()){
    const side=i?1:-1
    for(const [name,rx,rz] of [['hip',-.54,side*1.34],['knee',.96,-side*.68],['foot',-.32,-side*.21]]){
     const m=joint(a,name+'-'+key)
     limb(a,name+'-'+key,m.rotation.x*(1-r)+rx*r,m.rotation.z*(1-r)+rz*r)
    }
   }
   const point=ride.body.localToWorld(v(0,.746,k?.094:-.44))
   base.lerp(point,r);base.y+=.49*sin(PI*r)
   setHip(a,base)
   const sway=ride.gait*(k?.046:.061)*sin(phase-(k?0:.76))
   const talk=hold(9,11,15,16)+hold(93,95,98,101)+hold(112,114,119,120)+hold(182,185,188,192)+hold(238,242,248,250)+hold(257,258,264,267)
   a.b.rotation.set((.049+.153*run+sway+.47*duck+(k?.15*look:.26*sleep))*r,-.15*talk*r,.034*sin(phase)*ride.gait*r)
   a.h.rotation.set(.025*cos(2*t)+.18*duck+(k?.29*look+.15*hold(222,232,248,250):.47*sleep)+.086*beat(304,305,307),k?-.67*talk-.55*hold(17,19,28,30)+.35*hold(77,79,83,85):-.28*talk-.36*hold(292,295,308,313),.036*sin(t*1.32)+(k?0:-.29*sleep))
   if(!k&&[3,20,24,31,64,73].includes(n))a.h.rotation.y-=(.49-.15*talk)*(1-cos(PI*Math.min(1,Math.min(u,1-u)*5)))*.5
   if(t>=324)a.h.rotation.y=.28*sin(t)+d*.38*hold(342,344,348,350)
  }
  face(a,{shut:Math.max(blink(t-(t+(k?1.27:0))%4.54+.52),k?0:sleep),x:t<75?(k?.59*beat(43,48,54):-.37*beat(26,29,32)):.47*sin(1.48*t+d),y:-.53*look,lid:1+.16*run+.19*hold(291,294,305,307)-.22*hold(218,224,248,251),slant:.18*hold(194,197,245,251),up:.54*beat(112,115,117)+.87*hold(292,295,304,307),asym:.37*sin(t+d)})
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
 const grab=(a,side,p,f)=>{if(f>0)reach(a,side,p,Math.min(f,1))}
 for(const l of leaves)l.visible=false
 rock.visible=mem;card.visible=false;bag.visible=false
 for(const m of bars)m.visible=false
 if(mem){
  const anchor=pos(joint(P,'shoulder-right')),other=pos(joint(K,'shoulder-left'))
  const range=(a,k)=>pos(joint(a,'shoulder-'+k)).distanceTo(pos(joint(a,'elbow-'+k)))+pos(joint(a,'elbow-'+k)).distanceTo(hand(a,k))-.009
  const pLen=range(P,'right'),kLen=range(K,'left')
  const delta=anchor.clone().sub(other)
  const pull=hold(199,201.42,206.71,209.6)
  shift(K,delta.clone().setLength(Math.max(0,delta.length()-pLen-kLen)*pull))
  const at=anchor.clone().lerp(pos(joint(K,'shoulder-left')),pLen/(kLen+pLen))
  const clasp=hold(199,201.42,206.71,208.26)
  const catchAt=at
  grab(P,'right',catchAt,clasp);grab(K,'left',catchAt,clasp)
  grab(K,'right',head(K).add(v(.41,-.04,.23)),hold(197,199,211,216))
  grab(P,'left',v(-.69,.06,-.34),hold(198,201,206,208))
  rock.position.set(.21+.29*s(196,199),.095-7*s(197.49,201.8),-.06+1.57*s(196.5,201));rock.rotation.x=t*3
  if(clasp===1){
   const gap=hand(P,'right').distanceTo(hand(K,'left'))
   K.stat.contact=Math.max(K.stat.contact||0,gap)
  }
  const palm=hand(P,'right').lerp(hand(K,'left'),.5)
  switch(n){
   case 46:cam(2.5,1.81,3.54,v(0,.64,-.83),45);break
   case 47:cam(1.31,.27,1.93,v(.22,.14,.12),38);break
   case 48:follow(head(P),.63,.19,1.27,38);break
   case 49:cam(2.75,.52,2.54,mid(),44);break
   case 50:follow(palm,-.69,.55,.84,36);break
   case 51:follow(mid(),1.42,-.57,2.92,44);break
   case 52:follow(mid(),3.4,1.05,3.51,48);break
   case 53:follow(mid(),2.49,4.52,2.65,46);break
   case 54:cam(3.84,-2.61,6.51,v(0,-7.6,1),57);break
  }
  return
 }
 const local=(x,y,z)=>ride.body.localToWorld(v(x,y,z))
 const trail=road(t),lead=pos(ride.body),pack=pos(birds[1].getObjectByName('Bassin')),pair=lead.clone().lerp(pack,.49)
 const sheet=local(-.19,1.07,.46)
 card.visible=t>=80&&t<95
 card.position.copy(sheet);card.rotation.set(-.58,ride.yaw+.1,.036*sin(4*t),'YXZ')
 for(const [j,key] of ['left','right'].entries()){
  const d=j?1:-1
  const target=local(d*.204,1.01+.03*sin(phase),.415)
  if(!j)target.lerp(card.localToWorld(v(-.18,0,.03)),hold(79,81,94,96))
  grab(K,key,target,1-offK)
  const arm=hand(K,key),neck=ride.neck.localToWorld(v(.226*d,.64,.164))
  const rest=local(.29*d,.69,.19)
  arm.lerp(rest,offK)
  const curve=new T.QuadraticBezierCurve3(arm,arm.clone().lerp(neck,.55).add(v(d*.085,-.14-.03*cos(phase),0)),neck)
  for(let k=0;k<12;k++){
   const a=curve.getPoint(k/12),b=curve.getPoint((k+1)/12),m=bars[j*12+k]
   m.visible=true;m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b)+.006;m.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize())
  }
  const support=local(d*.157,1.08+.11*run,-.057)
  support.lerp(K.b.localToWorld(v(d*.136,.118,-.09)),hold(132,133,137.46,138))
  support.lerp(local(.37*d,.66,-.42),1-hold(6,9,326,329))
  grab(P,key,support,hold(1,3,329,331))
 }
 if(t>=316){
  const grip=s(336.3,338)
  const from=v(-.54,.988,end+2.01),to=K.b.localToWorld(v(.28,-.38,.13))
  grab(K,'right',from.clone().lerp(to,grip),s(334.5,336))
  bag.visible=true;bag.position.copy(from).lerp(hand(K,'right'),s(335.94,336.51)).add(v(0,-.14,0));bag.rotation.y=K.o.rotation.y*grip
 }
 const side=(d=1)=>follow(mid().add(v(0,-.16,0)),d*1.94,.04,.74,38)
 const back=()=>follow(mid(),-1.64,.27,-1.19,37)
 const front=()=>close(K,-1.21,.86)
 const rear=()=>close(P,-1.27,-.32,37)
 const feet=()=>follow(lead.clone().add(v(0,-.91,0)),-2.14,.11,.41,37)
 const hands=()=>follow(hand(P,'left'),-.79,.27,.12,37)
 switch(n){
 case 0:convoy(aim,v,birds,-4.25,4.46,2.1-u,61,.19);break
 case 1:follow(chest(P),-3.1,.42,.71,47);break
 case 2:follow(mid(),-1.82,.26,-.46,37);break
 case 3:rear();break
 case 4:close(D,.78,-1.61,39);break
 case 5:front();break
 case 6:follow(lead.clone().add(v(0,-.8,0)),2.44,.14,.56,39);break
 case 7:convoy(aim,v,birds,-5.8,3,-1.7+u,51);break
 case 8:cam(-1.36,2.72,trail-1.94,v(-2.36,1.36,1.13),36);break
 case 9:convoy(aim,v,birds,4.15,3.8,1.6,61);break
 case 10:convoy(aim,v,birds,-4.1,3.5,.9-u*1.7,61);break
 case 11:convoy(aim,v,birds,-2.6,7.8,-3.3,53);break
 case 12:follow(mid(),-2.45,.32,-1.23,39);break
 case 13:convoy(aim,v,birds,6.8,1.74,1.9-u,47);break
 case 14:follow(pair,-1.6,6.42,-7.72,52);break
 case 15:follow(pack,2.89,.42,.36,49);break
 case 16:convoy(aim,v,birds,7.6,3.12,.8,43);break
 case 17:
  leaves.forEach((l,i)=>{l.visible=true;l.position.set(6.7+i*.48+.19*sin(t),.047,road(83)+(t-83)*.72+i*.27);l.rotation.y=t*.62+i})
  follow(leaves[0].position,.69,1.61,.62,44);break
 case 18:front();break
 case 19:follow(sheet,-.52,.62,-.28,41);break
 case 20:rear();break
 case 21:convoy(aim,v,birds,-6.5,2.2,-1.1,48);break
 case 22:side(-1);break
 case 23:front();break
 case 24:rear();break
 case 25:front();break
 case 26:side(-1);break
 case 27:feet();break
 case 28:convoy(aim,v,birds,-4.15,3.8,-1.5,62);break
 case 29:follow(pack,3.1,.48,-.4,53);break
 case 30:side(-1);break
 case 31:rear();break
 case 32:convoy(aim,v,birds,-1.44,8.48,1.2,57);break
 case 33:convoy(aim,v,birds,4.12,3.25,.78-u,63);break
 case 34:side(-1);break
 case 35:convoy(aim,v,birds,6.5,4,-1.3,46);break
 case 36:follow(lead.clone().add(v(0,.35,0)),-4.28,.95,1.5,50);break
 case 37:rear();break
 case 38:back();break
 case 39:hands();break
 case 40:side(-1);break
 case 41:convoy(aim,v,birds,-4.2,3.74,-1.2,62);break
 case 42:follow(lead,.31,.52,-1.61,37);aim(v(0,2,trail),e.moon.position.clone().add(v(1,0,0)),36);break
 case 43:front();break
 case 44:rear();break
 case 45:case 55:hands();break
 case 56:front();break
 case 57:side(-1);break
 case 58:rear();break
 case 59:side(-1);break
 case 60:front();break
 case 61:convoy(aim,v,birds,-4.2,3.76,-1.1,61);break
 case 62:convoy(aim,v,birds,4.25,4,1.2,62);break
 case 63:front();break
 case 64:rear();break
 case 65:side(-1);break
 case 66:convoy(aim,v,birds,-7.4,2.12,1.51-u,45);break
 case 67:convoy(aim,v,birds,-6.7,3.7,-1.43,46);break
 case 68:follow(mid(),-2.45,.32,-1.23,39);break
 case 69:feet();break
 case 70:back();break
 case 71:front();break
 case 73:rear();break
 case 75:convoy(aim,v,birds,-6.7,3.88,-1.26,47);break
 case 76:convoy(aim,v,birds,6.94,1.99,1.45,47);break
 case 77:follow(lead,-4.55,.88,2.64,46);break
 case 78:follow(chest(K),-3.17,.23,1.36,52);break
 case 79:follow(chest(P),-3.14,.42,.39,52);break
 case 80:convoy(aim,v,birds,-6.6,3.52,2.16,51,1.1);break
 case 81:close(K,1.71,.51,43);break
 case 82:convoy(aim,v,birds,-6.55,3.4,1.74,58,2.17);break
 case 83:close(P,1.18,.76,42);break
 case 84:follow(mid().add(v(0,-.32,-1.23)),-3.04,1.98,4.34,50);break
 }
}

// Translate the last road pose into the market set, including the planted feet.
export function parkedAtNancha(T,birds,t,v){
 for(const [i,b] of birds.entries()){
  birdAt(T,b,355+t,[1,2,0][i],v)
  b.position.z-=end+9
  b.traverse(m=>{if(m.name==='Rêne')m.visible=false})
 }
}
