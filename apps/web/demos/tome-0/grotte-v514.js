import {printPage} from './gravures-v524.js'
import {dinoHunter} from './memories.ts'
const cache=new WeakMap(),{PI,sin,cos}=Math
function props(T,world,inside,chapter){
 const group=(p=world)=>{const a=new T.Group();p.add(a);return a}
 function box(p,c,x,y,z,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}))
  p.add(m);m.position.set(x,y,z);m.castShadow=true;return m
 }
 function ball(p,c,x,y,z,r){
  const m=new T.Mesh(new T.SphereGeometry(r,16,12),new T.MeshStandardMaterial({color:c}))
  p.add(m);m.position.set(x,y,z);return m
 }
 function page(p,x,w,h,title,lines){
  const c=document.createElement('canvas');c.width=768;c.height=960
  const g=c.getContext('2d');g.fillStyle='#ffefcc';g.fillRect(0,0,768,960)
  g.strokeStyle='#b59462';g.lineWidth=5;g.strokeRect(29,29,710,902)
  g.fillStyle='#963925';g.font='bold 56px Georgia';g.fillText(title,66,136)
  g.fillStyle='#203c47';g.font='italic 43px Georgia'
  lines.forEach((a,i)=>g.fillText(a,66,247+86*i,636))
  if(p===spread)printPage(g,chapter+(x>0?1:0))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=box(p,0xffffff,x,.023,0,w,.004,h);m.material.map=map
 }
 const cup=group(),fruit=group(),novel=group(),spread=group(),note=group(),dict=group(),band=group()
 ball(cup,0x337e82,0,0,0,.076);box(cup,0x387675,0,.071,0,.059,.055,.059)
 ball(fruit,0xc44a34,0,0,0,.057);box(fruit,0x58372a,0,.055,0,.008,.038,.007)
 box(band,0xffefd6,0,0,0,.154,.132,.16)
 novel.add(dinoHunter())
 box(spread,0x97452d,0,0,0,.47,.038,.307)
 page(spread,-.116,.224,.299,'DINO HUNTER',['La nuit tomba.','Le chasseur s’arrêta.'])
 page(spread,.116,.224,.299,'Le col',['Derrière lui, des pas !','Il fit encore un pas.'])
 box(dict,0x265f62,0,0,0,.24,.04,.29)
 page(dict,0,.22,.266,'Dictionary',['water      ·      eau','book        ·      livre','friend      ·      ami','road        ·      route','forest      ·      forêt','wind       ·      vent','hunter    ·      chasseur'])
 page(note,0,.33,.41,'Dear friends,',["My leg’s better.","It’s time I got back","on the road. Keep the book.","Soon you’ll be able to","read it without me.","Thanks for everything.","             Sheila"])
 const lamp=group(),light=new T.PointLight(0xffbb60,0,5)
 if(inside){
  box(world,0x974735,0,.002,-1.56,3.54,.02,2.38)
  for(const d of [-1,1]){
   for(let i=0;i<3;i++)box(world,i%2?0x303a43:0xd9a356,0,.014,-1.56+d*(.94+.08*i),3.54,.004,.046)
   for(let j=0;j<26;j++)box(world,0xedd7b0,d*1.81,.01,-2.67+.09*j,.12,.016,.028)
  }
  lamp.position.set(1.34,.014,-2.19)
  for(const h of [.047,.443])box(lamp,0x35312c,0,h,0,.24,.08,.24)
  for(const x of [-.09,.09])for(const z of [-.09,.09])box(lamp,0x553933,x,.244,z,.022,.38,.022)
  box(lamp,0xffe6a3,0,.239,0,.164,.338,.164).material.emissive.setHex(0xf69333)
  light.position.set(-.26,.68,.15);lamp.add(light)
  for(let j=0;j<5;j++)ball(world,j%2?0xbf5130:0xea9d45,-1.34+.13*(j%3),.08,-2.1-.14*Math.floor(j/3),.07)
 }
 return {lamp,light,fruit,cup,novel,spread,note,dict,band}
}
export function grotte({T,world,record,u,K,P,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const S=role('sheila'),all=[S,K,P].filter(Boolean),inside=t>=120&&t<411&&(t<145||t>=155)
 if(!cache.has(record)){
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,{rig,...props(T,world,inside,t<225?0:t<295?2:t<370?4:6)})
 }
 const {rig,lamp,light,fruit,cup,novel,spread,note,dict,band}=cache.get(record)
 const walk=(a,k,c=.9)=>move(a,k,t,c,a===S?.12:.103)
 const hip=a=>pos(joint(a,'hip-left')).lerp(pos(joint(a,'hip-right')),.5)
 function lower(a,k,x,z,lean=0){
  if(k<=0)return
  const before=hip(a)
  for(const [i,d] of ['left','right'].entries()){
   const leg=(name,to,roll=0)=>{const j=joint(a,name+'-'+d);limb(a,name+'-'+d,j.rotation.x*(1-k)+k*to,(i?1:-1)*roll*k)}
   leg('hip',a===S?-1.49:-1.85,.13);leg('knee',a===S?(i?.37:.79):1.31);leg('foot',-.18)
  }
  a.o.rotation.order='YXZ';a.o.rotation.z=lean
  shift(a,before.lerp(v(x,.19,z),k).sub(hip(a)))
  // Solve the leg angle at the seated hip, keeping each sole above the mat.
  for(const side of ['left','right']){
   const leg=joint(a,'hip-'+side),foot=joint(a,'foot-'+side),floor=.012+(inside?.014:0)*k
   if(sole([foot])>=floor)continue
   let lo=leg.rotation.x-1.22,hi=leg.rotation.x
   for(let j=0;j<12;j++){
    leg.rotation.x=(lo+hi)*.5
    if(sole([foot])<floor)hi=leg.rotation.x
    else lo=leg.rotation.x
   }
   leg.rotation.x=lo
  }
  shift(a,v(0,Math.max(0,.01-sole(a.feet)),0))
 }
 const empty=t>=370,visit=t<225?155:t<249?225:t<370?249:370
 const pain=beat(9,12,16)+beat(235.4,237.4,241)
 if(t<120){
  walk(S,[[0,-4.88,record.opening?-5.16:-5.78,.07],[4,-4.84,-4.93,.16],[6,-4.84,-4.93,.16],[11,-4.67,-3.76,.25],[12,-4.64,-3.64,.27]],1.26)
  lower(S,s(11.45,13.43),-4.64,-3.64,1.31*hold(12.32,13.64,50,62))
  if(t>=11.4&&t<15){
   const skirt=S.o.getObjectByName('sheera-skirt')
   if(skirt){
    const g=skirt.geometry
    const base=g.userData.rest??=g.attributes.position.array.slice()
    const attr=g.attributes.position
    const flex=s(11.4,12.5)
    for(let i=0;i<attr.count;i++){
     const y=base[3*i+1],z=base[3*i+2]
     const front=Math.max(0,Math.min(1,(z+.04)/.16))
     const hem=Math.max(0,(.185-y)/.435)
     attr.setXYZ(i,base[3*i]*(1+.12*flex*hem),y+.24*flex*hem*front,z+flex*hem*(.13+.28*front))
    }
    attr.needsUpdate=true;g.computeVertexNormals()
   }
  }
  S.b.rotation.x+=.22*(1-s(11,14))+.14*pain+.05*sin(5*t)*(1-s(12,14))
  if(K){
   walk(K,[[15,-3.31,.53,.47],[16.9,-3.04,1.06,.47],[18,-3.04,1.06,.47],[19.8,-3.04,1.06,1.44],[24.8,-3.04,1.06,1.44],[27.6,-3.04,1.06,3.47],[34,-4.68,-1.46,3.673],[40,-5.21,-2.67,3.093],[44,-5.23,-2.94,2.843]],.84)
   walk(P,[[15,-2.25,.84,.48],[16,-2.06,1.19,.48],[16.6,-2.06,1.19,.48],[18,-2.06,1.19,-1.18],[23,-2.06,1.19,-1.18],[26.5,-2.06,1.19,-2.72],[32,-3.18,-.34,-2.67],[36,-3.82,-1.99,-2.66],[45,-4,-3.31,-1.94],[80,-4,-3.31,-1.94],[82,-4,-3.31,.65],[84,-3.45,-2.67,.65],[85,-3.45,-2.67,-2.24],[87,-4,-3.31,-1.94]],.93)
   lower(K,s(43,45),-5.23,-2.94)
   lower(P,hold(45,47,80,81)+s(86.7,87.6),-4,-3.31)
  }
 }else if(!inside){
  for(const a of [K,P]){
   const d=a===K?-1:1
   walk(a,t<155?[[145,.48*d,-2,0],[149,.48*d,-.3,0],[151,.48*d,-.3,-.48*d],[155,.48*d,1.96,0]]:
    [[411,.45*d,-1,0],[412,.45*d,-.7,0],[415,d*(a===K?.54:2.1),a===K?2.45:.08,a===K?0:1.41]],a===K?.74:.93)
  }
 }else{
  if(S){
   still(S,0,-2.23,-.1)
   lower(S,1-hold(230,233,236,237.75),0,-2.23,.27*pain)
  }
  for(const a of [K,P]){
   const d=a===K?-1:1,arr=t>=155&&!(t>=321.75&&t<370)
   const z=empty?-1.71:-1.14,x=empty?.52:.74
   if(arr)walk(a,[[visit,.53*d,2.72+d*.24,-d*3.1],[visit+5,.67*d,.12,-d*2.97],[visit+8,x*d,z,-d*2.49],[visit+10,x*d,z,-d*2.37],[381,x*d,z,-d*2.37],[385,d*(d<0?1.26:.39),d<0?-3.31:-2.06,d<0?-2.8:-1.6],[388,d*(d<0?1.26:.39),d<0?-3.31:-2.06,d<0?-4.89:-1.21],[392,x*d,z,d<0?-5.34:-.97]],a===K?.85:.95)
   else still(a,x*d,z,-d*2.37)
   lower(a,empty?s(a===P?385:392,a===P?386.4:393.4):arr?s(visit+8,visit+9.4):1,x*d,empty&&a===P?-2.06:z)
  }
 }
 const play=hold(322,326,349,352),read=hold(193,198,225,226)+hold(256,260,281,283)+hold(351,355,370,371)+s(401,404)
 for(const a of all){
  const d=a===K?-1:a===P?1:0,r=a===S?0:a===K?1:2
  const nod=beat(47+r,48+r,49+r)+beat(110+r,111+r,112+r)+beat(181+r,183+r,185+r)+beat(240+r,241+r,242+r)+beat(359+r,360+r,362+r)
  const glance=hold(17,18,24,26)+hold(60,61,63,64)+hold(76,77,80,81)+hold(107,108,110,111)+hold(149,150,151,152)+hold(212,213,218,219)+hold(327,329,331,332)+hold(385,387,390,392)
  const bow=a===S?.12+.11*read+.15*pain:.34*hold(38,42,59,65)+.18*read+.19*hold(385,389,402,404)
  a.b.rotation.x+=.021*sin(2.6*t+r)+bow*.49+.084*nod-.12*play*cos(t*2+r)
  a.b.rotation.z+=.027*sin(1.46*t+r)+.06*play*sin(t*2+r)
  a.h.rotation.x+=bow-.095+.105*nod+.04*sin(t*2.4+r)-.1*play
  a.h.rotation.y+=a===S?.32*sin(.68*t)+.18*hold(100,102,108,110):d*(.08+.46*glance)+.045*sin(t*1.9+r)
  if(a===S){const guard=hold(264.6,265.4,267.9,268.85)+hold(340,340.8,342.5,343.6),child=hold(269,269.52,271.2,272.6);a.h.rotation.x+=.145*guard-.13*child;a.h.rotation.y+=.21*guard-.27*child;a.b.rotation.x+=.08*guard-.05*child}
  if(t>=15&&t<28&&a!==S)a.h.rotation.y=(a===P?-.52*hold(15.8,16.75,17.4,18.3)-.33*hold(22,23,25,26.6):.42*hold(17.2,18,18.7,20)+.36*hold(24.4,25.3,26,27.5))
  a.h.rotation.z+=.054*cos(t*1.74+r)+.13*play*sin(2*t+r)
  face(a,{shut:Math.max(blink(t-((t+r*.9)%4.21)+.53),a===S?hold(12,13,46,51):0),lid:1-.23*read+.13*play-(a===S?.31*pain:0),x:t<28?(a===P?-.63*hold(15.5,16.3,17.3,18.2):.65*hold(17,17.5,18.4,19.5)):.24*sin(t*1.32+r),y:-.8*bow,slant:.18*pain-.12*play+(a===S?.38*hold(265,265.4,268,268.9)-.31*hold(269,269.5,271.2,272.6):0),up:.48*glance+.46*play,asym:.48*sin(t+r)})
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
 const put=(o,p,show)=>{o.position.copy(p);o.visible=!!show}
 const grab=(a,side,p,w=1)=>{if(a&&w>0)reach(a,side,p,Math.min(w,1))}
 const local=(a,x,y,z)=>a.b.localToWorld(v(x,y,z))
 lamp.visible=!empty;light.intensity=(1.1+.055*sin(11*t))*(1+1.35*hold(249,257,365,370))
 const drink=hold(88,89.8,91.4,94)
 put(cup,v(-4.18,.63,-3.04),t>=84&&t<120)
 if(cup.visible){
  cup.position.copy(local(P,-.18,.1,.28)).lerp(v(-4.39,.68,-3.31),s(86,88)).lerp(S.h.localToWorld(v(.018,-.133,.246)),drink).lerp(v(-4.18,.08,-3.02),s(93,96))
  cup.rotation.x=-.96*drink;grab(P,'left',cup.position,hold(84,84.6,88,89));grab(S,'right',cup.position.clone().add(v(.061,-.018,.012)),hold(86,88,96,97))
 }
 put(fruit,K?local(K,.19,.09,.26):v(),K&&(t>=73&&t<77||t>=145&&t<165||t>=225&&t<231))
 if(fruit.visible)grab(K,'right',fruit.position,hold(73,73.64,76.4,77)+hold(144,145,164,165)+hold(224,225,230,231))
 if(S&&t<120){
  grab(S,'left',local(S,-.28,-.29,.21),hold(-2,0,9,10))
  grab(S,'left',v(-5.08,.09,-3.32),hold(11,13,56,62))
  grab(S,'right',S.h.localToWorld(v(.04,-.14,.21)),hold(66,69,72,74)+hold(76,77,79,80))
  grab(S,'right',local(S,.06,.24,.18),hold(96,98,100,101))
  grab(K,'right',head(S).add(v(.12,-.12,.13)),hold(45,47,50,52))
  grab(K,'left',K&&t>=15?head(P):v(),hold(106,108,109,111))
  if(K)grab(K,'right',local(K,.14,.23,.315),hold(113,115,116,118))
 }
 put(band,S?pos(joint(S,'knee-right')).add(v(0,-.035,.04)):v(),inside&&S)
 if(inside&&S){
  grab(P,'right',band.position.clone().add(v(.055,.078,.02)),hold(123,128,134,137)+hold(235,237,241,245))
  grab(K,'left',band.position.clone().add(v(-.12,.071,0)),hold(125,130,137,139))
  grab(S,'right',band.position.clone().add(v(0,.08,-.06)),hold(120,122,126,129)+hold(233,236,242,246))
 }
 const open=t>=194&&t<225||t>=257&&t<281.9||t>=321.75&&t<370||t>=403
 const center=v(0,.51,-1.66)
 put(novel,v(-.53,.022,-2.16).lerp(v(-.14,.59,-1.86),s(169,175)).lerp(v(-.48,.5,-1.51),s(177,183)).lerp(center,s(188,194)),inside&&!open)
 if(t>=281)novel.position.copy(empty?v(-.24,.023,-1.98).lerp(v(0,.54,-1.36),s(401,403)):center)
 if(t>=225&&t<257)novel.position.set(-.49,.023,-1.75)
 if(t>=257&&t<260)spread.position.copy(v(-.49,.04,-1.75).lerp(center,s(257,260)))
 novel.rotation.x=.64*hold(171,174,181,185)
 put(spread,empty?v(0,.54,-1.36):t>=225&&t<260?v(-.49,.04,-1.75).lerp(center,s(257,260)):center,open)
 spread.rotation.x=empty?-.31:.23+.05*sin(2*t);spread.rotation.y=empty?0:PI
 put(dict,v(.36,.035,-1.98),inside&&t>=194&&t<249)
 put(note,v(.12,.001,-1.85).lerp(v(.11,.68,-1.74),s(386,390)).lerp(v(.58,.005,-1.14),s(400,403)),empty&&inside)
 note.rotation.x=.87*hold(386,390,400,403)
 if(inside){
  const b=open?spread:novel
  for(const [a,d] of [[K,-1],[P,1]]){
   const point=b.position.clone().add(v(d*(open?.242:.09),open?-.018:.043,0))
   grab(a,d<0?'left':'right',point,hold(d<0?179:192,d<0?183:195,224,225)+hold(257,260,293,295)+hold(322,324,369,370)+s(401,404))
   grab(a,d<0?'right':'left',local(a,-.42*d,.45+.12*cos(5*t),.31),d<0?hold(325,326,328,329)+hold(335,337,339,341):hold(342,344,345,347))
  }
  if(S){
   grab(S,'left',b.position.clone().add(v(open?-.215:-.106,open?-.045:.02,open?-.128:-.09)),hold(166,169,187,190)+hold(257,261,283,284)+hold(350,352,368,370))
   grab(S,'right',b.position.clone().add(v(.12,.038,-.06)),hold(171,174,181,183)+hold(206,208,211,213)+hold(279,281,283,284))
   grab(S,'right',local(S,.38,.53+.11*sin(t*4),.28),hold(261,263,269,270)+hold(331,333,341,344))
  }
  grab(P,'right',note.position.clone().add(v(.154,-.035,0)),hold(385,387,402,403))
  if(note.visible)note.position.lerp(hand(P,'right').add(v(-.149,.035,0)),hold(386.5,387.2,401.3,402.8))
 }
 const n=Number(record.ref.split('-')[1])
 const cam=(x,y,z,at,f=39)=>aim(v(x,y,z),at,f)
 const close=(a,w=1.32,dy=-.09)=>{
  const at=head(a).add(v(0,dy,0)),yaw=a.o.rotation.y+.29*cos(n*2)
  aim(at.clone().add(v(sin(yaw),.08,cos(yaw)).multiplyScalar(w*(1-.09*u))),at,35)
 }
 const detail=(p,h=.94,z=.24)=>aim(p.clone().add(v(.01,h,z)),p,34)
 const pair=()=>head(K).lerp(head(P),.5).add(v(0,-.12,0))
 if(t<15){
  if(n===0)cam(-3.9-.45*u,1.3,-.93,v(-4.85,1,-5),37)
  if(n===1)close(S,1.55)
  if(n===2)cam(-3.25,.25,-2.53,hip(S).add(v(0,-.36,0)),34)
  if(n===3)cam(-4.96,.79,-.56,hip(S).add(v(-.28,.19,0)),45)
 }else if(t<120){
  if(n===4)cam(-1.84,1.29,3.01,pair(),41)
  else if(n===11)cam(-6.37,1.22,-3.9,head(S).add(v(0,-.045,0)),36)
  else if(n===21)cam(-2.16,1.19,-1.34,v(-3.68,1,-2.91),44)
  else if(n===13)cam(-5.41,1.19,-3.79,head(K).add(v(0,-.07,0)),35)
  else if(n===27||n===29)cam(-5.28,1.24,-4.02,head(K).add(v(0,-.1,0)),36)
  else if(n===6)cam(-2.51-.25*u,1.34,.08-.3*u,head(P).add(v(0,-.08,0)),36)
  else if([4,14,21,28].includes(n))close(P)
  else if([5,12,13,18,19,25,27,29].includes(n))close(K)
  else if(n===23)aim(head(S).add(v(.91,.34,1.29)),head(S).add(v(.08,-.14,.08)),36)
  else if([11,16,17,24,26,30].includes(n))close(S,1.43)
  else if(n===7||n===8)aim(pair().add(v(n===7?1.12:-.61,.3,n===7?2.45:-2.09)),pair(),43)
  else if(n===9||n===10)cam(-6.43,2.4,-5.51,v(-4.52,.68,-2.65),52)
  else if(n===22)aim(cup.position.clone().add(v(.54,.42,1.17)),cup.position.clone().add(v(0,.02,0)),36)
  else cam(-4.6+.34*u,1.76,-.68,v(-4.69,.67,-3.37),43)
 }else if(!inside){
  aim(pair().add(v(.3,1,t>=411?4.8:3.1)),pair().add(v(0,-.25,0)),45)
 }else if([39,55,61,89].includes(n)){
  cam(.03,1.32,-1.81,pair().add(v(0,-.17,0)),37)
 }else if([49,67,84,97].includes(n)){
  const at=spread.localToWorld(v(0,.026,0))
  const eye=spread.localToWorld(v(0,.543-.025*u,empty?.292:.237))
  aim(eye,at,34)
 }
 else if(n===65||n===66)aim(head(S).add(v(n===65?.42:-.42,.09,1.31)),head(S).add(v(0,-.076,0)),34)
 else if([31,43,46,50,54,64,69,71,73,76,79,81,83,87,88].includes(n))close(S,n===73?1.03:1.55)
 else if([70,72,85].includes(n))aim(head(K).add(v(.41,.084,-.81)),head(K).add(v(0,-.045,0)),34)
 else if([65,68,86].includes(n))aim(head(P).add(v(-.45,.09,-.78)),head(P).add(v(0,-.043,0)),35)
 else if([77,80].includes(n))aim(head(K).add(v(.68,.16,-.87)),head(K).add(v(.13,-.045,0)),37)
 else if([36,45,48,52,91].includes(n))close(K)
 else if(n===98)close(K,1.13)
 else if([33,40,49,53,59,65,78,82,86].includes(n))close(P,1.02)
 else if(n===32||n===34)aim(band.position.clone().add(v(n===32?.18:-.14,.91,.23)),band.position.clone().add(v(-.05,.03,0)),39)
 else if(n===58)cam(.03,1.19,-1.19,head(S).add(v(0,-.09,0)),38)
 else if(n===92)cam(-.61,1.26,-2.85,head(P).add(v(0,-.1,0)),36)
 else if(n===93)cam(-.68,1.09,-1.26,head(P).add(v(0,-.17,0)),41)
 else if(n===42||n===44)detail(novel.position,.95,.49)
 else if(n===47)detail(dict.position,.61-.025*u,.085)
 else if(n===94||n===95)detail(note.position,.58,.7)
 else if(n===97)detail(spread.position,1.02,.16)
 
 else if(n===67)cam(.38+u*.32,.43,3.55+1.17*u,v(0,.29,7),43)

 else if(n===90)cam(0,1.48,.58,v(0,.46,-2.31),46)
 else if(n===96)cam(.84,.72,.74,v(0,.41,-2.31),38)
 else cam([56,62,63].includes(n)?.07:n%2?1.19-.53*u:-1.22+.56*u,1.54+.15*sin(u*PI),1.27,v(0,n===56||n===57?.98:.64,-1.68),43)
}
