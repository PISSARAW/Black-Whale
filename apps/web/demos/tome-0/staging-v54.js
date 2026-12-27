import {humanHandRig} from '$lib/tour/humanHandRig.ts'

// Wait for the cue, acknowledge it, then break away. Preserve both edit boundaries.
export function blocking(a,{K,P,L,B,R},keys){
 const route=(end,...marks)=>keys.splice(1,keys.filter(k=>k[0]>0&&k[0]<end).length,...marks)
 if(a===B)route(4,[.85,-1.38,-1.47,1.08],[1.48,-1.38,-1.47,.54],[2.5,-1.29,-.31,.41],[3.3,-1.14,.57,.72])
 if(a===R)route(15.66,[1.32,1.38,-1.47,-1.45],[3,1.46,-1.57,-.62],[8,1.57,-1.49,-.69],[12.68,1.39,-1.41,-.8],[13.48,1.37,-1.39,-1.79],[14.07,1.39,-1.39,-.66],[14.83,1.32,-.53,-.57])
 if(a===L)route(36,[.62,.37,-1.03,-.94],[1.63,.37,-1.03,-.17],[4,.23,-1.59,-.18],[10,.06,-1.64,.18],[12.74,.06,-1.64,-.11],[13.48,.21,-1.53,1.04],[14.28,.21,-1.53,.1],[18,-.4,-1.9,.26],[26,-.19,-1.8,-.52],[31,.19,-1.8,-.25],[33.52,.19,-1.8,.54],[34.66,.19,-1.8,-.14])
 if(a===P)route(68,[2.26,.79,1.96,3.8],[5,1.21,2.38,4.14],[8.95,1.3,2.37,3.86],[10,1.04,2.03,3.46],[12.6,1.17,2.22,3.98],[15.42,1.56,2.58,3.49],[19,2.11,2.74,3.9],[22,2.39,2.75,4.34],[24.8,2.58,3.08,5.55],[26.5,2.62,3.19,6.53],[27.83,2.62,3.19,6.34],[30,2.36,2.98,4.31],[34,2.14,2.83,4.11],[38,2.14,2.83,3.86],[42,1.94,2.63,3.94],[44.64,.69,3.15,4.49],[45.83,.56,3.16,4.37],[48,1.12,2.75,3.95],[54,1.63,2.47,3.87],[60,1.63,2.47,3.65],[62.9,1.35,2.21,3.63],[64.4,1.52,2.46,3.65],[66,1.461,2.354,3.67])
 if(a===P)for(const k of keys)if(k[0]>=68)k[3]+=2*Math.PI
}
export function signals({K,P,L,B,R,t,p,s,v,pos,joint,reach,birds}){
 const send=(side,actor,start,sign)=>{
  const hand=joint(L,'hand-'+side),open=s(start,start+.42)*(1-s(start+1.12,start+1.62))
  if(t>start+1.65||t<start)return
  const shoulder=pos(joint(L,'shoulder-'+side))
  const target=pos(actor.h).lerp(pos(K.h),s(start+.53,start+.94))
  target.y=shoulder.y+.07-.17*s(start+.6,start+1.1)
  reach(L,side,target,open)
  humanHandRig(hand)?.pose('point',open)
  L.h.rotation.y+=sign*.46*p(start,start+.38,start+.91)
  actor.h.rotation.y-=sign*.56*p(start+.05,start+.43,start+.94)
  actor.h.rotation.x+=.28*p(start+.58,start+.79,start+1.07)
 }
 send('left',B,.14,-1);send('right',R,12.77,1)
 // Stop the second man with a flat hand while the first goes in.
 reach(L,'right',pos(R.b).add(v(0,.27,.12)),p(.16,.84,2.49))
 const ready=s(34,35.18)*(1-s(37.72,38.67))
 for(const [side,d] of [['left',-1],['right',1]]){
  reach(L,side,pos(L.h).add(v(.23*d,-.22,.31)),ready)
  if(ready)humanHandRig(joint(L,'hand-'+side))?.pose('fist',ready)
 }
 L.h.rotation.y+=.49*p(32.33,33.23,34.4)
 L.h.rotation.x+=.31*p(32.22,33.56,35.21)-.12*p(35,35.52,36.55)
 const neck=pos(birds[0].getObjectByName('Cou'))
 const check=p(9,9.85,11.24)+p(42.15,44.88,47.51)+p(61,62.44,64.16)
 reach(P,'left',pos(K.b).add(v(0,.29,0)),check)
 reach(P,'right',neck.add(v(0,-.17,-.17)),s(24.86,26.36)*(1-s(27.74,28.76)))
 reach(P,'right',pos(P.h).add(v(-.14,-.18,-.19)),p(62.52,63.64,65.48))
 const aim=pos(K.h).sub(pos(P.h))
 const theta=Math.atan2(aim.x,aim.z)-P.o.rotation.y
 const follow=s(0,1.5)*(1-s(63.8,66))*(1-p(23.4,25.44,27.28))
 P.h.rotation.y+=Math.max(-.84,Math.min(.84,Math.atan2(Math.sin(theta),Math.cos(theta))))*follow
 P.h.rotation.x+=.24*p(43.1,44.98,46.6)-.16*p(61.8,62.55,63.5)
}

