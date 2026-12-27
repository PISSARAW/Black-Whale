import {holdPhone} from '/handset.ts'

export function intercept({record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth}){
  const f=record.trip+u*(record.n-1),s=(a,b)=>smooth(f,a,b),beat=(a,b,c)=>s(a,b)*(1-s(b,c))
  const B=role('bretelles'),R=role('fourrure')
  function block(a,x,z,yaw,lean,look,bend,d=0,effort=0){
    save(a.o);save(a.b);save(a.h)
    a.o.rotation.set(0,yaw,0)
    a.b.rotation.set(lean,0,0)
    a.h.rotation.set(look-lean*.55,0,0)
    for(const side of ['left','right']){
      const sign=side==='left'?-1:1,ph=d*6.28+(sign<0?Math.PI:0)
      const swing=.38*effort*Math.cos(ph),lift=.62*effort*Math.max(0,Math.sin(ph))
      limb(a,'hip-'+side,-1.34*bend-swing-lift*.45,sign*.08)
      limb(a,'knee-'+side,.055+2.01*bend+lift)
      limb(a,'foot-'+side,-.055-.67*bend+swing-.55*lift)
      limb(a,'shoulder-'+side,-.11+swing,sign*.135)
      limb(a,'elbow-'+side,-.27-.18*effort)
    }
    pin(a,x,z);shift(a,v(0,.01-sole(a.feet),0))
  }
  const advance=s(10,87),back=s(107,162),trap=beat(88,105,127)
  block(L,.93*advance*(1-back)+.41*beat(107,134,168),-1.62+1.94*(advance-back),.27-1.1*advance+.83*back,.07*advance-.12*trap,.23*advance,.09*trap,1.96*(advance-back),beat(10,29,89)+beat(123,143,194))
  limb(L,'shoulder-left',-.24-1.05*beat(0,17,46),-.25-.55*trap)
  limb(L,'elbow-left',-.35-.5*beat(11,26,43))
  limb(L,'hip-left',-.45*trap,-.18*trap)
  limb(L,'knee-left',.07+.19*trap)
  limb(L,'foot-left',.27*trap)
  if(trap){
    const hip=L.o.getObjectByName('hip-left'), ankle=L.o.getObjectByName('foot-left')
    const planted=L.o.getObjectByName('foot-right')
    limb(L,'hip-right',-.48*trap,.075)
    limb(L,'knee-right',.94*trap)
    limb(L,'foot-right',-.46*trap)
    shift(L,v(0,.01-sole([planted]),0))
    const local=p=>hip.parent.worldToLocal(p.clone())
    const h=local(pos(hip)),foot=local(pos(ankle)),target=local(v(.29,.11,.61))
    const q=hip.quaternion.clone()
    const delta=q.clone().setFromUnitVectors(foot.sub(h).normalize(),target.sub(h).normalize())
    hip.quaternion.slerp(q.premultiply(delta),trap)
  }
  // The trip overrides the walk cycle after its initial sole constraint.
  if(record.v41){
    const floor=sole(L.feet)
    if(floor<.009)shift(L,v(0,.009-floor,0))
  }
  const fall=s(107,134),rise=s(155,195),walk=s(63,108)
  block(P,.62-.22*walk+.16*rise,1.16-.46*walk+.39*rise,3.04+1.78*rise,.06,.12+.17*walk,.75*rise,.66*walk,beat(65,81,106))
  const lean=fall*(1-rise)
  if(lean){
    P.o.rotation.set(1.39*lean,3.04+1.78*rise,0,'YXZ')
    pin(P,.4+.16*rise,.7-.55*lean+.39*rise)
    shift(P,v(0,(.301-pos(P.b).y)*lean,0))
    if(sole(P.feet)<.008)shift(P,v(0,.008-sole(P.feet),0))
    for(const side of ['left','right']){
      limb(P,'shoulder-'+side,-1.3*lean,(side==='left'?-1:1)*.25)
      limb(P,'elbow-'+side,-.53*lean)
    }
  }
  const tel=P.o.getObjectByName('Téléphone')
  if(tel){
    save(tel)
    const stow=s(63,93)
    tel.visible=f<92
    if(tel.visible){
      holdPhone(P.o,tel,1-s(42,82),1-s(21,62))
      const bag=P.b.localToWorld(v(.052,-.057,.211))
      tel.position.lerp(tel.parent.worldToLocal(bag),stow)
      touch(P,'right',pos(tel))
    }
    const arm=P.o.getObjectByName('shoulder-right'), elbow=P.o.getObjectByName('elbow-right')
    const down=s(87,106)
    if(f>=87){
      const bag=P.b.localToWorld(v(.052,-.057,.211))
      touch(P,'right',bag)
      const qa=arm.quaternion.clone(),qe=elbow.quaternion.clone()
      limb(P,'shoulder-right',-.11,.135);limb(P,'elbow-right',-.27)
      arm.quaternion.slerp(qa,1-down);elbow.quaternion.slerp(qe,1-down)
    }
  }
  if(lean){
    for(const side of ['left','right']){
      limb(P,'hip-'+side,-.16*lean-.94*rise,side==='left'?-.14:.14)
      limb(P,'knee-'+side,.08+.67*beat(110,133,164)+1.42*rise)
      limb(P,'shoulder-'+side,-.11-.68*lean,side==='left'?-.19:.19)
      limb(P,'elbow-'+side,-.27-.60*lean)
    }
  }
  if(lean){
    const floor=sole(P.feet)
    if(floor<.009)shift(P,v(0,.009-floor,0))
    P.h.rotation.x=(record.v41?.26*rise:0)-.36*lean
  }
  const help=s(109,154)
  block(K,-.66+.49*help,.84+.21*help-.93*beat(110,153,196),2.77-.92*s(42,72)-.29*help,.04+.24*help,.18*s(43,70)+.26*lean,.92*help-.19*rise,.62*help,beat(109,123,150))
  if(help)touch(K,'left',pos(K.o.getObjectByName('hand-left')).lerp(pos(P.o.getObjectByName('shoulder-right')),help))
  const flinch=beat(104,131,171)
  block(B,-1.38-.2*flinch,-1.47,.62,.06+.19*flinch,.08+.14*flinch,.12*flinch)
  limb(B,'shoulder-right',-.48-.5*flinch,.21);limb(B,'elbow-right',-1.09-1.04*flinch)
  block(R,1.38+.27*advance,-1.47+.31*advance,-.54,.1*flinch,.15*flinch,0)
  limb(R,'shoulder-left',-.21-1.23*beat(14,58,118),-.19);limb(R,'elbow-left',-.29-.47*flinch)
  if(f<43)aim(v(2.45,1.86,3.78-.71*s(0,43)),v(.08,1,-.38),42)
  else if(f<74)aim(v(3.43,1.42,1.87),v(.22,1.2,.36),44)
  else if(f<116)aim(v(1.47,.53,1.97),v(.52,.39,.53),38)
  else aim(v(3.6-.61*s(116,196),1.56+.64*lean,1.73+2.25*rise),v(.17,.8-.14*lean,.31),43)
}
