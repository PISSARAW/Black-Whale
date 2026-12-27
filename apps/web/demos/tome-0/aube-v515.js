import {bend} from './terrain.ts'
const cache=new WeakMap(),{PI,sin,cos}=Math
function props(T,world,t){
 const group=(p=world)=>{const a=new T.Group();p.add(a);return a}
 function mesh(p,g,c,x,y,z){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.89}))
  m.position.set(x,y,z);p.add(m);m.castShadow=true;return m
 }
 function oval(p,c,x,y,z,w,h,d){
  const m=mesh(p,new T.SphereGeometry(1,10,7),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function twig(p,c,x,y,z,r,h,angle){
  const m=mesh(p,new T.CylinderGeometry(r*.83,r,h,9),c,x,y,z);m.rotation.z=angle;return m
 }
 const leaves=[0xd34822,0xffbc22].map((c,i)=>{
  const leaf=group(),q=new T.Shape()
  q.moveTo(-.15,0);q.quadraticCurveTo(-.04,.135,.17,0);q.quadraticCurveTo(-.04,-.135,-.15,0)
  mesh(leaf,new T.ShapeGeometry(q),c,0,0,0).rotation.x=-PI/2
  twig(leaf,0xffdd97,-.02,.002,0,.0029,.35,PI/2)
  for(const d of [-1,1])for(let j=0;j<4;j++)twig(leaf,0xffda86,-.091+j*.052,.003,0,.0016,.061,PI/2).rotation.set(d*.88,0,PI/2,'YXZ')
  const wave=mesh(world,new T.RingGeometry(.98,1,50),0xb3e7d8,0,0,0)
  wave.rotation.x=-PI/2;wave.material.transparent=true;wave.material.depthWrite=false;wave.castShadow=false
  return {leaf,wave}
 })
 const window=group(),shutters=[];const bird=group(),wings=[],rabbit=group(),ears=[],logs=group()
 if(t<80){
  window.position.set(1.43,1.47,-3.05);window.rotation.y=PI/4+.11
  for(const d of [-1,1]){
   const hinge=group(window);hinge.position.x=d*.41;shutters.push(hinge)
   for(let i=0;i<4;i++)mesh(hinge,new T.BoxGeometry(.098,1.17,.052),i%2?0x31645d:0x366e68,-d*(i+.5)*.101,0,.079)
   for(const h of [-.38,.38])mesh(hinge,new T.BoxGeometry(.402,.053,.036),0xdda350,-d*.205,h,.12)
  }
  oval(bird,0x346170,0,0,0,.092,.1,.17);oval(bird,0xd78b40,0,-.02,.083,.08,.08,.11)
  oval(bird,0x264452,0,.093,.106,.086,.084,.085)
  oval(bird,0xffb937,0,.084,.205,.03,.021,.051)
  for(const d of [-1,1]){
   oval(bird,0x19191b,d*.073,.11,.14,.012,.014,.013)
   const w=group(bird);oval(w,0x345567,.148*d,0,-.016,.156,.024,.094);wings.push(w)
   oval(rabbit,0x241d1c,d*.076,.215,.217,.015,.017,.014)
   ears.push(oval(rabbit,0xbd8962,d*.04,.325,.125,.032,.129,.036))
  }
  oval(rabbit,0x955f40,0,.128,0,.134,.127,.21);oval(rabbit,0xc99465,0,.2,.16,.098,.101,.1)
  oval(rabbit,0xfff0cf,0,.151,-.194,.058,.06,.062)
  for(let j=0;j<3;j++){
   twig(logs,0x754432,0,j===2?.117:0,j===2?0:(j?1:-1)*.067,.07,.87,PI/2)
   for(const d of [-1,1])twig(logs,0xd2a36a,.436*d,j===2?.117:0,j===2?0:(j?1:-1)*.067,.06,.009,PI/2)
  }
  twig(world,0x553826,-2.61,3.98,3.5,.055,3.89,1.42)
  for(let i=0;i<12;i++)oval(world,0x7d913f,-2.4+i*.13,4.05+.14*sin(i),3.48+.12*cos(i),.155,.036,.079)
 }else if(t<115){
  for(let i=0;i<15;i++)oval(world,0x684528,-2.33+i*.16,.008,-.25+.075*sin(i*.59),.19,.042+.076*sin(i*.22),.117)
 }
 const pts=new T.BufferGeometry(),a=[]
 for(let i=0;i<240;i++)a.push(7*sin(i*379),2.65+2.55*cos(7*i),7*cos(i*91))
 pts.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const dust=new T.Points(pts,new T.PointsMaterial({color:0xffe6a3,size:.014,transparent:true,opacity:.58}))
 world.add(dust)
 return {window,shutters,bird,wings,rabbit,ears,leaves,logs,dust}
}
export function aube({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const all=[K,P],village=t<80,woods=t>=80&&t<115,river=t>=115,n=+record.ref.slice(-2)
 if(!cache.has(record)){
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,{rig,...props(T,world,t)})
 }
 const {rig,window,shutters,bird,wings,rabbit,ears,leaves,logs,dust}=cache.get(record)
 dust.position.set(.56*sin(t*.4),.15*cos(t*.85),.41*cos(.29*t))
 const walk=(a,k,c=.88)=>move(a,k,t,c,a===K||a===P?.103:.116)
 const kneel=hold(131,135,140,142),run=hold(40,41,46,48)+hold(86,88,93,96)+hold(142,144,148,150)+hold(163,164,168,170)
 if(village){
  bird.position.set(-1.54+3*s(7,11),3.97+.026*sin(5*t)+2.5*s(7,11),3.53-3*s(7,11))
  bird.rotation.y=.79+.35*sin(t*4)+1.4*s(6,7)
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.94*(1-s(6.7,7.3))+.92*sin(32*t)*s(6.7,7.3)))
  const hop=s(23,30);rabbit.visible=t<35
  rabbit.position.set(-1.94+3.9*hop,.02+.24*Math.abs(sin(PI*hop*9)),4.37+.68*sin(hop*PI))
  rabbit.rotation.y=1.1+.68*hop;ears.forEach((o,j)=>o.rotation.x=-.25+.32*sin(4*t+j))
  const woman=role('candidate')
  still(woman,2.02,-2.27,-2.46)
  for(const [j,side] of ['right','left'].entries()){
   const d=j?1:-1,q=s(10.43+j*.34,12.76+j*.33)
   shutters[j].rotation.y=d*1.98*q
   const target=shutters[j].localToWorld(v(-d*.33,-.1,.135))
   reach(woman,side,target,hold(9.7,10.48,12.69,13.71))
  }
  const elder=role("lukso-elder");shift(elder,v(0,.01-sole(elder.feet),0))
  const child=role('enfant-clan'),cadet=role('cadet-clan'),carrier=role('villageois-boucles')
  walk(child,[[0,-2.26,1.3,0],[20.2,-2.26,1.3,0],[25,-1.93,4.52,1.03],[31,1.66,4.56,1.7],[35,1.98,4.15,1.43],[40,1.98,4.15,2.93],[47,1.72,3.97,3.4]],.71)
  walk(cadet,[[0,-2.91,1.38,0],[23,-2.91,1.38,0],[27,-1.83,3.69,1.02],[29,-.45,4.24,1.53],[32,1.09,3.45,1.33],[36,1.16,3.35,1.33],[39,1.16,3.35,2.88],[44,1.21,1.9,2.41]],.76)
  walk(carrier,[[0,2.73,-.34,0],[13,2.73,-.34,0],[21,2.64,3.13,.14],[58,2.64,3.13,-1.42],[64,1.42,3.09,-1.52],[69,-1.81,3.64,-1.59],[74,-2.58,3.74,-1.59]])
  logs.position.copy(carrier.b.localToWorld(v(0,.02,.28)));logs.rotation.y=carrier.o.rotation.y
  for(const [j,k] of ['left','right'].entries())reach(carrier,k,logs.localToWorld(v(j?.23:-.23,0,0)),1)
  for(const [i,o] of world.children.filter(o=>o.userData.role).entries()){
   const a=role(o.userData.role)
   if(a&&a!==child&&a!==cadet&&a!==carrier&&!all.includes(a))shift(a,v(0,Math.max(0,.004-sole(a.feet)),0))
   if(!a||a===woman||all.includes(a)||a===carrier||a===child||a===cadet)continue
   save(a.h);a.h.rotation.y+=.21*sin(t*.89+i*3)+.3*beat(58+i*.5,63+i*.5,68+i*.5)
   a.h.rotation.x+=.05*cos(t*2+i)+.12*beat(32,34,36)
   const j=joint(a,'elbow-right')
   if(j){save(j);j.rotation.x-=.15+.13*cos(t*2+i)+.63*beat(62,65,68)}
  }
  walk(K,[[0,-.66,-1.45,.09],[39,-.66,-1.45,.09],[44,-.15,1.61,.12],[48,.54,3.19,-1.1],[55,.54,3.19,-1.1],[59,.54,3.19,.07],[63,.58,3.9,.05],[68,.65,4.97,0],[73,.55,6.45,.1],[80,.46,9.35,0]],.78)
  walk(P,[[0,-.6,3.61,.91],[43,-.6,3.61,.91],[48,-.6,3.61,1.89],[54,-.6,3.61,1.89],[58,-.6,3.61,0],[65,-.48,4.97,-.48],[70,-.58,6.12,0],[80,-.48,9.73,0]])
 }else if(woods){
  walk(K,[[80,.51,-6,.05],[85,.31,-3.43,-.25],[89,-.59,-.76,-.07],[91,-.57,.21,.03],[95,-.41,1.41,.63],[98,-.41,1.41,1.04],[104,-.41,1.41,1.04],[106,-.41,1.41,.21],[115,-.04,6.31,0]],.77)
  walk(P,[[80,-.43,-5.65,0],[83,-.63,-3.38,.54],[86,.7,-1.12,.19],[93,.84,1.4,.03],[96,.76,2.41,-.97],[99,.76,2.41,-2.13],[104,.76,2.41,-2.13],[107,.76,2.41,0],[115,.86,6.85,0]],.86)
  shift(K,v(0,.15*beat(89,90.13,91.46),0))
 }else{
  walk(K,[[115,-4.01,-2.96,1.25],[120,-3.37,-2.69,1.22],[131,-3.37,-2.69,1.47],[135,-3.11,-2.61,1.56],[141,-3.11,-2.61,1.56],[143,-3.41,-2.47,.07],[148,-2.89,-1.02,.61],[153,-2.58,-.47,1.31],[162,-2.58,-.47,1.31],[165,-2.42,.09,.21],[170,-2.05,1.27,1.19],[181,-2.05,1.27,1.19],[187,-2.05,1.27,2.13],[197,-2.05,1.27,.64],[208,-2.05,1.27,.32],[215,-2.95,1.51,-2.9],[216,-2.95,1.51,-2.9]],.78)
  walk(P,[[115,-3.84,-1.63,1.74],[120,-3.05,-1.53,1.88],[131,-3.05,-1.53,1.58],[135,-2.94,-1.56,1.55],[141,-2.94,-1.56,1.55],[144,-2.91,-.84,.46],[149,-2.11,.34,.64],[154,-1.98,.63,1.4],[162,-1.98,.63,1.35],[170,-1.56,2.19,1.08],[182,-1.56,2.19,1.08],[188,-1.56,2.19,3.62],[195,-1.56,2.19,3.62],[199,-1.56,2.19,5.92],[210,-1.56,2.19,6.21],[215,-2.02,1.38,3.503],[216,-2.02,1.38,3.503]],.85)
 }
 for(const a of all){
  const k=a===K,d=k?1:-1
  if(kneel){
   for(const side of ['left','right'])for(const [part,x] of [['hip',-1.42],['knee',2.45],['foot',-1.03]]){
    const j=joint(a,part+'-'+side);limb(a,part+'-'+side,j.rotation.x*(1-kneel)+x*kneel,d*(side==='right'?1:-1)*.045*kneel)
   }
   shift(a,v(0,.012-sole(a.feet),0))
  }
  const glance=hold(61,62,65,67)+hold(80,82,84,86)+hold(126,127,129,130)+hold(151,152,154,155)
  const nod=beat(51,52,53)+beat(103,104,105)+beat(137,138,139)+beat(170,171,172)
  const down=hold(35,38,44,47)+hold(115,119,125,127)+hold(131,133,173,179)
  a.b.rotation.x+=.16*run+.66*kneel+.05*nod+.04*down
  a.h.rotation.x+=.32*down+.14*nod+.038*sin(2*t+d)-.11*run-.14*hold(183,188,198,202)
  a.h.rotation.y+=-.48*d*glance+.081*sin(t+d)+.34*d*hold(64,66,69,71)
  a.h.rotation.z+=.052*cos(2*t+d)+.14*d*beat(47,51,54)
  face(a,{shut:blink(t-((t+(k?0:1.6))%4.36)+.58),lid:1+.16*run-.14*down+.11*beat(159,162,165),x:.41*sin(1.37*t+d)-.54*d*glance,y:-.54*down,slant:.15*run,asym:.48*sin(.98*t+d),up:.66*nod+.57*run})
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
 const gesture=(a,side,x,y,z,w)=>{if(w>0)reach(a,side,a.b.localToWorld(v(x,y,z)),w)}
 gesture(K,'right',.32,.42+.09*cos(t*7),.26,hold(63,64,66,67)+hold(166,168,170,171))
 gesture(P,'left',-.32,.38+.1*cos(t*6),.21,hold(64,65,66,67)+hold(157,158,159,160))
 gesture(K,'left',-.42,.09,.24,hold(97,99,100,101)+hold(153,154,156,157))
 gesture(P,'right',.31,.1,.38,hold(102,103,105,106)+hold(149,151,152,153)+hold(191,192,194,195))
 for(const [j,{leaf,wave}] of leaves.entries()){
  const a=j?P:K,side=j?'left':'right',grip=hold(j?34:39,j?36:40,139.2,140.6)
  gesture(a,side,j?-.21:.22,.03+.18*hold(120,122,128,131)-.36*kneel,.27+.21*kneel,grip)
  const p=hand(a,side).add(v(.024,.035,.024)),turn=hold(149,151,160,163)
  const z=j?-1.56+2.01*s(139,160)+.75*s(160,172)+5.7*s(172,212):-2.61+2.25*s(139,151)+.19*turn*sin(t*1.72)+2*s(159,168)+6.24*s(168,209)
  const x=bend(z)+(j?.26:-.43)+.13*sin(t*.76+j)+(!j?.21*turn*cos(t*1.72):0)
  const float=v(x-(j?1.67:.89)*(1-s(139.55,144)),-.022+.004*cos(t*4),z)
  leaf.position.copy(p).lerp(float,s(139.16,139.95));leaf.visible=t>=(j?34:39)
  leaf.rotation.set(.22*sin(2*t)*(1-s(139,141)),.26*sin(t*1.34)+j*.34+(j?0:PI*4*s(150,162)),-.42*(1-s(135,138)))
  const f=(t*1.17+j*.5)%1
  wave.visible=t>=140;wave.position.copy(float);wave.position.y-=.005
  wave.scale.setScalar(.12+.26*f);wave.material.opacity=.56*(1-f)
 }
 const cam=(x,y,z,at,f=39)=>aim(v(x,y,z),at,f)
 const pair=()=>head(K).lerp(head(P),.5).add(v(0,-.17,0))
 const follow=(a,x,y,z,f=38)=>aim(a.clone().add(v(x,y,z)),a,f)
 const close=(a,x,z,f=36)=>follow(head(a).add(v(0,-.07,0)),x*(1-.09*u),.09,z*(1-.09*u),f)
 const L=()=>leaves[0].leaf.position.clone(),Y=()=>leaves[1].leaf.position.clone()
 const together=()=>L().lerp(Y(),.5)
 switch(n){
 case 0:cam(1.7-u*1.7,11.8-u*3,9-u*1.1,v(0,1.65,-1),48);break
 case 1:cam(-.71,4.32,4.69,v(-1.54+u*.36,4.07+1.23*s(7,10),3.49),33);break
 case 2:cam(3.43-.12*u,1.97,-1.52+.22*u,v(1.54,1.47,-2.99),38);break
 case 3:follow(chest(role('villageois-boucles')),-.64,.42,2.05,43);break
 case 4:cam(-.13,.53,5.61,v(-1.82+1.12*u,.43,3.79),43);break
 case 5:follow(rabbit.position.clone().add(v(0,.41,0)),.4,.51,2.83,48);break
 case 6:close(role('ancien-barbe'),1.43,-.42,39);break
 case 7:follow(Y(),.52,.83,.44,37);break
 case 8:close(P,1.46,.69);break
 case 9:cam(.02,1.73,6.33,pair(),44);break
 case 10:close(P,1.36,-.12);break
 case 11:close(K,-1.17,.77);break
 case 12:case 14:case 16:follow(pair(),.49, .41,3.06,43);break
 case 13:cam(-1.42,3.66,6.06,v(.21,1,3.86),51);break
 case 15:follow(pair(),1.06,1.17,-2.91,43);break
 case 17:follow(pair(),.27,2.77,3.28,49);break
 case 18:follow(pair(),2.13,3.54,1.56,44);break
 case 19:cam(-2.04,.46,.91+u*.53,v(-.45,.31,-.68+u*1.35),41);break
 case 20:cam(2.07,1.7,4.27,pair(),45);break
 case 21:close(K,1.17,.76);break
 case 22:close(P,-.85,-1.01);break
 case 23:follow(pair(),.24,.61,2.91,43);break
 case 24:follow(pair(),1.27,.96,-3.15,44);break
 case 25:cam(.45,2.32,-.74,pair(),42);break
 case 26:follow(together(),1.06,.69,.38,46);break
 case 27:close(P,1.22,-.46);break
 case 28:close(K,1.19,.54);break
 case 29:cam(-.97,1.58,-2.19,pair(),46);break
 case 30:follow(pair(),1.73,.37,.31,49);break
 case 31:follow(together(),.94,.76,.19,49);break
 case 32:follow(together(),.4,2.53,.47,46);break
 case 33:follow(pair(),2.73,.34,1.21,45);break
 case 34:cam(-.91,5.27,-.12,v(-1.7,0,-.69),46);break
 case 35:close(P,1.18,-.49);break
 case 36:follow(L(),.16,.85,.39,36);break
 case 37:close(P,1.14,-.27);break
 case 38:follow(together(),.19,1.92,.59,42);break
 case 39:follow(L(),.27,1.56,.63,44);break
 case 40:follow(pair(),2.83,.41,.83,43);break
 case 41:cam(1.94-.72*u,3.18+.95*u,4.2,v(-.54,.81,1.83+.23*u),53);break
 case 42:follow(pair(),2.69,.13,1.11,38);break
 case 43:follow(L(),.24,.71,.86,39);break
 case 44:close(K,1.13,-.37);break
 case 45:follow(pair(),2.68,.22,.71,38);break
 case 46:close(P,.12,-.94);break
 case 47:follow(together(),.46,2.32,-1.3,45);break
 case 48:cam(-4.92+.48*u,1.63,2.49-.55*u,v(-1.57,.96,1.92),36);break
 case 49:follow(L(),-.19,1.12,-1.86,37);break
 case 50:cam(1.13-.66*u,3.47-.43*u,4.6,v(-3.21,.74,-1.48),49);break
 }
}
