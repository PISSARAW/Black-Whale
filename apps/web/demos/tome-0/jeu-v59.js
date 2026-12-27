import {humanHandRig} from '$lib/tour/humanHandRig.ts'
// Clock shared by all cameras. Eye darts lead the head and the shoulders.
const rest=new WeakMap()
function base(node){
 if(!rest.has(node))rest.set(node,{p:node.position.clone(),s:node.scale.clone()})
 return rest.get(node)
}
export function nuance({t,s,beat,K,P,people,joint,reach,pos,v,save}){
 const [W,H]=people
 const hold=(a,b,c,d)=>s(a,b)*(1-s(c,d))
 const blink=(...times)=>Math.max(0,...times.map(q=>hold(q-.082,q,q+.038,q+.195)))
 function face(a,{x=0,y=0,lid=1,iris=1,shut=0,slant=0,up=0,asym=0}){
  for(const [side,d] of [['left',-1],['right',1]]){
   const eye=joint(a,'face-eye-'+side),brow=joint(a,'face-brow-'+side)
   if(!eye)continue
   const ref=base(eye)
   eye.scale.y=(a===K?1.27:a===P?1.22:a===W?1.07:ref.s.y)*lid*(1-.955*shut)*(1+d*asym*.07)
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
 const jolt=beat(27.84,28.08,29.52),lost=hold(28.1,29,39.2,41.2)
 const shame=hold(38.85,41.35,45.68,49.41),answer=beat(46.14,48.15,51.42)
 const search=hold(37.39,37.54,38.04,38.18)-.87*hold(38.18,38.31,39.35,39.57)
 const flinch=beat(45.55,45.75,46.19)
 K.h.rotation.y+=.104*beat(37.58,37.96,38.49)-.15*beat(38.34,39.02,40.44)-.19*answer
 K.h.rotation.z+=.076*shame-.04*lost+.046*answer
 K.h.rotation.x+=-.096*jolt-.103*beat(37.2,38.26,39.45)+.063*flinch+.081*beat(40.53,40.94,41.61)-.087*answer
 const squeeze=hold(45.75,46.67,49.76,50.57)
 humanHandRig(joint(P,'hand-right'))?.pose('fist',.48*squeeze)
 humanHandRig(joint(K,'hand-left'))?.pose('fist',.34*hold(46.43,47.15,49.67,50.52))
 humanHandRig(joint(K,'hand-right'))?.pose('fist',.56*shame)
 K.h.rotation.x+=.125*beat(50.04,50.39,50.98)
 K.b.rotation.x+=.052*shame-.05*jolt
 const breath=hold(37.5,38.37,39.21,40.33)
 for(const [k,d] of [['left',-1],['right',1]]){
  const shoulder=joint(K,'shoulder-'+k)
  save(shoulder);shoulder.position.y+=.017*breath+.012*jolt-.009*shame
  if(k==='right')shoulder.rotation.x-=.24*shame+.18*flinch
 }
 face(K,{x:.92*search-.72*hold(45.22,45.37,47.02,48.87)+.28*beat(8.43,8.52,8.78),
  y:.68*beat(6.7,7.23,9.12)-.94*shame-.24*lost+.61*answer,
  lid:.92+.22*beat(7.5,8.72,10.3)+.29*jolt+.11*lost-.31*shame+.085*flinch,
  iris:1-.23*jolt-.15*lost+.08*shame,slant:.15-.39*lost-.54*shame-.32*answer,
  up:.41*lost+.66*jolt-.25*shame,asym:search*.78+.43*shame,
  shut:Math.max(blink(6.91,12.34,21.88,29.67,37.94,45.72,50.43),hold(40.53,40.68,41.06,41.49))})
 // Pairo checks the crowd, catches the lowered gaze, then offers his hand.
 const check=beat(22.09,22.72,23.28),worry=hold(22.63,23.63,46.28,48.28)
 const dip=beat(44.97,45.68,46.8),nod=beat(48.94,49.27,49.74),resolve=beat(46,47.36,51.22)
 P.h.rotation.y+=.64*hold(22.84,23.53,24.76,25.9)-.15*check+.09*dip-.15*resolve
 P.h.rotation.z+=.084*worry-.09*resolve
 P.h.rotation.x+=-.114*check+.16*dip+.103*nod-.04*resolve
 P.b.rotation.x+=.064*dip+.048*resolve
 face(P,{x:.89*hold(22.71,22.85,23.65,24.27)-.37*check+.36*resolve,
  y:-.86*dip+.32*resolve-.39*beat(47.07,47.24,47.66),
  lid:1+.19*check-.13*worry-.11*nod,iris:1-.13*check,
  slant:-.09-.25*worry+.16*resolve,up:.48*check+.29*worry,asym:.59*worry-.45*resolve,
  shut:blink(12.54,23.03,29.29,44.12,46.85,49.42,52.92)})
 const fear=hold(9.43,9.76,16.9,20.23),rage=hold(24.61,26.01,28.84,30.73)
 const tremor=.017*Math.sin(28*t)*beat(9.87,10.31,11.67)
 W.h.rotation.x+=-.12*beat(9.52,9.86,10.92)+.079*beat(20.3,20.69,21.25)+.122*beat(26.19,26.44,27.47)+tremor
 W.h.rotation.y+=.22*beat(18.07,18.64,19.7)-.087*beat(26.66,27.01,27.78)
 W.h.rotation.z+=-.055*fear+.05*rage
 joint(W,'elbow-left').rotation.x+=.23*beat(20.34,20.98,22.38)-.25*beat(25.57,26.18,27.51)
 face(W,{x:.73*hold(9.64,9.76,10.05,10.16)-.71*hold(10.16,10.27,10.73,10.99)+.85*beat(18.04,18.29,18.87),
  y:.24*fear-.33*rage,lid:.93+.49*fear+.28*rage+.21*beat(29.14,29.51,30.5),
  iris:.91-.38*fear-.2*rage,slant:.11-.34*fear+.27*rage,up:.74*fear-.37*rage,asym:.63*fear,shut:blink(10.79,18.84,24.91,30.04)})
 const child=people[7],adult=people[6]
 for(let i=1;i<people.length;i++){
  const a=people[i],dir=i%2?1:-1,time=[0,19.48,30.78,31.93,32.24,33.08,14.58,14.17][i]
  const startle=beat(time,time+.31,time+1.36),turn=hold(time+.28,time+1.02,time+1.74,time+2.56)
  a.h.rotation.x-=.13*startle
  a.h.rotation.z+=dir*.09*turn
  a.h.rotation.y+=dir*.33*turn
  face(a,{shut:blink(time+.51,time+2.71,27.92+i*.12),up:.61*startle+.36*turn,
    slant:-.21*turn-.12*startle,asym:dir*.48*turn,lid:1+.24*startle,iris:1-.18*startle,x:dir*.81*turn})
  if(i===1){
   a.h.rotation.x+=.28*beat(19.51,20.35,22.37)
   a.h.rotation.y-=.53*beat(19.51,20.35,22.37)
   reach(H,'right',pos(H.h).add(v(.048,-.113,.202)),hold(18.2,19.67,28.71,32.1))
  }else if(i===5){
   const defend=hold(32.08,32.94,35.27,37.31)
   a.h.rotation.y-=.53*defend
   joint(a,'shoulder-right').rotation.z+=.84*defend
   joint(a,'shoulder-right').rotation.x-=.33*defend
  }else if(i===3){
   reach(a,'right',pos(a.h).add(v(.065,-.108,.17)),hold(time-.8,time+.17,time+2.16,time+3.46))
  }
 }
 const hide=hold(14.43,15.46,33.2,38.88)
 child.h.rotation.y-=.88*hide;child.h.rotation.x-=.22*hide
 adult.h.rotation.x+=.45*hide;adult.h.rotation.y+=.26*hide
 joint(adult,'shoulder-left').rotation.set(.08,0,-.25-.09*hide)
 joint(adult,'elbow-left').rotation.set(-.19,0,0)
 joint(adult,'shoulder-right').rotation.z+=.045*hide
 reach(child,'left',pos(adult.b).add(v(-.08,.015,.15)),hide)
}

// Silent breaths and lip compression only. The recorded phonemes keep priority.
export function silentMouth(actor,t){
 const pulse=(a,b,c,d)=>{
  const ease=(l,r)=>{const u=Math.max(0,Math.min(1,(t-l)/(r-l)));return u*u*(3-2*u)}
  return ease(a,b)*(1-ease(c,d))
 }
 if(actor==='K'){
  const gasp=pulse(7.46,8.52,9.37,10.22)+pulse(27.84,28.22,29.3,30.23)+pulse(37.34,37.85,38.69,39.61)
  const press=pulse(39.2,40.13,42.45,46.6),tremble=press*Math.sin(t*21)
  return {jaw:.14*gasp,mouthPress:.79*press,mouthWidth:-.48*gasp-.19*press+.075*tremble,frown:.19+.36*press+.052*tremble}
 }
 if(actor==='P')return {mouthPress:.62*pulse(23,23.58,44.01,46.52),jaw:.11*pulse(22.17,22.58,22.98,23.51),frown:.39-.37*pulse(46.43,47.41,51.25,52.4)}
 if(actor==='W')return {jaw:.26*pulse(9.46,9.92,12.35,15.41)+.14*pulse(24.61,25.2,25.66,26)+.2*pulse(29.04,29.4,29.81,30.92),frown:.42,mouthWidth:-.17}
 return {}
}