// Neighbours approach in pairs. A nearer fall makes the front row give ground.
export function audience({crowd,t,s,p,save}){
 for(const [i,o] of crowd.children.entries()){
  const delay=[.45,.45,1.1,.1,1.63,.83,.26,.26][i]
  const side=i%2?1:-1
  const walk=(a,b)=>s(a+delay,b+delay)
  const advance=walk(3,10)-.4*walk(12.4,13.7)+walk(17,24)-.52*walk(32.2,33.77)+.71*walk(39,44)-1.12*walk(56,61)-.67*walk(62.5,65.1)
  const flinch=p(12.45+delay,13.04+delay,14.57+delay)+p(32.24+delay,32.96+delay,34.96+delay)+p(62.5+delay*.35,63.39+delay*.35,65.7)
  const turn=(1-s(64,66))*s(0,3)
  save(o)
  o.position.z+=advance*(i<2?.83:i<6?1.32:.98)
  if(i>=2&&i<=5)o.position.x+=side*(.21*advance+.19*flinch)
  o.rotation.y+=turn*(-.26*p(19,26,32)+.16*p(32,34,37)-.14*p(42,44,48))
  const phase=advance*10.4
  for(const [j,key] of ['left','right'].entries()){
   const hip=o.getObjectByName('hip-'+key),arm=o.getObjectByName('shoulder-'+key)
   const step=(j?1:-1)*.25*Math.sin(phase)*turn
   if(hip){save(hip);hip.rotation.x+=step}
   if(arm&&i>=2){save(arm);arm.rotation.x-=step+.48*flinch*(i===6?.19:1);arm.rotation.z+=(j?1:-1)*.08*flinch}
  }
  const h=o.getObjectByName('manga-face')?.parent
  if(h){save(h);h.rotation.x-=.15*flinch;h.rotation.y-=.23*p(19,25,32)}
 }
}

// Same shoulder sockets and planted gait after the knockout. Motion follows
// breath, a stopped blow, resistance at the wrist, then release.
export function aftermath(a,{K,P,B,L,R},w,t,s,p){
 const breath=Math.sin((t-64)*3.27)*.036, rise=s(64,67)
 if(a===K){
  w.active=Math.max(w.active,s(63,66))
  const grab=p(71.1,74.18,77.66),jerk=p(75.31,76.21,77.48)
  const turn=p(77.8,81.56,83.5),counter=p(81.67,82.33,83.67)
  const punch=p(87.46,88.19,89.76),hold=s(103.8,108)*(1-s(116.51,120.24))
  const stop=p(115.89,116.94,119.7),ease=p(121,126.1,132.5)
  w.hips+=rise*(.08+.24*turn-.37*counter+.22*hold-.31*punch-.16*stop)
  w.spine+=rise*(.15*grab-.24*jerk+.39*turn-.64*counter+.31*hold-.41*punch-.29*stop+.12*ease)
  w.bank+=rise*(.13*grab-.2*jerk+.17*counter-.19*punch-.08*hold+.14*stop)
  w.back+=rise*(breath+.16*grab-.2*jerk-.15*turn+.22*counter+.18*punch-.1*hold+.17*stop+.14*ease)
  w.dip+=rise*(.12+.27*grab+.21*counter+.21*punch+.17*stop+.1*ease)
  w.look+=.41*p(77.14,79,81.15)-.33*p(82.36,83.1,84.6)
  w.cover[0]+=.78*turn+.48*counter
  w.draw[1]+=turn+.95*p(86.32,87.36,87.97)
 }else if(a===P){
  w.active=Math.max(w.active,s(63.75,66))
  const run=p(111.35,115.44,116.72),brace=p(115.94,116.89,119.72)
  w.back+=rise*(.65*breath+.16*run-.17*brace+.11*p(120,124,129))
  w.dip+=rise*(.08+.24*brace+.12*run)
  w.bank+=.12*brace-.08*p(118.7,120.6,123.45)
  w.spine+=.23*p(113,115.67,116.88)-.14*brace
 }else if(a===B&&t>70){
  w.active=s(74.5,77)*(1-s(82.2,83.49))
  w.back+=.24*p(77,81.93,82.46)-.29*p(82.21,82.62,83.46)
  w.spine+=.46*p(79.4,81.55,82.23)-.33*p(81.7,82.28,83.45)
  w.dip+=.19*p(77.3,80.8,82.28)
 }else if(a===L||a===R){
  w.back+=rise*(breath+.125*p(75.8,76.57,77.8)+.11*p(88,88.45,89.56))
 }
}
