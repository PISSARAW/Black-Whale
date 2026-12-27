const cache=new WeakMap()
const {sin,cos,PI}=Math
export function magasin({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,shift,pin,sole,smooth,t,s,beat,joint,hold,blink,face,reach,move,head,hand,chest,still,shot}){
 const B=role('bretelles'),R=role('fourrure'),W=role('temoin'),H=role('accompagnatrice'),A=role('aide-lunettes'),C=role('aide-moustache'),G=role('aide-tablier'),D=role('aide-chale')
 const all=[K,P,L,B,R,W,H,A,C,G,D]
 if(!cache.has(record)){
  const group=new T.Group();world.add(group)
  const mesh=(geo,color,parent=group)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}));parent.add(m);m.castShadow=true;return m}
  const jar=world.getObjectByName('Bocal de pièces'),cart=world.getObjectByName('Grand magasin · chariot et vitrines')
  const coins=Array.from({length:24},(_,i)=>mesh(new T.CylinderGeometry(.026,.026,.004,20),i%2?0xd4a03e:0xf9cd66))
  const list=mesh(new T.BoxGeometry(.145,.213,.004),0xfff0ce)
  for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.105-.012*(i%3),.005,.006),0x6a4e38,list).position.set(-.008,.065-.023*i,0)
  const stain=mesh(new T.SphereGeometry(1,12,8),0xf3bd93,L.b)
  stain.position.set(-.095,.055,.145)
  const cone=mesh(new T.CylinderGeometry(.045,.009,.134,12),0xc48143)
  mesh(new T.SphereGeometry(.059,16,10),0xffc7a6,cone).position.y=.078
  const rig=all.map(a=>{const b=a.b,q=b.quaternion.clone().invert(),len=joint(a,'Cou Kurta')?.211:.155
   return {a,len,waist:b.position.clone().add(v(0,-len,0).applyQuaternion(b.quaternion)),arms:['left','right'].map(k=>{const j=joint(a,'shoulder-'+k);return [j,j.position.clone().sub(b.position).applyQuaternion(q)]})}
  })
  cache.set(record,{rig,jar,cart,coins,list,stain,cone})
 }
 const {rig,jar,cart,coins,list,stain,cone}=cache.get(record)
 const walk=(a,k,c=.9)=>move(a,k,t,c,a===K||a===P?.103:.125)
 const pull=s(148.2,150.5)
 cart.position.z=1.42*pull
 walk(K,[[0,-.94,1.56,2.1],[9,-.94,1.56,2.1],[13,-.94,1.56,2.86],[14,-.76,1.55,2.9],[16,-.76,1.55,3.1],[35,-.76,1.55,3.1],[36.2,-.76,1.55,2.25],[37,-.31,1.43,2.2],[37.75,-.09,.92,3.06],[38.6,-.13,.19,2.94],[39.4,-.17,-.03,1.82],[44,-.17,-.03,1.82],[46,-.24,-.32,2.99],[73,-.24,-.32,2.99],[76,-.24,-.32,1.8],[84,-.24,-.32,1.8],[86,-.24,-.32,2.95],[112,-.24,-.32,2.95],[113.35,-.18,-.71,2.85],[117,-.18,-.71,2.85],[119,-.18,-.71,1.22],[122,-.18,-.71,1.22],[125,-.18,-.71,2.85],[144,-.18,-.71,2.85],[148,-.28,-.48,1.6],[156,-.28,-.48,1.6],[159,-.28,-.48,3.42],[161,-.28,-.48,2.25],[169,-.28,-.48,1.31]],.72)
 walk(P,[[0,.18,1.52,-1.56],[10,.18,1.52,-1.56],[12,.21,1.5,-3.38],[14,.89,.34,-3.94],[16,1.64,-.58,-4.71],[23,1.64,-.58,-4.71],[24,1.62,-.62,-3.4],[26,1,-1.12,-2.62],[27,1,-1.12,-2.62],[28.7,.34,-1.23,-3.03],[29.6,.34,-1.23,-3.03],[31,.95,-1.26,-3.47],[32,.95,-1.26,-3.47],[33.9,.45,-1.25,-3.08],[34.6,.45,-1.25,-3.08],[35.2,.44,-.73,-3.08],[35.85,.48,-.17,-3.19],[36.4,.51,.04,-3.19],[43,.51,.04,-2.15],[46,.51,-.48,-3.03],[74,.51,-.48,-3.03],[78,.51,-.48,-1.88],[82,.51,-.48,-1.88],[84,.51,-.48,-3],[114,.51,-.48,-3],[116.6,.36,-.57,-1.74],[122,.36,-.57,-1.74],[124,.49,-.54,-3.04],[146,.49,-.54,-3.04],[150,.53,-.43,-4.67],[161,.53,-.43,-4.67],[165,.53,-.43,-5.04]],.79)
 walk(L,[[0,.16,-2.95,0],[22,.16,-2.95,0],[25,.39,-2,.33],[27,.39,-2,.33],[29,.24,-2,.19],[29.9,.24,-2,.19],[31.45,.9,-2,.04],[32.3,.9,-2,.04],[34,.42,-1.76,.04],[36,.42,-1.94,.04],[40,.29,-1.66,0],[72,.29,-1.66,0],[84,.29,-1.66,0],[85.3,.29,-1.33,.16],[87,.29,-1.33,.16],[89,.29,-1.56,-.44],[96,.29,-1.56,-.44],[97,.29,-1.34,.12],[99,.29,-1.34,.12],[102,.29,-1.51,.1],[137,.29,-1.51,.1],[140,.29,-1.51,-.65],[141,.24,-1.66,-3.1],[145,.23,-5.4,-3.18],[146,.72,-5.84,-4.28],[151,6,-5.84,-4.71]])
 walk(B,[[0,-.86,-2.68,.7],[20,-.86,-2.68,.7],[22,-.54,-2.75,1.34],[25,-.82,-2.27,.53],[36,-.82,-2.27,.53],[38,-.58,-1.86,.52],[51,-.58,-1.86,.52],[53,-.43,-1.34,.99],[56,-.43,-1.34,.99],[59,-.76,-1.97,.41],[87,-.76,-1.97,.41],[91,-.45,-1.86,.9],[98,-.45,-1.86,.9],[103,-.8,-1.82,.36],[140,-.8,-1.82,.36],[141.6,-.8,-1.82,3.14],[146,-.86,-5.3,3.15],[147,-.37,-5.6,1.8],[153,5.6,-5.6,1.57]])
 walk(R,[[0,1.31,-3.1,-.54],[21,1.31,-3.1,-.54],[24,1.3,-2.32,-.32],[26,1.1,-1.94,-.15],[28,1.32,-2.23,-.52],[38,1.32,-2.23,-.52],[46,1.28,-1.81,-.65],[89,1.28,-1.81,-.65],[93,1.02,-1.96,-.95],[100,1.02,-1.96,-.95],[104,1.26,-1.89,-.52],[139,1.26,-1.89,-.52],[140,1.26,-1.89,-3.1],[144,1.28,-5.42,-3.2],[145,1.87,-5.7,-4.65],[149,6,-5.7,-4.71]])
 walk(W,[[0,1.62,1.19,1.54],[35,1.62,1.19,1.54],[38,1.59,1.04,3.67],[47,1.59,1.04,3.67],[50,1.45,-.18,3.87],[54,1.45,-.18,3.87],[56,1.54,.32,3.79],[146,1.54,.32,3.79],[150,1.29,-.47,4.71],[170,1.29,-.47,4.71]])
 walk(H,[[0,1.44,2,2.9],[36,1.44,2,2.9],[41,1.42,1.61,3.7],[51,1.42,1.61,3.7],[54,1.53,.61,3.28],[56,1.48,1.02,3.33],[147,1.48,1.02,3.33],[153,1.18,.39,3.77],[165,1.18,.39,3.77]])
 walk(A,[[0,-1.61,-1.22,-1.57],[35,-1.61,-1.22,-1.57],[38,-1.61,-1.22,.66],[55,-1.61,-1.22,.66],[57,-1.61,-1.22,-1.42],[102,-1.61,-1.22,-1.42],[105,-1.61,-1.22,.99],[150,-1.61,-1.22,.99],[155,-1.61,-.94,-1.48],[158,-1.61,-.94,-1.48],[161,-1.13,-.87,1.12]])
 walk(C,[[0,-1.58,2.47,-1.48],[37,-1.58,2.47,-1.48],[42,-1.58,2.47,-3.74],[133,-1.58,2.47,-3.74],[135,-.1,1.99,-4.06],[137,.14,.56,-3.16],[142,.14,.56,-3.16],[145,-.93,1.58,-3.13],[148.2,-.93,1.58,-3.13],[150.5,-.93,3,-3.13]])
 walk(G,[[0,.77,3.31,3.12],[136,.77,3.31,3.12],[140,.7,1.33,3.18],[146,.7,1.33,3.18],[151,.24,.71,3.35]])
 still(D,-1.64,-3.83,-1.34+2.03*hold(35,38,139,141))
 const fall=hold(35.1,36.16,42.5,45.45),bow=hold(126.9,128.6,144.5,147),reluctant=hold(131.5,133.7,145.5,148)
 const rage=hold(105,113,117.4,123),shock=beat(34.6,35.35,37.8),grab=hold(115.8,116.7,121.8,123.5),study=hold(16,17.7,22.3,23.7)
 const stoop=hold(156.02,156.55,157.16,158.03)
 const down=[hold(38.6,40,44,46)+hold(148,149.5,158.7,160.8),fall+hold(106.5,108.9,113.5,115.9)+hold(146.7,149,159,161),0,0,0,hold(149.8,151.5,155.4,158),hold(149,150.9,152.4,154.6),hold(153,154.6,158.1,159.4),0,hold(151,153,158,160),0]
 for(const [i,a] of all.entries()){
  const d=down[i],fold=a===P?bow:a===K?reluctant:0,phase=i*2.7
  if(d>0){
   for(const k of ['left','right']){
    limb(a,'hip-'+k,-.29-1.04*d,k==='left'?-.14:.14)
    limb(a,'knee-'+k,.58+1.94*d);limb(a,'foot-'+k,-.29-.9*d)
   }
   shift(a,v(0,.01-sole(a.feet),0))
  }
  const laugh=hold(91+i*.3,92+i*.3,95.3+i*.3,96.5+i*.3)
  a.b.rotation.x+=(a===A?1.12*stoop:0)+.51*d+.99*fold+.014*sin(3*t+phase)
  a.h.rotation.x+=(a===A?.77*stoop:0)+.19*d+.93*fold+.033*sin(t*1.72+phase)
  a.h.rotation.y+=.052*sin(t*1.37+phase)
  if(i>=2&&i<=4){
   a.b.rotation.x+=(a===L?.31*beat(33.9,34.69,35.56):0)+.12*hold(31,35,135,140)+laugh*(.22+.062*sin(17*t+i))+.23*beat(84,85.4,86.5)
   a.h.rotation.x+=.25*hold(26,33,136,140)-.34*laugh+.13*beat(22,23,24)
   a.h.rotation.y+=(i===2?-.46:.36)*hold(19,21,23,25)+(i===2?-.48:i===3?.24:-.3)*hold(88,90,95,97)
   face(a,{lid:.91-.44*laugh,slant:.18,asym:.47,shut:blink(21+i,34+i,58+i,85+i,96+i,136+i)})
  }else if(i>4){
   a.h.rotation.x+=.34*hold(35+i*.2,37+i*.2,45,47)+.32*hold(103,106,114,117)+.17*hold(128,130,145,148)
   a.h.rotation.y+=(i%2?.31:-.29)*hold(52,54,57,59)+.38*beat(136,139,142)
   face(a,{lid:1+.16*beat(34,36.4,41),slant:-.16,shut:blink(36+i*.3,55+i*.21,80+i,102+i*.23,142+i,158+i)})
  }
 }
 P.b.rotation.x+=study*.35-.76*fall-.22*shock+.24*beat(96,98,99)+.18*grab
 P.h.rotation.x+=.26*study-.14*fall-.21*hold(24,26,34,35)+.25*hold(56,60,64,68)+.34*hold(71,73,76,78)+.37*hold(101,103,114,116)
 P.h.rotation.y+=.41*beat(27,28,30)-.36*beat(30,31,32)+.28*beat(86,87,89)
 K.b.rotation.x+=.17*rage+.19*beat(35,37,39)
 K.h.rotation.y+=-.44*beat(35,35.6,37)+.46*hold(49,50,53,55)-.45*beat(115,116.5,119)
 K.h.rotation.x+=.37*hold(38,39,44,46)+.34*hold(101,104,111,113)-.17*rage+.22*beat(121,123,125)
 face(K,{lid:1+.2*beat(34,36,39)-.24*rage,slant:.32*rage+.15*hold(51,55,121,125),iris:1-.23*rage,y:-.54*hold(102,104,111,113),shut:blink(5,12,24,35.5,44,50,68,85,103,120.8,123,132,147,161)})
 face(P,{lid:1-.47*study-.35*bow+.26*shock,iris:1-.18*shock,slant:-.21*hold(35,37,114,116)+.2*grab,up:shock+.46*beat(96,97,99),x:.67*beat(27,28,30)-.7*beat(30,31,32),shut:Math.max(blink(8,15,19,24,29,34.9,41,46,57,62,77,85,99,104,111,121,147,156,165),.93*bow)})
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
 const right=(a,p,w)=>{if(w>0)reach(a,'right',p,w)},left=(a,p,w)=>{if(w>0)reach(a,'left',p,w)}
 const torso=(a,x,y,z)=>a.b.localToWorld(v(x,y,z))
 for(const [side,h] of [[left,-1],[right,1]]){
  h===1?right(K,v(-1.11,1.04,1.15),1-s(35.5,36.3)):left(K,v(-.7,1.04,1.15),hold(9,11.7,34.9,35.6))
  side(C,v(-.94-.22*h,1.04,1.15+1.42*pull),hold(145.5,147.2,151,152))
  side(P,torso(P,h*.32,-.11,.34),beat(34.55,35.6,37.4))
 }
 left(P,torso(P,0,.03,.24),hold(4.5,5.9,8.5,10))
 right(P,torso(P,.08,.08+.27*study,.33),hold(11,14,34.7,35.3))
 left(P,v(2.07,1.32,-.43),hold(17,18.3,21.7,23))
 const drop=s(35,35.92),collect=s(150,151.8)
 list.position.copy(hand(P,'right')).add(v(0,.067,0)).lerp(v(.82,.009,.12),drop).lerp(hand(H,'right'),collect)
 list.rotation.set(-.49+drop*2.06-collect*1.52,P.o.rotation.y*(1-drop)+drop*.46,drop*.35*(1-drop))
 right(H,v(.82,.03,.12),hold(149,151.8,152,154))
 if(collect>0)list.position.lerp(hand(H,'right'),collect)
 left(B,torso(L,-.25,.04,0),beat(20,21.5,22.9))
 right(R,v(.78,1.09,-1.62),hold(24.6,25.9,27.1,28.2))
 const shove=hold(33.98,34.56,34.82,35.34)
 
 right(L,torso(P,.025,.21,.23),shove)
 left(L,torso(L,-.3,.12,.35),hold(0,1.2,33.2,34.34)+hold(34.8,35.5,46,48))
 cone.position.copy(hand(L,'left')).add(v(0,.052,0));cone.rotation.z=-.26-1.09*beat(33.3,34.3,35)
 // The ringleader passes the cone to his accomplice before taking the jar.
 const pass=s(47,48.15)
 left(L,v(.73,1.23,-1.64),hold(46.4,47.32,48.2,49.12))
 left(R,v(.73,1.23,-1.64),hold(46.48,47.4,48.37,49.42))
 cone.position.copy(hand(L,'left')).lerp(hand(R,'left'),pass).add(v(0,.068,0))
 stain.scale.set(.071,.088,.023).multiplyScalar(s(34.1,34.42))
 right(L,torso(L,-.11,.06,.19),hold(36.8,38,47.9,49))
 left(K,torso(P,-.18,.08,.01),hold(38.9,39.8,44,45.68))
 right(W,torso(L,0,.12,.1),hold(48.6,49.94,52.7,54.2))
 left(H,pos(joint(W,'shoulder-right')),hold(53,54.24,56,58))
 right(B,head(W),hold(51.5,52.9,55.8,57.3))
 left(B,torso(B,.09,.08,.25),hold(55,56.2,57,58))
 right(L,v(.26,1.09,-1.09),hold(63,64.7,71.5,73))
 left(K,torso(P,.16,.12,.16),beat(75,76.5,78.4))
 const offer=s(81.8,84.6),take=s(85.16,85.57),fake=beat(96.5,97.86,98.61),shake=hold(88,89.3,91.3,92),tip=s(101.52,102.4)-s(105.4,106.24)
 const pivot=torso(P,0,.054,.21).lerp(torso(P,0,.239,.278),s(72.49,73.64)).lerp(torso(P,0,.1,.414),s(73.64,74.9)).lerp(v(.41,1.115,-.91),offer)
 pivot.lerp(torso(L,.13, .179+.083*shake*sin(22*t),.41).lerp(v(.42,1.14,-.94),fake).lerp(v(.28,1.18,-1.02),tip),take)
 const release=s(106.5,106.98)
 pivot.lerp(v(.69,.111,-1.08),release*release)
 jar.visible=t>=72.84;jar.scale.setScalar(.71);jar.rotation.set(2.56*tip,0,.19*shake*sin(22*t))
 jar.position.copy(pivot).sub(v(0,.131*.71,0).applyQuaternion(jar.quaternion))
 const lid=jar.getObjectByName('Couvercle du bocal'),off=s(87,87.65)
 lid.position.set(-off*.35,off*.15,-off*.12);lid.visible=t<87.8
 // The removed cap stays in the leader’s free hand.
 if(!cache.get(record).cap){
  const cap=lid.clone();world.add(cap);cache.get(record).cap=cap
 }
 const cap=cache.get(record).cap
 cap.visible=t>=87.8;cap.scale.setScalar(.71)
 jar.getObjectByName('Monnaie dans le bocal').scale.y=1-s(102,105.15)
 right(L,pivot.clone().add(v(.091,0,0)),hold(84.52,85.16,106.36,107.26))
 left(L,pivot.clone().add(v(-.04-off*.25,.118+off*.1,0)),hold(86,87,87.65,88.8))
 cap.position.copy(hand(L,'left')).add(v(0,-.195,0))
 for(const [fn,h] of [[left,1],[right,-1]]){
  fn(P,pivot.clone().lerp(v(.42,1.08,-.92),s(85.1,85.48)).add(v(h*.091,0,0)),hold(71.3,72.25,86.18,87.6))
  fn(P,v(.42+h*.13,1.08,-.92),hold(96.98,97.85,98.68,100.16))
  fn(P,v(.31+h*.093,.79,-.92),hold(102.14,102.56,104,105.7))
 }
 right(P,v(.17,.015,-.81),hold(107.6,109.3,112.3,114.2))
 left(P,pos(joint(K,'shoulder-left')).add(v(.064,-.048,.021)),grab*(1-s(117.6,118.72)))
 right(P,pos(joint(K,'elbow-left')).add(v(.066,0,-.028)),grab*(1-s(118,119.1))+hold(128,129,131,132.5))
 left(C,v(.02,1.49,.07),hold(135.56,137.18,139.5,141))
 right(G,v(.64,1.32,.42),hold(139,140.8,143,145))
 right(W,v(.97,.03,-.33),hold(150.23,151.67,151.94,152.83))
 right(W,v(.91,.67,-.41),hold(152.2,153.16,154.84,156.3))
 left(P,hand(W,'right'),hold(152.87,154.37,155,156))
 left(A,v(-1.94,.027,-1.16),hold(154.7,156.45,157.7,159.3))
 for(const [i,m] of coins.entries()){
  const start=102.05+i*.13,age=t-start,q=Math.min(1,Math.max(0,age/.46)),roll=s(start+.44,start+(i===23?3.29:1.04+i%6*.19))
  const end=i===23?v(-.26,.006,-.53):i===2?v(-1.94,.006,-1.16):i===0?v(.97,.006,-.33):v(.15+sin(2.4*i)*(.37+i*.056),.006,-.81+cos(2.4*i)*(.34+i*.028))
  m.visible=age>=0
  m.position.set(.28+.14*sin(i)*q,1.064*(1-q*q)+.006+.124*Math.abs(sin(14*Math.max(0,age-.46)))*Math.exp(-5*Math.max(0,age-.46)),-.92+.19*cos(i)*q).lerp(end,roll)
  m.rotation.set((1-roll)*age*17,age*(1-roll)*4,(1-roll)*i)
  if(i===0)m.position.lerp(hand(W,'right'),s(151.6,151.94)).lerp(hand(P,'left'),s(154.44,154.82))
  else if(i===2)m.position.lerp(hand(A,'left'),s(156.64,156.97))
  else if(i!==23){

   // The close-ups elide the gathering. Move off-camera groups only at the cut.
   if(t>=160) m.position.copy(jar.position).add(v(.045*sin(i),.027+.003*i,.045*cos(i)))
  }
 }
 const n=Number(record.ref.slice(-2)),cam=(x,y,z,at,f=40)=>aim(v(x,y,z),at,f)
 function close(a,x,y,z,f=34,dy=-.065){
  const at=head(a).add(v(0,dy,0))
  aim(at.clone().add(v(x,y,z).multiplyScalar(1-.087*u)),at,f)
 }
 const pair=(a,b)=>head(a).lerp(head(b),.5).add(v(0,-.17,0))
 switch(n){
 case 0:cam(.33,2.52,5.51-u,pair(P,K),43);break
 case 1:close(P,-.84,.12,-.56,36,-.14);break
 case 2:close(K,.96,.08,-.59);break
 case 3:cam(-.62,1.74,-1.68,head(P).lerp(head(K),.31).add(v(0,-.28,0)),54);break
 case 4:cam(2.02,1.59,.66,head(P).add(v(0,-.12,0)),37);break
 case 5:cam(.01,1.73,-.84,pair(B,L),43);break
 case 6:close(L,.34,-.16,1.06,36);break
 case 7:cam(-1.3,1.91,.54,v(.77,1.01,-1.72),43);break
 case 8:cam(-1.39,1.28,-.38,pair(P,L),46);break
 case 9:cam(-1.81,1.76,-.07,v(.64,1,-1.49),46);break
 case 10:cam(-1.11,1.29,-1.36+.66*s(34.67,36.45),v(.42,1.17-.31*fall,-1.17+.91*s(34.69,36.41)),45);break
 case 11:cam(-1.56,1.52,.38,v(.43,.88,-1.02),49);break
 case 12:cam(1.48,1.22,-1.11,pair(K,P),43);break
 case 13:close(P,-.28,.34,-.81,38);break
 case 14:close(L,.24,-.21,1.46,38,-.26);break
 case 15:close(W,-.54,.08,-.67,43,-.13);break
 case 16:cam(.82,1.52,-.72,head(B).add(v(0,-.18,0)),41);break
 case 17:cam(.91,1.62,-.91,pair(W,H),43);break
 case 18:close(P,-.43,.22,-.79);break
 case 19:close(L,-.35,-.28,1.16,34,-.14);break
 case 20:close(K,.39,.22,-.89);break
 case 21:cam(-1.08,1.33,-.36,head(L).add(v(0,-.28,0)),39);break
 case 22:cam(.07,1.42-.26*s(73.38,74.65),-1.11,head(P).add(v(0,.077,0)).lerp(pivot,s(73.38,74.65)),31+10*s(73.38,74.65));break
 case 23:close(K,.48,.13,-.57,39);break
 case 24:close(P,-.69,.06,-.48);break
 case 25:cam(.07,1.36,-1.46,pair(K,P),46);break
 case 26:cam(-.78,1.28,-1.04,v(.38,1.19,-.98),42);break
 case 27:close(P,.39,.09,-.69,47,-.15);break
 case 28:cam(-.13,1.56,-.39,pair(B,L),47);break
 case 29:close(B,.04,.05,.79,39,-.09);break
 case 30:cam(.89,1.69,-.61,pair(L,R),41);break
 case 31:cam(-.84,1.54,-.99,pair(P,L).add(v(0,-.12,0)),48);break
 case 32:close(L,-.48,-.17,1.03);break
 case 33:cam(-.56,1.31,-.9,pivot.clone().add(v(0,-.15*u,0)),36);break
 case 34:cam(-.98,1.17,-.76,v(.32,.68-.56*u,-.88),49);break
 case 35:cam(-.93,.19,-.25,coins[23].position.clone().add(v(0,.045,0)),31);break
 case 36:cam(-.31,.43,-1.25,hand(P,'right').lerp(head(P),.4),44);break
 case 37:cam(.09,1.81,1.37,pair(K,P),47);break
 case 38:close(K,.21,.08,-.64,32);break
 case 39:cam(.14,1.41,-1.25,pair(K,P),47);break
 case 40:close(K,.47,.12,-.21,44);break
 case 41:cam(.88,1.32,-1.14,head(P).add(v(0,-.11,0)),43);break
 case 42:cam(-1.18,1.18,-1.08,pair(K,P),46);break
 case 43:cam(1.92,1.72,-.06,pair(K,P),39);break
 case 44:cam(-.37,1.64,-.48,head(C).add(v(0,-.21,0)),42);break
 case 45:cam(.15,2.67,1.85,v(.1,1,-1.07),39);break
 case 46:cam(.44,2.72,2.28,v(.06,1,-1.45),45);break
 case 47:cam(.91,2.41,-2.62,v(-.32,.82,.39),45);break
 case 48:cam(.65,1.12,-1.68,pair(P,W),44);break
 case 49:cam(-1.87,.122,-2.14,v(-1.82,.121+.22*s(157.28,159.19),-1.24),38);break
 case 50:cam(.08,1.51,-1.73,pair(K,P),44);break
 case 51:cam(.53,1.48,-1.56-.55*u,head(H).lerp(head(P),.34).add(v(0,-.11,0)),32+6*u);break
 }
}
