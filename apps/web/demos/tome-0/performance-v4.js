// Additive acting in Tour's local sockets. Each pose is restored before the next solve.
const codes={kurapika:'K',pairo:'P',sheila:'S','lukso-elder':'D',mere:'M',pere:'F',meneur:'L',fourrure:'R',bretelles:'T',temoin:'W'}
const ease=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
export function perform(T,list,record,save,sole,pos) {
 const k=record.ref, n=record.n, tracks=record.dialogue||{}
 const cues=Object.entries(tracks).flatMap(([code,s])=>{
   const live=s.map(a=>(a?.[0]||0)>.09)
   return live.includes(true)?[{code,on:live.indexOf(true),off:live.lastIndexOf(true)}]:[]
 })
 const bank='bet pick tease listen win rest question answer'.split(' ').includes(k)
 const mounted=/^P(26|27|28|54)\.|^P55.11/.test(k)
 const walk='race woods approach P11.04 P06.06 P05.01 P31.01 P31.06 P37.01 P38.03-A P53.05 P53.06 bank'.split(' ').includes(k)
 const actors=list.map((a,i)=>({...a,i,code:codes[a.stat.role],get:key=>a.o.getObjectByName(key),prev:null,d:0}))
 return u=>{
  const f=u*(n-1),t=f/24,gate=pulse(f,0,9,n-11,n-1)
  if(record.trip!=null||record.fight!=null||/^P63/.test(k))return
  for(const a of actors){
   const {o,h,b,get,code:c,i}=a
   if(!o.visible||o.parent?.name==='Appui au sol'||pos(b).y<.49)continue
   const K=c==='K',P=c==='P',D=c==='D',side=K?1:P?-1:i%2?1:-1
   const phase=(i*2.39+k.charCodeAt(k.length-1)*.34)
   const delay=P?5:D?9:c==='T'?1:3
   const beat=(x,y,z,w)=>pulse(u,x,y,z,w)
   let look=0,tilt=0,lean=0,twist=0,roll=0
   const joint=(key,x,y=0,z=0)=>{const j=get(key);if(!j)return;save(j);j.rotation.x+=x*gate;j.rotation.y+=y*gate;j.rotation.z+=z*gate}
   for(const cue of cues){
    const talk=c===cue.code,at=talk?cue.on-5:cue.off-5+delay+i%4
    const focus=pulse(f,at-4,at+5,at+13,at+27)
    const respond=pulse(f,at+3,at+10,at+14,at+23)
    tilt+=(talk?-.045:.084)*focus-.054*respond
    look+=side*(talk?.045:.112)*focus
    twist+=side*.045*respond;lean+=(talk?.053:.024)*respond
   }
   if(bank&&(K||P)){
    const chase=beat(.04,.31,.52,.78),check=beat(.49,.62,.75,.98)
    const leanIn=['bet','tease','win'].includes(k)
    lean+=(K?.145:.065)*chase
    tilt+=.12*chase-.11*check
    look+=side*(leanIn?.42:.18)*check
    twist+=side*.14*beat(.56,.71,.79,.99)
    roll+=side*.052*chase
    if(K&&leanIn){joint('shoulder-left',-.62*chase,0,-.17*chase);joint('elbow-left',-.44*check)}
    if(P&&k==='win'){joint('elbow-right',-.86*chase);tilt-=.135*chase;roll-=.08*check}
   }
   if(c==='S'&&/^P(09|10|11)/.test(k)){
    tilt+=.16*beat(.16,.33,.53,.78);look-=.21*beat(.51,.68,.78,.96)
    roll+=.065*beat(.24,.45,.69,.97)
   }
   if(D){tilt+=.14*beat(.02,.15,.37,.54)-.065*beat(.51,.63,.79,.98);twist-=.08*beat(.44,.67,.81,1)}
   if(c==='M'||c==='F'){look+=.16*side*beat(.31,.43,.69,.96);tilt+=.084*beat(.59,.71,.88,1)}
   if(P&&/^P24/.test(k)){look+=.21*beat(.04,.12,.19,.32);tilt+=.11*beat(.19,.28,.42,.55)}
   if(mounted&&(K||P)&&pos(b).y>1.8){
    const p=t*8.15+i*1.14
    const gain=record.v41?.36:1
    lean+=gain*.055*Math.sin(p);tilt-=gain*.042*Math.sin(p-.56);roll+=gain*.035*Math.sin(.5*p)
    if(k==='P27.03'||k==='P27.07'){look+=side*.32*beat(.13,.25,.53,.79);tilt+=(P?.17:.09)*beat(.22,.42,.66,.9)}
   }
   if(k==='P35.03'||k==='P35.05'){
    tilt+=(P?.33:K?.17:.08)*beat(.03,.24,.68,.97)
    lean+=(P?.14:.05)*beat(.17,.39,.7,1)
    if(P&&k==='P35.03'){const reach=beat(.01,.12,.21,.53);joint('shoulder-right',-.89*reach);joint('elbow-right',-.37*reach)}
   }
   if(/^P(3[29]|4[01]|5[01])\./.test(k)){
    const taunt=beat(.08,.31,.55,.89)
    if(c==='L'){lean+=.095*taunt;tilt-=.09*taunt;twist+=.09*taunt}
    if(c==='T'){look+=.36*beat(.12,.22,.33,.51);roll-=.085*taunt;joint('elbow-left',-.52*taunt)}
    if(c==='R'){tilt-=.13*taunt;roll+=.09*taunt;twist-=.12*taunt}
   }
   if(k==='P42.06'&&(K||P)){
     look+=side*.55*beat(.46,.51,.59,.7);tilt+=(K?.17:.24)*beat(.44,.55,.68,.84)
     twist+=side*.2*beat(.51,.6,.67,.79)
     if(K){const grip=beat(.51,.6,.75,.92);joint('shoulder-right',-.49*grip,0,.24*grip);joint('elbow-right',-1.11*grip)}
   }
   if(/^P5[123]\./.test(k)){
    const flinch=beat(.08+.024*(i%6),.26+.029*(i%6),.57,.96)
    if(K){tilt+=.17*beat(.44,.69,.82,1)-.11*beat(.03,.18,.27,.39);lean-=.063*flinch}
    else if(!P){look+=.22*side*flinch;lean-=.072*flinch;roll+=.048*side*flinch}
   }
   if(K&&/^P55/.test(k)){tilt+=.115*beat(.04,.16,.29,.51)-.15*beat(.53,.69,.76,.98);look+=.17*beat(.42,.56,.71,.96)}
   if((P||K)&&/^P(59|60|61|62)/.test(k)){
    tilt+=(P?.125:.09)*beat(.17,.34,.45,.64)-.093*beat(.61,.77,.89,1)
    roll+=side*.05*beat(.33,.51,.74,.96)
   }
   if(!c){look+=.17*Math.sin(phase+t*.98);tilt+=.058*Math.sin(t*1.6+phase);roll+=.036*Math.sin(t+phase)}
   if(walk&&(K||P)&&a.feet.length===2){
    const here=pos(o);here.y=0
    const dist=a.prev?here.distanceTo(a.prev):0;a.prev=here;a.d+=dist
    const p=a.d*Math.PI/.49+i*Math.PI,weight=Math.min(1,dist*50)
    twist+=.095*weight*Math.sin(p);roll+=.046*weight*Math.cos(p)
    lean+=.07*weight;tilt-=.039*weight*Math.cos(p*2)
   }
   if(k==='P43.02'||(record.v41&&k==='P51.04'&&['T','L','R'].includes(c)))continue
   save(h);save(b)
   h.rotation.x+=gate*(tilt+.011*Math.sin(2.07*t+phase))
   h.rotation.y+=gate*look;h.rotation.z+=gate*roll*.52
   // Carry the sockets about the waist, including the neck. Preserve planted feet.
   const locked=/map|write|reins|phone|glasses|clasp|grip|ears|vial|drink|drops|restrain|basket|self|chin|eyes|rest/.test(a.stat.g)||/^P(23|24|34|35|41)\./.test(k)
   const strength=gate*(locked?.12:1)
   const q=new T.Quaternion().setFromEuler(new T.Euler(strength*(lean+.012*Math.sin(phase+2.35*t)),strength*twist,strength*roll))
   const pivot=b.position.clone();pivot.y-=.185
   for(const part of [b,h,get('shoulder-left'),get('shoulder-right'),get('manga-neck')]){
    if(!part||part.parent!==b.parent)continue
    if(part!==b&&part!==h)save(part)
    part.position.sub(pivot).applyQuaternion(q).add(pivot)
    if(part!==h)part.quaternion.premultiply(q)
   }
  }
 }
}
