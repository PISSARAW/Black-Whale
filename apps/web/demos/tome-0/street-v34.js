// World-space choreography, in film frames. Cuts share one clock and one stage.
export function streetFight({record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth}) {
  const clock=record.clock+u*(record.n-1)
  // Rehearsal marks: windup, short contacts, stagger, recovery. Continuous across edits.
  const marks=[[0,0],[22,10],[41,26],[43,27],[68,41],[105,56],[119,62],[124,66],[146,75],[154,82],[173,89],[192,100],[230,109],[263,123],[316,152],[348,169]]
  function choreography(t){
    const j=marks.findIndex(([a])=>a>t),[x,y]=marks[j-1],[z,w]=marks[j]
    return y+(w-y)*(t-x)/(z-x)
  }
  const f=record.v4?choreography(clock):record.fight+u*(record.n-1), B=role('bretelles'), R=role('fourrure')
  const s=(a,b)=>smooth(f,a,b), pulse=(a,b,c)=>s(a,b)*(1-s(b,c))
  const hit=(at)=>Math.exp(-(((f-at)/2.3)**2))
  const joint=(a,key)=>a.o.getObjectByName(key)
  const sides=['left','right']
  function pose(a,x,z,yaw,lean,bend,stride,phase,lift=0,roll=0) {
    save(a.o);a.o.rotation.set(0,yaw,roll,'YXZ')
    save(a.b);a.b.rotation.set(lean,0,0)
    save(a.h);a.h.rotation.set(-lean*.48,.055*Math.sin(.11*f+phase),0)
    for(const side of sides){
      const sign=side==='left'?-1:1, step=sign*stride*Math.cos(phase)
      const knee=.08+1.95*bend+stride*Math.max(0,sign*Math.sin(phase))
      limb(a,'hip-'+side,step-1.11*bend-.22*stride,sign*.074)
      limb(a,'knee-'+side,knee)
      limb(a,'foot-'+side,-.72*bend-.35*step)
      limb(a,'shoulder-'+side,-.17-step*.68-.25*bend,sign*(.14+.24*stride))
      limb(a,'elbow-'+side,-.24-.7*stride-.48*bend)
    }
    pin(a,x,z)
    shift(a,v(0,.012+lift-sole(a.feet),0))
  }
  const jump=Math.max(0,1-((f-27)/12)**2)
  const sprint=pulse(-4,7,21), pivot=s(40,59), retreat=s(100,144)
  const x=(record.v4?.158*pulse(10,26,43):0)-.16-.17*s(0,22)+.27*pivot-.3*retreat-.19*pulse(27,39,58)
  const z=1.53+(record.v4?.46*pulse(12,26,45):0)-2.58*s(-2,26)+.24*s(30,46)+1.65*retreat
  const yaw=Math.PI-.99*s(12,26)+2.5*s(39,63)-3.11*s(67,81)-1.72*s(91,113)+1.09*s(130,152)
  pose(K,x,z,yaw,.12+.31*sprint+.28*pulse(32,40,52)+.13*hit(66),.42*pulse(9,15,21)+.67*pulse(34,40,54)+.22*pulse(58,69,90),.74*sprint+.4*pulse(98,117,143),f*.51,.69*jump)
  pose(P,.58-.23*s(108,150),1.68-.71*s(111,149),-2.61+.82*s(106,148),.08+.13*hit(27),.09*hit(66),.24*pulse(108,127,150),f*.4)
  const recoil=s(27,record.v4?49:41)
  pose(L,.41-.41*recoil,-.99-.72*recoil,-.94+.94*recoil,-.49*pulse(26,33,49)+.17*recoil,.95*s(30,48),0,1)
  if(record.v4){
    const brace=pulse(3,22,44)
    limb(L,'shoulder-left',-.14-.23*brace,-.2-.62*brace)
    limb(L,'elbow-left',-.24-.39*brace)
    limb(L,'shoulder-right',-.17-.28*pulse(11,26,39),.21+.53*brace)
    limb(L,'elbow-right',-.29-.39*pulse(10,24,44))
    L.h.rotation.x-=.33*pulse(26,30,44)
    L.h.rotation.y+=.31*pulse(27,35,53)
    const threat=pulse(89,104,121)
    limb(K,'shoulder-right',-.18-1.08*threat,.14+.72*threat)
    limb(K,'elbow-right',-.35-1.69*threat)
    K.h.rotation.x+=.26*threat
    if(f>88){
      limb(L,'shoulder-right',-.21-1.45*threat,.21+.27*threat)
      limb(L,'elbow-right',-.39-1.24*threat)
    }
  }
  if(recoil){
    for(const side of sides){
      limb(L,'hip-'+side,-1.47*recoil,side==='left'?-.26:.26)
      limb(L,'knee-'+side,.62*recoil)
      limb(L,'foot-'+side,-.21*recoil)
    }
    shift(L,v(0,(.59-pos(L.b).y)*recoil,0))
    const dy=sole(L.feet);if(dy<0)shift(L,v(0,.01-dy,0))
  }
  for(const [a,sign,at] of [[B,-1,66],[R,1,82]]){
    const advance=s(at-29,at-2), fall=s(at,at+23)
    const px=sign*(1.38-.81*advance+1.41*fall)
    pose(a,px,-1.47+.66*advance-1.02*fall,-sign*1.52,.16*advance-.23*hit(at+4),.15*advance,.32*pulse(at-26,at-13,at),f*.43)
    if(record.v4){
      const guard=pulse(at-37,at-13,at+10),flinch=pulse(at-1,at+5,at+20)
      a.h.rotation.y+=sign*(.39*pulse(16,31,at-4)-.41*flinch)
      a.h.rotation.x+=.29*flinch
      limb(a,'shoulder-left',-.13-1.21*guard-.39*fall,-.17-.7*fall)
      limb(a,'elbow-left',-.25-1.23*guard-.43*fall)
      limb(a,'shoulder-right',-.18-.62*guard,.14+.74*fall)
      limb(a,'elbow-right',-.35-.53*guard-.44*fall)
    }
    if(fall){
      if(record.v4){
        const fold=pulse(at,at+10,at+29)
        for(const side of sides){
          const q=side==='left'?1:-1
          limb(a,'hip-'+side,-fold*(.77+.22*q)-fall*(.31+.22*q),q*.13)
          limb(a,'knee-'+side,.08+fold*(1.29+.22*q)+fall*(.39+.29*q))
          limb(a,'foot-'+side,-.43*fold-.21*fall)
        }
        a.b.rotation.x+=.16*fold
      }
      a.o.rotation.set(-1.48*fall,-sign*1.52,record.v4?sign*.29*fall:0,'YXZ')
      pin(a,px,-.81-1.02*fall)
      shift(a,v(0,(.26-pos(a.b).y)*fall,0))
      if(sole(a.feet)<0)shift(a,v(0,.01-sole(a.feet),0))
    }
    if(advance&&!fall){
      const target=pos(K.b).lerp(pos(K.h),.4)
      touch(a,'right',pos(joint(a,'hand-right')).lerp(target,pulse(at-19,at-4,at+6)))
    }
  }
  for(const [side,a,at] of [['right',L,27],['left',B,66],['right',R,82]]){
    const amt=pulse(at-8,at,at+9)
    if(!amt)continue
    const target=pos(a.b).lerp(pos(a.h),a===L?.85:.25)
    if(record.v4&&a===L)target.add(v(-.11,.015,.11))
    const hand=pos(joint(K,'hand-'+side))
    touch(K,side,hand.lerp(target,amt))
  }
  if(f>137)touch(P,'left',pos(joint(P,'hand-left')).lerp(pos(joint(K,'shoulder-right')),s(137,155)))
  const shake=.046*(hit(27)+hit(66)+hit(82))
  if(record.v4){
    if(f<26)aim(v(4.14-.75*s(0,26),1.37,2.52-1.23*s(0,26)),v(-.04,1.12+.34*jump,z-.69),48)
    else if(f<41)aim(v(2.07,1.62+shake,.36),v(.12,1.78-.57*recoil,-1.03),43)
    else if(f<62)aim(v(2.94,1.62,2.68),v(-.12,1.02,-1.03),43)
    else if(f<89)aim(v(-.53,1.48+shake,2.71),v(-.39+.73*s(66,82),1.05,-.89),44)
    else if(f<123)aim(v(3.21,1.66,1.03),v(.08,.94,-.98+.65*s(103,123)),43)
    else aim(v(2.21,2.04+1.66*s(123,169),4.31),v(0,.82,-.21),42)
    return
  }
  if(f<26)aim(v(3.43-.87*s(0,26),1.03,1.92-1.52*s(0,26)),v(-.12,1.07+.44*jump,z-.31),42)
  else if(f<41)aim(v(.24,1.58+shake,.67),v(.06,1.78-.44*recoil,-1.1),38)
  else if(f<62)aim(v(2.94,1.42,1.99),v(-.13,1.08,-1.03),38)
  else if(f<123)aim(v(-.28-.68*s(62,123),1.32+shake,1.36+.08*s(67,117)),v(-.35+.75*s(64,82)-.39*s(85,112),1.02-.27*s(81,111),-.74),52)
  else aim(v(2.21,2.04+1.66*s(123,169),4.31),v(0,.82,-.21),42)
}
