import {fightV5} from '/fight-v5.js'
import {sleeves} from '/sleeves-v42.js'
import {caravan} from '/caravan-v42.js'
import {drops,mirror} from '/sequences.ts'
import {perform} from '/performance-v4.js'
import {intercept} from '/trip-v34.js'
import {shopCoins} from '/coins-v34.js'
import {streetFight} from '/street-v34.js'
export function inspect(T, world, cam, record, fix, current) {
  const id = record.ref,
    list = [],
    v = () => new T.Vector3(),
    box = new T.Box3()
  world.traverseVisible((o) => {
    if (!o.userData.role) return
    const get = (n) => o.getObjectByName(n),
      h = get('manga-face')?.parent,
      b = get('torso')
    if (!b || !h) return
    const feet = ['left', 'right'].map((s) => get('foot-' + s)).filter(Boolean)
    const hands = ['left', 'right'].map((s) => get('hand-' + s)).filter(Boolean)
    const stat = {
      role: o.userData.role,
      g: o.userData.acting?.gesture || '',
      min: 999,
      max: -999,
      jump: 0,
      hand: 0,
      seen: 0,
      tilt: 0,
      change: 0,
    }
    list.push({ o, h, b, feet, hands, stat, prev: null, visible: o.visible })
  })
  const pos = (o) => o.getWorldPosition(v()),
    r = (n) => Math.round(n * 1000) / 1000
  const sole = (feet) => {
    let low = 999
    for (const f of feet) {
      f.updateWorldMatrix(true, true)
      let shoe = f.getObjectByName('Bottine') || f.getObjectByName('shoe-sole-and-toecap')
      if (shoe && shoe.visible) {
        box.setFromObject(shoe)
        low = Math.min(low, box.min.y)
      } else {
        f.traverseVisible((m) => {
          if (!m.isMesh) return
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
          box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
          low = Math.min(low, box.min.y)
        })
      }
    }
    return low
  }
  const coins=shopCoins(T,world,record,list)
  const patch = fix ? continuity(T, world, cam, current, id, list, sole, record) : null
  const pair=record.v42&&patch?caravan(T,world,cam,record,patch.save):null
  return {
    reset() {
      patch?.reset()
    },
    report: list.map((x) => x.stat),
    frame(u, measure) {
      patch?.run(u)
      if(record.v34&&!record.v5)patch?.separate(u,measure)
      patch?.acting?.(u)
      coins?.(u)
      if(!record.v5)patch?.finish(u)
      pair?.(u)
      if(measure&&!record.rejet&&record.v4&&['P52.02','P52.04','P53.01'].includes(id)&&(u===0||u===1)){
        const w=list.find(a=>a.stat.role==='temoin')
        w.stat['sleeve'+u]=['shoulder-left','elbow-left','shoulder-right','elbow-right'].map(key=>{
          const j=w.o.getObjectByName(key)
          return [j.rotation.toArray(),pos(j).toArray()]
        })
      }
      cam.updateMatrixWorld()
      for (const a of list) {
        const { o, h, b, feet, hands, stat: s } = a
        if (o.visible !== a.visible) {
          s.change++
          a.visible = o.visible
        }
        if (!o.visible) continue
        let y = sole(feet)
        if (!measure) continue
        const points = [pos(b), pos(h), ...hands.map(pos), ...feet.map(pos)]
        const center = points[0]
        if (!s.hits) s.hits = {}
        function check(name, flag) {
          if (flag) s.hits[name] = (s.hits[name] || 0) + 1
        }
        const room =
          s.room?.[0] || world.children.find((x) => x.visible && !x.userData.role && x.name)?.name
        const x = center.x,
          z = center.z
        if (room === 'Cabinet du doyen') {
          check('bureau', Math.abs(x) < 1.76 && z > -1.57 && z < -0.13)
          check('paroi', Math.hypot(x, z) > 4.63 && z < 0)
        }
        if (room === 'Alcôve familiale') {
          check('paroi', Math.hypot(x, z) > 3.71)
          if (id.startsWith('P18.') || (record.retour==='examen' && record.start>=117*24 && record.start<222*24)) {
            check(
              'pupitre',
              Math.abs(Math.abs(x) - 1.13) < 0.84 &&
                Math.min(Math.abs(z + 0.89), Math.abs(z - 1.04)) < 0.45,
            )
          } else check('table', Math.abs(x) < 1.51 && Math.abs(z + 0.04) < 0.74)
        }
        if (id === 'race' && ['kurapika', 'pairo'].includes(s.role))
          check('sortie', Math.abs(x) > 1.65 || z < -0.25)
        if (a.prev)
          points.forEach((p, i) => {
            const k = i < 2 ? 'jump' : i < 4 ? 'hand' : 'foot'
            s[k] = Math.max(s[k] || 0, r(p.distanceTo(a.prev[i])))
          })
        a.prev = points
        const snapshot = points.slice(0, 2).map((p) => p.toArray().map(r))
        if (!s.start) {
          s.start = snapshot
          s.feet = feet.map((f) => pos(f).toArray().map(r))
          s.room = world.children
            .filter((x) => x.visible && !x.userData.role)
            .map((x) => x.name)
            .filter(Boolean)
            .slice(0, 5)
        }
        s.end = snapshot
        s.tilt = Math.max(
          s.tilt,
          r(Math.abs(points[1].y - points[0].y) / Math.max(0.001, points[0].distanceTo(points[1]))),
        )
        s.min = Math.min(s.min, r(y))
        s.max = Math.max(s.max, r(y))
        if (
          points.some((p) => {
            const q = p.clone().project(cam)
            return Math.abs(q.x) < 1.07 && Math.abs(q.y) < 1.07 && Math.abs(q.z) < 1
          })
        )
          s.seen++
      }
    },
  }
}

import { reach, pos } from '/returnCast.ts'
const smooth = (u, a = 0, b = 1) => {
  const t = Math.max(0, Math.min(1, (u - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function continuity(T, world, cam, current, id, list, sole, record) {
  const v = (...p) => new T.Vector3(...p),
    role = (r) => list.find((x) => x.stat.role === r)
  const K = role('kurapika'),
    P = role('pairo'),
    D = role('lukso-elder'),
    E = role('examinateur'),
    L = role('meneur')
  const is = (keys) => keys.split(' ').includes(id)
  const office = !!world.getObjectByName('Cabinet du doyen')
  const family = !!world.getObjectByName('Lukso · intérieur familial')
  const hall = !!world.getObjectByName('Épreuve écrite · pupitres, copies et tableau')
  const camp = !!world.getObjectByName('Abri · tapis et dictionnaire')
  const shop = !!world.getObjectByName('Rayon des jouets')
  const street = world.children.some((m) => m.name.startsWith('Faubourg de Nancha'))
  if (is('P35.04 P33.02')) {
    // Reverse angle looks past the original open edge of the shop set.
    const wall = (color, x, y, z, w, h, d) => {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }))
      mesh.position.set(x, y, z)
      world.add(mesh)
    }
    wall(0x916a45, 0, 2.4, 6.1, 28, 5, 0.15)
    for (let i = -6; i <= 6; i++) {
      wall(0xffecc9, i * 2, 2.61, 5.99, 1.88, 3.54, 0.08)
      wall(0x694125, i * 2, 2.61, 5.93, 0.058, 3.54, 0.08)
    }
    for (const y of [0.8, 3.4, 4.42]) wall(0x523321, 0, y, 5.9, 28, 0.125, 0.11)
  }
  const undo = []
  function save(o) {
    const p = o.position.clone(),
      q = o.rotation.clone()
    undo.push(() => {
      o.position.copy(p)
      o.rotation.copy(q)
    })
  }
  function shift(a, d) {
    const o = a.o
    save(o)
    o.position.copy(o.parent.worldToLocal(pos(o).add(d)))
  }
  function pin(a, x, z) {
    if (!a) return
    const c = pos(a.b)
    shift(a, v(x - c.x, 0, z - c.z))
  }
  function turn(a, y) {
    if (a) {
      save(a.o)
      a.o.rotation.y = y
    }
  }
  function aim(eye, at, fov, near = 0.04) {
    cam.position.copy(eye)
    cam.near = near
    cam.fov = fov
    cam.lookAt(at)
    cam.updateProjectionMatrix()
  }
  function limb(a, name, x, z = 0) {
    const o = a.o.getObjectByName(name)
    if (!o) return
    save(o)
    o.rotation.set(x, 0, z)
  }
  function ground(a, y) {
    const low = sole(a.feet)
    if (Number.isFinite(low) && Math.abs(low - y) < 0.65) shift(a, v(0, y - low, 0))
  }
  function seat(a) {
    for (const s of ['left', 'right']) {
      const sign = s === 'left' ? -1 : 1
      limb(a, 'hip-' + s, -1.59, sign * 0.29)
      limb(a, 'knee-' + s, 0.21, sign * 0.05)
      limb(a, 'foot-' + s, 0.69)
    }
  }
  function touch(a, side, target) {
    for (const j of ['shoulder', 'elbow']) save(a.o.getObjectByName(j + '-' + side))
    reach(a.o, side, target, record.bureau526 && a===K ? [0,-1,-1.15] : [side === 'left' ? -1 : 1, -1, 0.1])
  }
  const travel = is(
    'race woods approach P11.04 P06.06 P05.01 P31.01 P31.06 P37.01 P38.03-A P53.05 P53.06',
  )
  const shots = is('P12.06 P02.01 P13.01 P02.05 P19.04 P23.01')
  const arms42=record.v42?sleeves(T,list,record,world,save):null
  const clasp=u=>!record.v41?1:id==='P23.03'?smooth(u,.66,.94):id==='P23.05'?1-smooth(u,.36,.78):0
  const prop=(name,create)=>{
    const existing=world.getObjectByName(name)
    if(existing)return existing
    const o=create();o.userData.panel=true;return o
  }
  const bottle=record.v41&&is('P23.07 P24.08 P24.09')?prop('Collyre',()=>drops(world,0,0,0)):null
  const glass=record.v41&&is('P55.01 P55.05')?prop('Miroir de poche',()=>mirror(world)):null
  function finish(u){
    if(!record.v41)return
    function relax(a,side){
      limb(a,'shoulder-'+side,-.11-.034*Math.sin(5*u),side==='left'?-.17:.17)
      limb(a,'elbow-'+side,-.24)
    }
    const hand=(a,s)=>pos(a.o.getObjectByName('hand-'+s))
    if(id==='P49.08'&&L){
      const c=pos(L.h),front=L.h.getWorldDirection(v())
      front.y=0;front.normalize()
      const eye=c.clone().addScaledVector(front,1.52-.13*smooth(u,.06,.91))
      eye.add(v(.29*front.z,-.12,-.29*front.x))
      aim(eye,c.add(v(0,-.085,0)),34)
    }
    if(id==='P49.04'&&P)for(const s of ['left','right'])relax(P,s)
    if(id==='P23.06'&&K&&P){
      for(const [a,sign] of [[K,-1],[P,1]]){
        save(a.o);a.o.rotation.set(0,sign*(1.46+1.4*smooth(u,.05,.7)),0,'YXZ')
        save(a.h);a.h.rotation.set(.03,sign*.08,0)
        for(const s of ['left','right'])relax(a,s)
      }
      aim(v(-.3,1.95,-1.92),v(-.29,1.18,.55),39,1.63)
    }
    if(id==='P23.07'&&P){
      const t=smooth(u,.04,.68),dt=Math.max(0,6-(1-u)*(record.n-1))/24
      touch(P,'right',P.o.localToWorld(v(.23,1.03+.23*t,.35)))
      bottle.visible=true
      bottle.position.copy(bottle.parent.worldToLocal(hand(P,'right').add(v(0,-.074-4.905*dt*dt,dt*.22))))
      bottle.rotation.set(.13+dt*4,0,.2)
      const c=pos(P.h).lerp(hand(P,'right'),.42)
      aim(c.clone().add(v(-.5,.04,-1.22)),c,36,.57)
    }
    if(is('P24.08 P24.09')&&K&&P){
      const give=id==='P24.08',t=give?smooth(u,.69,.97):1-smooth(u,.03,.31)
      if(t>0){
        const c=bottle.getWorldPosition(v()),dest=v(-.18,1.13,.53)
        for(const [a,x,y,s,dx] of [[P,-.59,1.37,'right',-.047],[K,.23,-1.75,'left',.047]]){
          const b=pos(a.b),dir=a.o.getWorldDirection(v()),yaw=Math.atan2(dir.x,dir.z)
          save(a.o);a.o.rotation.set(0,yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))*t,0,'YXZ')
          save(a.h);a.h.rotation.x+=(.16-a.h.rotation.x)*t;a.h.rotation.y*=1-t
          pin(a,b.x+(x-b.x)*t,b.z+(.6-b.z)*t)
          if(record.bureau526){
            relax(a,s==='left'?'right':'left')
            if(give ? a===K : a===P){
              a.o.rotation.y=y
              pin(a,x,.6)
              relax(a,s)
            }
          }
          if(record.bureau526&&a===K){
            limb(K,'shoulder-right',-.18,.38)
            limb(K,'elbow-right',-.39)
          }
          touch(a,s,hand(a,s).lerp(dest.clone().add(v(dx,0,0)),t))
        }
        bottle.visible=true
        bottle.position.copy(bottle.parent.worldToLocal(c.lerp(dest.add(v(0,.055,0)),t)))
        bottle.rotation.z*=1-t
        const q=cam.quaternion.clone()
        cam.position.lerp(v(-.17,1.38,-1.16),t)
        cam.lookAt(v(-.18,1.21,.59))
        cam.quaternion.slerp(q,1-t)
        cam.fov+=(39-cam.fov)*t;cam.near+=(.9-cam.near)*t;cam.updateProjectionMatrix()
        if(record.bureau526){
          // Cut to the receiving side before the handoff so the camera never crosses the desk.
          const c=pos(P.h).lerp(pos(K.h),.5)
          aim(v(-.17,1.52,-1.62),c.add(v(0,-.12,0)),39,1.5)
        }
      }
    }
    if(id==='P51.04')for(const [i,a] of [L,role('bretelles'),role('fourrure')].entries()){
      if(!a)continue
      const bend=1-smooth(u,.025+.072*i,.34+.064*i),bow=smooth(u,.5,.68)*(1-smooth(u,.82,.99))
      save(a.b);save(a.h)
      a.b.rotation.set(.37*bend+.51*bow,0,0)
      a.h.rotation.set(.13+.12*bow,-.09*(i-1),0)
      for(const s of ['left','right']){
        limb(a,'hip-'+s,-1.42*bend,(s==='left'?-1:1)*.14)
        limb(a,'knee-'+s,2.1*bend)
        limb(a,'foot-'+s,-.68*bend)
        relax(a,s)
        limb(a,'shoulder-'+s,.44*bow-.4*bend,s==='left'?-.18:.18)
      }
      ground(a,.012)
    }
    // On the three street rigs, the neck and shoulders are siblings of
    // the chest. Carry their anchors through the same rotation as the jacket.
    if(record.fight!=null||id==='P51.04'){
      for(const a of [L,role('bretelles'),role('fourrure')]){
        if(!a)continue
        for(const socket of [a.h,a.o.getObjectByName('shoulder-left'),a.o.getObjectByName('shoulder-right')]){
          if(!socket||socket.parent!==a.b.parent)continue
          save(socket)
          socket.position.sub(a.b.position).applyQuaternion(a.b.quaternion).add(a.b.position)
          if(socket===a.h)socket.quaternion.premultiply(a.b.quaternion)
        }
      }
    }
    if(is('P54.01 P54.04')){
      const m=world.getObjectByName('Miroir de poche')
      if(m)m.visible=false
      if(K){relax(K,'right');save(K.h);K.h.rotation.y=-.12}
    }
    if(glass&&K){
      const t=id==='P55.01'?smooth(u,.36,.81):1,c=pos(K.h)
      save(K.h);K.h.rotation.y=.36*t;K.h.rotation.x=.16+.18*(1-t)
      touch(K,'right',c.clone().add(v(.41,-.69+.31*t,.18)))
      glass.visible=true
      glass.position.copy(glass.parent.worldToLocal(hand(K,'right').add(v(0,.235,0))))
      glass.lookAt(c)
      const prompt=id==='P55.01'
      const eye=prompt?v(1.97-.21*t,.53,.42):v(.21,.12,1.37-.24*smooth(u,.12,.87))
      aim(c.clone().add(eye),c.add(v(.09,-.105,prompt?-.15:0)),prompt?38:34)
    }
  }
  const visitors = is('P21.05 P22.01 P22.03-A P22.05')
  return {
    save,
    reset() {
      while (undo.length) undo.pop()()
    },
    finish(u){
      finish(u);arms42?.(u)
      if(record.blockade){
        const t=(record.clock+u*(record.n-1))/24
        for(const [a,side,start] of [[role('bretelles'),-1,.25],[L,0,1.3],[role('fourrure'),1,2.1]]){
          const q=smooth(t,start,start+3.1),speed=Math.sin(Math.PI*q)
          const stride=.42*speed*Math.sin(q*15.7)
          shift(a,v(side*(q-1)*.86,0,1.64*(q-1)))
          for(const [leg,d] of [['left',1],['right',-1]]){
            limb(a,'hip-'+leg,d*stride,-d*.14)
            limb(a,'knee-'+leg,.07+.54*speed*Math.max(0,d*Math.cos(q*15.7)))
          }
          ground(a,.012)
          save(a.h);a.h.rotation.y+=side*.29*Math.sin(Math.PI*q)
        }
        if(id==='P39.01')aim(v(1.46-1.41*u,1.52-.31*u,8.94-2.04*u),v(0,1.03,-.42),38)
      }
    },
    acting:record.v4?perform(T,list,record,save,sole,pos):null,
    separate(u,measure) {
      if(record.v4){
        const pan=smooth(u,0,1)
        if(id==='P27.07'&&K){
          const c=pos(K.h)
          const axis=v(1.43-.26*pan,.13,1.56).applyQuaternion(K.o.quaternion)
          axis.y=.12
          c.y-=.21
          aim(c.clone().add(axis),c,36)
        }
        if(id==='P52.04'){
          const woman=role('temoin')
          const raise=smooth(u,.06,.24)*(1-smooth(u,.64,.94))
          limb(woman,'shoulder-left',-1.77-.64*raise,-.37)
          limb(woman,'elbow-left',-.26-.32*raise)
          aim(v(-.14,1.48,.99-.088*pan),v(0,1.41,.03),35)
        }
        if(id==='P26.06')aim(v(0,82,1),v(-.19+.38*pan,81.97+.1*pan,0),37-5*pan)
        if(id==='P10.05'&&K&&P){
          const c=pos(K.h).lerp(pos(P.h),.12+.76*smooth(u,.32,.71))
          aim(v(.32,1.28,-.48),c.add(v(0,-.18,0)),51)
        }
        if(id==='P11.05'&&K){
          save(K.h);K.h.rotation.y+=.31*Math.sin(Math.PI*smooth(u,.25,.83))
          const call=Math.sin(Math.PI*smooth(u,.19,.91))
          limb(K,'shoulder-right',-.13-1.11*call,.16+.15*call)
          limb(K,'elbow-right',-.31-.46*call)
        }
      }
      if(id==='P18.05'&&D){
        const c=pos(D.h)
        const d=smooth(u,.06,.8)
        aim(c.clone().add(v(.81,.08,1.81-.35*d)),c.add(v(.01,-.11,0)),37)
        save(D.h);D.h.rotation.y=.04-.29*d
      }
      if(visitors){
        const a=role('candidate'),b=role('candidat-clair'),c=role('candidat-brun')
        if(record.v41&&b&&c){
          const dir=b.o.getWorldDirection(v())
          save(c.o);c.o.rotation.set(0,Math.atan2(dir.x,dir.z)-.83,0,'YXZ')
        }
        if(id==='P22.01'&&a&&c){
          const focus=pos(a.h).lerp(pos(c.h),.12+.76*smooth(u,.07,.94))
          aim(focus.clone().add(v(-1.48,.06,.53)),focus.add(v(0,-.08,0)),34)
        }
        if(id==='P22.03-A'&&b){
          const center=pos(b.h)
          aim(center.clone().add(v(-1.81,.12,-.37)),center.add(v(0,-.16,0)),37)
        }
        if(id==='P22.05'&&D){
          const center=pos(D.h)
          aim(center.clone().add(v(1.31,.04,1.23)),center.add(v(0,-.06,0)),34)
        }
        for(const [i,z] of [a,b,c].entries())if(z){
          save(z.h);z.h.rotation.y=(record.v41?.05:.27)*Math.sin(4*u+2*i)
          z.h.rotation.x=record.v41?.04:.15*Math.sin(3*u+i)
        }
      }
      if(record.v4&&id==='P32.04'&&K){
        const c=pos(K.h)
        save(K.h);save(K.b)
        const glance=smooth(u,.17,.41)
        K.h.rotation.y=.23-.88*glance
        K.h.rotation.x=.1-.17*glance
        K.b.rotation.y=.08-.23*smooth(u,.29,.69)
        const eye=K.o.localToWorld(v(-.28,1.39,1.53-.19*smooth(u,.07,.87)))
        aim(eye,c.add(v(0,-.08,0)),36)
      }
      if(id==='P32.05'&&P&&L){
        const pivot=P.o.parent
        const reachOut=smooth(u,.03,.29),fall=smooth(u,.29,.69),withdraw=smooth(u,.33,.81)
        const step=reachOut-withdraw
        if(pivot.name==='Appui au sol'){
          save(pivot)
          pivot.rotation.set(-1.52*fall,3.04,0,'YXZ')
          pivot.position.set(.46,.248+.592*Math.cos(fall*1.57),-.32-.39*(1-fall))
          for(const side of ['left','right']){
            const sign=side==='left'?-1:1
            limb(P,'hip-'+side,sign<0?-.12*fall:-.58*fall,sign*.08)
            limb(P,'knee-'+side,.07+(sign>0?.97:.11)*fall)
            limb(P,'shoulder-'+side,-.16-.91*Math.sin(Math.PI*fall),sign*(.14+.62*fall))
          }
          if(record.v4){
            const fold=Math.sin(Math.PI*fall)
            pivot.rotation.z=.18*fold
            save(P.h);P.h.rotation.x+=.33*fold
            for(const side of ['left','right']){
              const sign=side==='left'?-1:1
              limb(P,'hip-'+side,-(.35+.21*sign)*fall-.59*fold,sign*.15)
              limb(P,'knee-'+side,.09+(.61+.39*sign)*fall+.91*fold)
              limb(P,'elbow-'+side,-.28-.9*fold-.28*fall)
              limb(P,'shoulder-'+side,-.16-(.66+.23*sign)*fold,sign*(.14+.68*fall))
            }
          }
          if(sole(P.feet)<.008)ground(P,.008)
        }
        pin(L,.14*step,-1.97+.65*step);turn(L,.26)
        save(L.b);L.b.rotation.x=.25*step
        const shoulder=pos(P.o.getObjectByName('shoulder-right'))
        const hand=pos(L.o.getObjectByName('hand-right'))
        touch(L,'right',hand.lerp(shoulder,reachOut*(1-smooth(u,.33,.5))))
        const w=role('temoin')
        if(w){limb(w,'shoulder-right',-.18-1.11*fall,.13);limb(w,'elbow-right',-.38)}
        aim(v(-1.64,1.48+1.04*fall,.57+.68*fall),v(.26,1.04-.54*fall,-.79+.41*fall),49)
      }
      // Drive each stride from path length. Seats and baggage use the same path as the mount.
      const trackDist={'P31.01':2.65,'P31.06':2.47,'P37.01':2.84,'P38.01':2.94,'P38.03-A':2.81,'P53.05':3.63,'P53.06':4.56}[id]
      if(trackDist){
        const leaving=id==='P37.01', original=leaving?.52:is('P31.01 P31.06')?1.7:id==='P38.03-A'?0:1.1
        const walkers=leaving?[L,role('bretelles'),role('fourrure')]:[K,P]
        for(const [index,a] of walkers.entries()){
          if(!a?.o.visible)continue
          const axis=v(0,0,1).applyQuaternion(a.o.quaternion);axis.y=0;axis.normalize()
          if(is('P31.01 P31.06')){
            const sign=(a===K?1:-1)*(id==='P31.01'?1:-1)
            const x=sign*(.65-.22*u),z=(id==='P31.01'?1.1:-1.64)+trackDist*u+(a===K?.12:-.12)
            pin(a,x,z);turn(a,-sign*.088)
          }else{
            shift(a,axis.multiplyScalar((trackDist-original)*(u-.5)))
          }
          const cycle=trackDist*u/(leaving?1.19:.894)+index*.34
          for(const side of ['left','right']){
            const sign=side==='left'?-1:1,phase=(cycle+(sign<0?.5:0))%1
            const swing=phase<.5?.37*(1-4*phase):-.37+.74*smooth(phase,.5,1)
            const knee=.055+(phase>.5?.76*Math.sin((phase-.5)*Math.PI*2):0)
            limb(a,'hip-'+side,-swing-.46*knee,sign*.028)
            limb(a,'knee-'+side,knee)
            limb(a,'foot-'+side,swing-.54*knee)
            limb(a,'shoulder-'+side,.82*swing-.13,sign*.11)
            limb(a,'elbow-'+side,-.26-.16*Math.abs(swing))
          }
          ground(a,.012)
        }
        if(is('P38.01 P38.03-A P53.05 P53.06'))for(const o of world.children){
          if(!o.visible||!['bat','selle'].includes(o.userData.role))continue
          save(o);o.position.addScaledVector(v(0,0,1).applyQuaternion(o.quaternion),(trackDist-original)*(u-.5))
        }
      }
      if(id==='P39.03'&&P){
        const close=smooth(u,.1,.61)
        for(const side of ['left','right']){
          const sign=side==='left'?-1:1
          limb(P,'shoulder-'+side,-.15-.12*close,sign*.145)
          limb(P,'elbow-'+side,-.33-.22*close)
          limb(P,'hand-'+side,.05)
        }
        limb(P,'shoulder-left',-.36-.08*close,-.085)
        limb(P,'elbow-left',-.58-.19*close,.19)
      }
      if(is('P42.05 P42.06'))for(const a of [K,P]){
        const relax=id==='P42.05'?smooth(u,.47,.86):1
        if(relax)for(const side of ['left','right']){
          for(const [joint,angle,z] of [['shoulder',-.13,side==='left'?-.14:.14],['elbow',-.31,0]]){
            const node=a.o.getObjectByName(joint+'-'+side)
            save(node)
            node.rotation.set(node.rotation.x*(1-relax)+angle*relax,node.rotation.y*(1-relax),node.rotation.z*(1-relax)+z*relax)
          }
        }
      }
      if(id==='P42.06')for(const a of [K,P]){
        for(const side of ['left','right']){
          const step=smooth(u,.03,.35),stride=Math.sin(step*Math.PI)
          limb(a,'hip-'+side,side==='left'?-.34*stride:.24*stride)
          limb(a,'knee-'+side,.06+(side==='left'?.43:.1)*stride)
          limb(a,'foot-'+side,-.06-.19*stride)
        }
        ground(a,.012)
      }
      if(is('P42.05 P42.06'))for(const [a,sign] of [[role('bretelles'),1],[role('fourrure'),-1]]){
        if(!a)continue
        save(a.h);a.h.rotation.y=sign*(.23+.085*Math.sin(5*u))
      }
      if(record.reel&&record.fight==null&&record.trip==null){
        const beat=Math.sin(Math.PI*u), turn=smooth(u,.1,.76)
        const codes={kurapika:'K',pairo:'P',temoin:'W',fourrure:'R',bretelles:'T',meneur:'L',accompagnatrice:'H','aide-lunettes':'A'}
        for(const [i,a] of list.entries()){
          if(!a.o.visible||a.o.parent.name==='Appui au sol'||pos(a.b).y<.49)continue
          const line=record.dialogue?.[codes[a.stat.role]]
          const frame=Math.round(u*(record.n-1))
          let stress=0
          for(let m=-3;m<=3;m++)stress+=(line?.[frame+m]?.[0]||0)/7
          const phase=i*2.39+record.n*.135,sec=u*record.n/24
          save(a.h);save(a.b)
          a.h.rotation.x+=beat*(.045*Math.sin(3.41*sec+phase)+.101*stress)
          a.h.rotation.y+=beat*(line?.length?.048:.105)*Math.sin(2.2*sec+phase)
          a.b.rotation.z+=beat*.022*Math.sin(2.75*sec+phase)
          a.b.rotation.x+=beat*(.018*Math.sin(3.1*sec+phase)+.048*stress)
          if(!a.stat.g&&!travel&&a!==K&&a!==P&&pos(a.b).y>.86){
            const arm=a.o.getObjectByName('elbow-left')
            if(arm){save(arm);arm.rotation.x-=beat*(.12+.11*Math.cos(2.7*sec+phase)+.28*stress)}
          }
        }
        if(is('P39.01 P39.02 P40.04 P41.01 P42.05 P42.06 P51.04')){
          const B=role('bretelles'),R=role('fourrure')
          if(B){
            save(B.h);B.h.rotation.z=.12-.21*turn
            limb(B,'shoulder-right',-.41-.84*beat,.22)
            limb(B,'elbow-right',-.87-.68*beat)
            limb(B,'shoulder-left',-.13,-.41)
            limb(B,'elbow-left',-1.1)
          }
          if(R){
            const jeer=id==='P42.06'&&!record.v41?Math.sin(Math.PI*smooth(u,.16,.89)):beat*.54
            limb(R,'shoulder-left',-.18-1.13*jeer,-.17-.38*jeer)
            limb(R,'elbow-left',-.62+.32*jeer)
            save(R.b);R.b.rotation.set(.035+.082*jeer,-.055*jeer,.024*Math.sin(5*u))
            save(R.h);R.h.rotation.set(.06-.16*jeer,-.19+.075*Math.sin(5*u),.032*jeer)
          }
          if(L&&id!=='P40.04'){
            limb(L,'shoulder-right',-.15-.33*beat,.21+.17*beat)
            limb(L,'elbow-right',-.21-.68*turn)
            save(L.h);L.h.rotation.y=.23*Math.sin(Math.PI*2*u)
          }
          if(L&&id==='P40.04'){
            const c=pos(L.h)
            aim(c.clone().add(v(.27,-.28,2.24-.42*turn)),c.add(v(.03,-.2,0)),39)
            save(L.h);L.h.rotation.y=.15-.32*turn
            limb(L,'shoulder-right',-.42-1.02*beat,.21)
            limb(L,'elbow-right',-.81+.61*beat)
          }
        }
        if(is('P34.06 P34.07 P35.02 P35.03')&&L){
          limb(L,'shoulder-left',-.14,-.17)
          limb(L,'elbow-left',-.35)
        }
        if(is('P34.06 P34.07 P35.02')){
          const lift=id==='P34.06'?0:id==='P34.07'?turn:1
          const center=v(.12-.23*lift,1.1+.53*lift,-1.05)
          aim(v(.32,1.42+.32*lift,id==='P35.02'?-.16:.64),center,id==='P35.02'?37:41)
        }
        if(record.v4&&id==='P35.03'&&u>.48){
          const q=smooth(u,.48,.97)
          aim(v(.78-.24*q,.32-.17*q,.54-.38*q),v(.34,.04,-.37),34)
        }
        if(id==='P37.06-A'){
          const woman=role('temoin'),c=pos(woman.h)
          if(record.v4){
            const give=smooth(u,.08,.54)-.48*smooth(u,.76,.98)
            limb(woman,'shoulder-left',-.13,-.17)
            limb(woman,'elbow-left',-.45)
            touch(woman,'right',woman.o.localToWorld(v(.18-.18*give,.87+.32*give,.21+.37*give)))
            save(woman.h);woman.h.rotation.x=.21-.26*give
          }
          aim(c.clone().add(v(.44,.02,1.76-.32*turn)),c.add(v(0,-.17,0)),36)
        }
        if(id==='P42.06'&&u>.18&&u<(record.v4?.49:.79)){
          const speaker=record.v41?L:role('fourrure'),c=pos(speaker.h)
          aim(c.clone().add(v(-.74,.01,1.95-.32*turn)),c.add(v(-.19,-.17,0)),37)
        }
        if(id==='P39.02'){
          const c=pos(role('bretelles').h)
          aim(c.clone().add(v(.96,.02,2.49-.56*turn)),c.add(v(.29,-.16,0)),39)
        }
        if(is('P49.04 P50.03 P53.04-A')&&P){
          limb(P,'shoulder-right',-.22-.37*beat,.14)
          limb(P,'elbow-right',-.33-.61*beat)
        }
        if(is('P30.01 P31.02 P32.01 P39.01 P52.01')) {
          cam.position.x+=.66*(turn-.5);cam.fov*=1.04-.105*turn
          cam.lookAt(current.at);cam.updateProjectionMatrix()
        }
      }
      if(!K?.o.visible||!P?.o.visible)return
      const mounted=pos(K.b).y>2&&pos(P.b).y>2
      const pairs=[[K.h,P.h,.485],[K.b,P.b,.49],[K.h,P.b,.422],[K.b,P.h,.422]]
      if(mounted){
        const axis=pos(P.b).sub(pos(K.b));axis.y=0
        if(is('P26.07-A P27.01 P27.03 P27.07 P26.07 P28.03 P28.04 P54.01 P54.04 P55.11')){
          const delta=axis.clone().normalize().multiplyScalar(-1.88*(u-.5))
          const mount=world.children.find(o=>o.userData.role==='selle'&&o.visible)
          if(mount){
            shift(P,delta);shift(K,delta);save(mount);mount.position.add(delta)
            cam.position.addScaledVector(delta,.88);cam.lookAt(current.at.clone().addScaledVector(delta,.93))
          }
        }
        const adjust=axis.clone().normalize().multiplyScalar((.617-axis.length())*.5)
        shift(P,adjust);shift(K,adjust.clone().negate())
      }
      // Resolve horizontal penetration without lifting either child's feet.
      const dir=pos(P.b).sub(pos(K.b));dir.y=0;dir.normalize()
      for(const [a,b,min] of pairs){
        const d=pos(b).sub(pos(a)), along=d.dot(dir)
        const sq=min*min-d.lengthSq()+along*along
        if(sq<=0||d.length()>=min)continue
        const adjust=dir.clone().multiplyScalar((Math.sqrt(sq)-along+.001)*.5)
        shift(P,adjust);shift(K,adjust.clone().negate())
      }
      if(id==='P42.05'){
        const release=smooth(u,.46,.88)
        limb(K,'shoulder-left',-.2,-.12);limb(K,'elbow-left',-.28)
        touch(K,'left',pos(P.o.getObjectByName('shoulder-right')).lerp(pos(K.o.getObjectByName('hand-left')),release))
      }
      for(const [a,b,min] of pairs){
        const d=pos(b).sub(pos(a)),dist=d.length()
        if(dist>=min)continue
        if(measure){
          const q=K.stat
          if(!q.overlap||dist<q.overlap[0])q.overlap=[+dist.toFixed(3),min,Math.round(u*(record.n-1)),a===K.h,b===P.h]
        }
      }
    },
    run(u) {
      const t = smooth(u)
      if(record.v5)return fightV5({T,world,record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth})
      if(record.trip!=null)return intercept({record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth})
      if(record.fight!=null)return streetFight({record,u,K,P,L,role,save,v,pos,aim,limb,touch,shift,pin,sole,smooth})
      for (const a of list) {
        if (!a.o.visible || !a.feet.length) continue
        const c = pos(a.b),
          r = a.stat.role
        if (window.v32 && id === 'sortie' && r === 'sheila') {
          // The prone pose rotates around its support, not the actor's local up.
          const lift = 0.008 - sole(a.feet)
          a.o.parent.position.y += Math.max(lift, lift * (1 - smooth(u, 0.7, 0.87)))
          continue
        }
        if (window.v32 && is('P16.08 P02.06') && a === K) ground(a, 0.012)
        if (c.y > 2.1 || c.y < -0.01 || a.o.parent.name === 'Appui au sol') continue
        if (is('P42.03 P42.02') && a === K) {
          const down = id === 'P42.02' ? smooth(u, 0.28, 0.96) : 1
          for (const side of ['left', 'right']) {
            limb(K, 'hip-' + side, -1.45 * down)
            limb(K, 'knee-' + side, 1.93 * down)
            limb(K, 'foot-' + side, -0.48 * down)
          }
          ground(K, 0.013)
        }
        if (id === 'P06.02' && a === P) ground(a, 0.012)
        if (
          camp ||
          (is('P09.01 P09.04 P09.02-A') && r === 'sheila') ||
          (is('P06.05 P06.07 P24.01 P24.05 P55.08 P55.08-A P37.02') && c.y < 0.7) ||
          (r === 'meneur' && c.y < 0.8 && id !== 'P51.02')
        ) {
          seat(a)
          const floor = office ? 0.085 : camp ? 0.038 : 0.007
          if (sole(a.feet) < floor) ground(a, floor)
        }
        if (office && c.y > 0.72 && !is('P23.05 P23.06 P24.08 P24.09 P20.01 P23.07')) {
          ground(
            a,
            0.085 +
              (id === 'P23.01' && a === K ? 0.115 * Math.sin(Math.PI * smooth(u, 0.27, 0.68)) : 0),
          )
        }
        if (family) ground(a, 0.047)
        if (hall && a !== K && a.stat.role !== 'candidat') ground(a, 0.047)
        if (
          (shop || street) &&
          c.y > 0.8 &&
          !is('P41.07 P42.01 P42.02 P44.01 P44.02 P45.01 P46.01 P51.02 P35.03 P34.07 P35.02')
        )
          ground(a, 0.009)
        if (
          is(
            'P58.02 P58.02-A P58.03 P59.01 P59.03-A P05.04 P05.06 P06.02 P09.03 P30.02 P30.04-A P38.02 P38.03-A',
          )
        )
          ground(a, 0.011)
        if (
          travel &&
          (a === K ||
            a === P ||
            (id === 'P37.01' && ['bretelles', 'fourrure', 'meneur'].includes(r)))
        ) {
          if (id === 'P37.01' && (a === K || a === P)) continue
          const speed = {
            race: 6.66,
            woods: 5.56,
            approach: 4.25,
            'P11.04': 4.74,
            'P06.06': 1.7,
            'P05.01': 1.7,
            'P31.01': 1.7,
            'P31.06': 1.7,
            'P37.01': 0.52,
          }[id]
          if (speed) {
            const d =
              (id === 'approach' ? speed * smooth(u, a === P ? 0.16 : 0, 1) : speed * u) +
              (a === P ? 0.32 : 0)
            for (const s of ['left', 'right']) {
              const phase =
                (d * 2 * Math.PI) / (id === 'race' || id === 'woods' ? 1.04 : 0.81) +
                (s === 'left' ? Math.PI : 0)
              const swing = 0.34 * Math.cos(phase),
                lift = 0.64 * Math.max(0, Math.sin(phase))
              limb(a, 'hip-' + s, -swing - lift * 0.45)
              limb(a, 'knee-' + s, lift + 0.04)
              limb(a, 'foot-' + s, swing - 0.55 * lift - 0.04)
              if (!is('P31.01 P31.06'))
                limb(a, 'shoulder-' + s, swing - 0.12, s === 'left' ? -0.1 : 0.1)
            }
          }
          ground(a, 0.01)
        }
      }

      if (is('P05.01 P05.04 P05.06 P06.02') && K && P) {
        const intro = id === 'P05.01',
          sit = id === 'P06.02' ? smooth(u, 0.5, 0.98) : 0
        const d = intro ? 1.47 * (1 - u) : 0
        pin(K, -3.39 - 0.35 * d, -0.04 + d)
        pin(P, -2.74 - 0.55 * d, -0.43 + d)
        turn(K, intro ? 2.91 - 1.06 * t : 1.86)
        turn(P, intro ? 2.86 + 1.79 * t : -1.52)
        if (sit) {
          for (const side of ['left', 'right']) {
            limb(P, 'hip-' + side, -1.59 * sit, side === 'left' ? -0.25 * sit : 0.25 * sit)
            limb(P, 'knee-' + side, 1.24 * Math.sin(sit * Math.PI) + 0.21 * sit)
            limb(P, 'foot-' + side, 0.5 * sit)
          }
          shift(P, v(0, -0.389 * sit, 0))
          if (sole(P.feet) < 0.008) ground(P, 0.008)
        }
        const focus = v(-3.07, 1.12 - 0.21 * sit, -0.22 + d)
        aim(
          intro
            ? v(-2.51, 2.02, 4.87 - 1.67 * t)
            : v(-3.12 + (id === 'P05.06' ? -0.6 : 0.34), 1.37, 1.57 - 0.19 * t),
          focus,
          intro ? 41 : 35,
        )
      }
      if (id === 'P09.04' && K && P) {
        ground(K, 0.012)
        ground(P, 0.012)
      }
      if (id === 'P06.03' && P) {
        const a = pos(P.h)
        aim(a.clone().add(v(0.64, 0.25, 1.32 - 0.19 * t)), a.add(v(0, -0.08, 0)), 32)
      }
      if (shots && K && D) {
        pin(D, 0, -1.97)
        pin(K, 0.35, 0.47)
        turn(K, -3)
        turn(D, 0.14)
        const side = id === 'P13.01' || id === 'P19.04' ? 1 : -1
        aim(v(side * (3.25 - 0.35 * t), 1.46, -0.38), v(0.12, 1.31, -0.74), 35, 0.45)
      }
      if (visitors) {
        const people = list.filter((a) => a !== D)
        people.forEach((a, i) => {
          pin(a, 2.13 + (i % 2) * 0.12, -1.57 + i * 0.81)
          turn(a, -1.27)
        })
        if (D) {
          pin(D, 0, -1.98)
          turn(D, 0.78)
        }
        aim(v(-0.71, 1.67, 1.45 - 0.36 * t), v(1.83, 1.42, -0.75), 32, 1.08)
      }
      if (family && is('P15.04 P16.07-A P16.06')) {
        pin(role('pere'), -1.09, -1.45)
        pin(role('mere'), -0.28, -1.55)
        pin(K, 0.71, -1.34)
        turn(role('pere'), 0.7)
        turn(role('mere'), 0.47)
        turn(K, -0.82)
        aim(v(0.2, 1.57, 1.54 - 0.25 * t), v(K ? -0.18 : -0.67, 1.48, -1.45), K ? 32 : 25, 1.08)
      }
      if (hall && K && is('P18.02 P18.03 P18.06')) {
        pin(K, 1.13, 1.67)
        turn(K, Math.PI)
        shift(K, v(0, 0.76 - pos(K.b).y, 0))
        pin(E, 0.14, 0.12)
        turn(E, 0.52)
        pin(D, -0.71, 0.12)
        turn(D, 0.73)
        save(K.h)
        K.h.rotation.y = 0.55
        K.h.rotation.x = -0.19
        aim(v(2.64 - 0.24 * t, 1.94, 3.32), v(0.26, 1.23, 0.86), 36, 1.22)
      }
      if (id === 'P11.02' && u > 0.55) {
        const p = smooth(u, 0.55, 0.88)
        aim(
          cam.position.clone().lerp(v(0.12, 1.16, -1.14), p),
          current.at.clone().lerp(v(0, 0.126, -0.58), p),
          cam.fov * (1 - p) + 32 * p,
        )
      }
      if (is('P18.02 P18.03 P18.04 P18.06 P18.07')) {
        const paper = world.getObjectByName('Copie corrigée')
        if (paper) paper.visible = false
      }

      if (id === 'P23.06') {
        if(record.v34)for(const a of list){
          if(a===K||a===P)continue
          const c=pos(a.b)
          turn(a,Math.atan2(-c.x,.7-c.z))
          save(a.h);a.h.rotation.y=.12*Math.sin(u*3+c.x)
        }
        pin(role('pere'), -2.13, 1.38)
        pin(role('mere'), -1.53, 1.87)
      }
      if (id === 'P23.01' && K) {
        for (const side of ['left', 'right']) {
          const d = Math.sin(Math.PI * smooth(u, 0.12, 0.87))
          limb(
            K,
            'shoulder-' + side,
            -0.13 - 0.49 * d,
            (side === 'left' ? -1 : 1) * (0.13 + 0.67 * d),
          )
          limb(K, 'elbow-' + side, -0.32 - 0.72 * d)
        }
      }
      if (id === 'P24.05-A' && K) {
        const center = pos(K.h)
        aim(center.clone().add(v(-0.53, 0.29, -1.01)), center.add(v(0, -0.08, 0)), 32, 0.62)
      }
      if (window.dubbed && id === 'P09.01' && K) {
        const sheila = role('sheila')
        if (u >= 1/3 && u < 2/3) {
          aim(v(-4.55,1.19,-3.18),pos(K.h).add(v(0,-.045,0)),36,.24)
        } else if (sheila) {
          aim(v(-3.92,1.42,-2.62),pos(sheila.h).add(v(0,-.06,0)),41)
        }
      }
      if (id === 'P33.02' && K) {
        const center = pos(K.h).add(v(0,-.08,0))
        const front = new T.Vector3(0,0,1).transformDirection(K.o.matrixWorld)
        aim(center.clone().addScaledVector(front,1.04-.12*t).add(v(.14,-.13,.1)),center,38)
        for(const side of ['left','right']){
          limb(K,'shoulder-'+side,-.26-.26*t,side==='left'?-.14:.14)
          limb(K,'elbow-'+side,-.32)
        }
      }
      if (id === 'P35.03' && P && L) {
        aim(v(.2,1.31,1.49-.23*t),v(.01,1.25-.36*t,-1.2),57)
      }
      if (id === 'P37.07') {
        const witness = role('accompagnatrice')
        if(witness)aim(v(.36,1.58,-1.16-.16*t),pos(witness.h).add(v(.16,-.12,0)),36)
      }
      if (id === 'P33.03' && P) {
        const pivot = P.o.parent
        if (pivot.name === 'Appui au sol') {
          save(pivot)
          pivot.rotation.set(-1.52 * (1 - smooth(u, 0.06, 0.65)),record.v34?3.04+.42*smooth(u,.62,.97):.29,0,'YXZ')
          const rise = smooth(u, 0.54, 1)
          for (const side of ['left', 'right']) {
            const bend = smooth(u, 0.04, 0.55) * (1 - rise)
            limb(P, 'hip-' + side, -1.32 * bend)
            limb(P, 'knee-' + side, 1.9 * bend)
            limb(P, 'foot-' + side, -0.58 * bend)
            limb(P, 'shoulder-' + side, -0.14 - 0.75 * bend, side === 'left' ? -0.31 : 0.31)
          }
          pivot.position.y = 0.248 + 0.32 * smooth(u, 0.05, 0.54) + 0.28 * rise
          const low = sole(P.feet)
          if (low < 0.008 || u > 0.55) ground(P, 0.009)
        }
      }
      if (id === 'P36.04' && K && P) {
        for (const [j, a] of [K, P].entries()) {
          pin(a, j ? 0.43 : -0.36, 0.62)
          turn(a, Math.PI)
          save(a.h)
          a.h.rotation.x += 0.39 * Math.sin(Math.PI * smooth(u, 0.13, 0.86))
        }
        for (const [j, a] of [role('bretelles'), L, role('fourrure')].entries())
          if (a) {
            pin(a, (j - 1) * 1.06, -1.98 - 0.93 * t)
            turn(a, Math.PI * smooth(u, 0.34, 0.78))
          }
        aim(v(0.43, 1.71, 3.43), v(0, 1.13, -0.39), 38)
      }
      if (id === 'P22.03' && P && K) {
        touch(K, 'right', pos(P.o.getObjectByName('shoulder-left')).add(v(-0.026, -0.036, 0)))
        save(P.h)
        P.h.rotation.y -= 0.53 * smooth(u, 0.32, 0.71)
      }
      if (is('P23.03 P23.05') && P && K) {
        const close = id === 'P23.05'
        turn(K, -1.46)
        turn(P, 1.45)
        pin(K, 0.071, 0.63)
        pin(P, -0.67, 0.49)
        const grip = v(-0.31, 1.02 + 0.063 * Math.sin(u * Math.PI), 0.56)
        for(const [a,side,d] of [[K,'right',grip],[P,'left',grip.clone().add(v(-.038,-.015,.009))]]){
          limb(a,'shoulder-'+side,-.12,a===K?.16:-.16)
          limb(a,'elbow-'+side,-.22)
          touch(a,side,pos(a.o.getObjectByName('hand-'+side)).lerp(d,clasp(u)))
        }
        limb(K, 'shoulder-left', -0.13, -0.13)
        limb(K, 'elbow-left', -0.24)
        if (close) {const r=1-clasp(u);aim(v(-.34,1.34+.16*r,-.52-r),v(-.29,1.08+.21*r,.58),26+9*r,.69+.63*r)}
        else aim(v(-0.23, 1.42, -1.42 + 0.21 * t), v(-0.3, 1.27, 0.56), 34, 1.18)
      }
      if (is('P23.03 P23.05 P23.06') && K && P) {
        for (const [a, side, roll] of [
          [K, 'right', 1.14],
          [P, 'left', -1.08],
        ]) {
          const wrist = a.o.getObjectByName('hand-' + side)
          save(wrist)
          wrist.rotateY(roll*clasp(u))
          for (let j = 0; j < 4; j++) {
            const joint = wrist.getObjectByName('hand-' + side + '-finger-' + j + '-middle')
            if (joint) {
              save(joint)
              joint.rotation.x -= (0.33 + 0.13 * j)*clasp(u)
            }
          }
        }
      }
      if (id === 'P34.04' && P && K) {
        limb(P, 'shoulder-right', -0.57 - 0.42 * Math.sin(Math.PI * u), 0.24)
        limb(P, 'elbow-right', -0.92)

        aim(v(0.2, 1.38, 2.81), v(0.27, 1.17, 1.05), 34)
      }
      if (id === 'P35.04' && K) {
        const at = pos(K.h)
        aim(at.clone().add(v(-0.86, 0.13, -0.98)), at.add(v(0, -0.028, 0)), 23)
      }
      if (id === 'P34.02' && K && L) {
        pin(K, 0.41, -0.19)
        pin(L, -0.37, -0.14)
        turn(K, -1.23)
        turn(L, 1.09)
        aim(v(0.32, 1.51, 2.04 - 0.25 * t), v(0.03, 1.55, -0.15), 37)
      }
      if (is('P37.03 P37.04 P37.05')) {
        const a = id === 'P37.03' ? 1.65 : id === 'P37.04' ? -0.6 : 0
        aim(
          v(0.05, 1.62, a + 2.86 - 0.19 * t),
          v(0.04, id === 'P37.05' ? 0.77 : 1.04, a),
          id === 'P37.05' ? 29 : 44,
        )
      }
      if (id === 'P41.01' && P && L) {
        aim(v(2.38 - 0.12 * t, 1.55, 0.93), v(0.17, 1.49, -0.31), 36)
      }
      if (id === 'P42.01' && L && P) {
        const ankle = pos(L.feet[0])
        ground(L, 0.009)
        const delta = ankle.sub(pos(L.feet[0]))
        delta.y = 0
        shift(L, delta)
        const planted = L.feet[1],
          diff = sole([planted])
        if (diff < 0) ground(L, 0.009)
        aim(v(1.37, 0.46, 2.83), v(0.69, 0.24, 1.74), 35)
      }
      if (id === 'P44.01' && K && P && L) {
        const rush = smooth(u, 0, 0.98),
          jump = smooth(u, 0.53, 1)
        turn(K, Math.PI - 1.6 * smooth(u, 0.3, 0.92))
        pin(K, -0.16 - 0.25 * rush, 1.53 - 2.46 * rush)
        pin(P, 0.58, 1.68)
        turn(P, -2.61)
        pin(L, 0.41, -0.99)
        turn(L, -0.94)
        for (const side of ['left', 'right']) {
          const phase = u * 11 + (side === 'left' ? Math.PI : 0)
          limb(K, 'hip-' + side, -0.44 * Math.cos(phase) - 0.74 * jump)
          limb(K, 'knee-' + side, 0.72 * Math.max(0, Math.sin(phase)) + 0.97 * jump)
        }
        shift(K, v(0, 0.92 + 0.71 * jump + 0.045 * Math.abs(Math.sin(u * 11)) - pos(K.b).y, 0))
        if (sole(K.feet) < 0.012) ground(K, 0.012)
        for (const a of [P, L, role('bretelles'), role('fourrure')]) if (a) ground(a, 0.01)
        aim(v(-2.51, 1.21, 3.54 - 1.46 * rush), v(0.04, 1.05 + 0.49 * jump, 0.52 - 1.32 * rush), 37)
      }
      if (id === 'P45.01' && K) {
        const drop = smooth(u, 0.34, 1)
        shift(K, v(0, -0.69 * drop, 0))
        current.at.y -= 0.35 * drop
        cam.position.y -= 0.35 * drop
        cam.lookAt(current.at)
      }
      if (id === 'P46.01') {
        if (L) ground(L, 0.013)
        for (const a of [role('bretelles'), role('fourrure')])
          if (a) {
            for (const side of ['left', 'right']) {
              limb(a, 'hip-' + side, -0.92 - 0.46 * t, side === 'left' ? -0.13 : 0.13)
              limb(a, 'knee-' + side, 1.68 + 0.46 * t)
              limb(a, 'foot-' + side, -0.76)
            }
            ground(a, 0.012)
          }
      }
      if (id === 'P51.02' && L && P) {
        ground(L, 0.01)
        ground(P, 0.01)
        const tel = world.getObjectByName('Téléphone')
        if (tel) {
          const at = pos(tel)
          touch(L, 'right', at.clone().add(v(-0.055 - 0.35 * smooth(u, 0.55, 0.95), 0.038, 0.02)))
          touch(
            P,
            'right',
            at.clone().add(v(0.05 + 0.27 * (1 - smooth(u, 0.06, 0.43)), -0.04, 0.02)),
          )
        }
      }
      if (is('P48.01 P35.05') && P && K) {
        const shoulder = K.o.getObjectByName('shoulder-right')
        const at = pos(shoulder)
        touch(P, 'left', at.add(v(0, -0.055, 0)))
      }
      if (id === 'P50.01') aim(v(-1.85-.24*t, 3.13, 3.59 - 0.53 * t), v(0, 0.58, -0.21), 42)
      if (id === 'P37.02') aim(v(0.24 + u * 0.36, 3.8, 2.18), v(0.22, 0.38, 0.54), 45)
      if (id === 'P33.03') aim(v(0.29, 3.44, 2.63 - t * 0.36), v(0.22, 0.48, -0.17), 56)
      if (id === 'P50.03' && K && P) {
        pin(K, -0.47, 0.76)
        pin(P, 0.37, 0.87 - 0.53 * t)
        turn(K, 2.9)
        turn(P, -2.98)
        for (const side of ['left', 'right']) limb(K, 'hip-' + side, 0)
        for (const side of ['left', 'right']) {
          limb(K, 'knee-' + side, 0.07)
          limb(K, 'foot-' + side, -0.07)
        }
        ground(K, 0.011)
        aim(v(0.68, 1.32, -1.89 + 0.34 * t), v(0.02, 1.11, 0.69), 33)
      }
      if (id === 'P53.04' && K && P) {
        pin(K, -0.38, 0.02)
        pin(P, 0.58 - 0.26 * t, 0.07)
        turn(K, 0.63)
        turn(P, -0.83)
        aim(v(1.63, 1.95, 2.64 - 0.24 * t), v(0.08, 0.99, 0.04), 37)
        touch(P, 'left', pos(K.o.getObjectByName('shoulder-right')))
      }
      if (is('P58.02 P58.03') && K) {
        pin(role('pere'), -1.03, -1.93)
        pin(role('mere'), -0.14, -2.04)
        pin(P, 0.76, -0.88)
        pin(K, -0.39, 0.21)
        turn(K, id === 'P58.03' ? 2.31 : 3.26)
        turn(P, -0.81)
        aim(v(1.71 - 0.28 * t, 1.65, 1.84), v(-0.46, 1.29, -1.41), 30)
      }
      if (id === 'P59.03-A' && K && P) {
        pin(K, -0.32, 0.19)
        pin(P, 0.33, 0.13)
        turn(K, 1.04)
        turn(P, -1.04)
        aim(v(-0.17, 1.25, 1.93), v(0, 1.14, 0.17), 33)
      }
      if (is('P58.02 P58.03') && K && P) {
        const focus = id === 'P58.02' ? K : P
        save(focus.h)
        focus.h.rotation.y += 0.32 * smooth(u, 0.17, 0.48) - 0.25 * smooth(u, 0.68, 0.94)
        const lift = Math.sin(Math.PI * smooth(u, 0.16, 0.9))
        limb(focus, 'shoulder-right', -0.19 - 0.72 * lift, 0.1 + 0.17 * lift)
        limb(focus, 'elbow-right', -0.19 - 0.6 * lift)
        if (id === 'P58.03') aim(v(0.21, 1.41, 1.89), v(0.22, 1.19, -0.38), 32)
      }
      if (
        is(
          'P55.06 P55.07 P59.05 P59.06 P59.07 P60.01 P60.02 P53.03 P51.07 P49.03 P35.04 P06.03 P06.07 P14.02',
        )
      ) {
        const focus = is('P55.06 P55.07 P59.06 P59.07 P60.01 P06.03 P06.07') ? P : K || D
        if (focus) {
          const { h } = focus
          save(h)
          const pause = smooth(u, 0.16, 0.41) - smooth(u, 0.61, 0.91)
          h.rotation.x += pause * (is('P53.03 P59.05 P60.02 P06.07') ? 0.105 : -0.053)
          h.rotation.z += 0.046 * pause
          for (const side of ['left', 'right']) {
            const eye = h.getObjectByName('face-eye-' + side)
            if (eye && !is('P49.03 P51.07 P35.04')) {
              const old = eye.scale.y
              undo.push(() => (eye.scale.y = old))
              eye.scale.y *= 1 - 0.94 * Math.exp(-(((u - 0.58) / 0.016) ** 2))
            }
          }
        }
      }
      if (is('P58.02 P58.03') && K && P) {
        save(K.h)
        save(P.h)
        K.h.rotation.y = id === 'P58.03' ? -0.05 : 0.12
        P.h.rotation.y = 0.05
        save(K.o)
        K.o.rotation.set(0, id === 'P58.03' ? 2.36 : 3.18, 0)
        K.h.rotation.set(-0.085, id === 'P58.03' ? -0.05 : 0.12, 0)
        turn(P, -0.79)
        if (id === 'P58.02') {
          aim(v(0.32, 1.62, 2.38), v(-0.26, 1.37, -1.05), 31)
          limb(P, 'shoulder-right', -0.08, 0.12)
        }
      }
      if (id === 'P58.01') aim(v(3.3, 3.4, 6.45 - 2.1 * t), v(0, 1, -1), 48)
      if (id === 'P42.03' && K && P) {
        save(P.o)
        P.o.rotation.set(1.44 - 0.98 * smooth(u, 0.08, 0.91), -2.62, 0, 'YXZ')
        pin(P, 0.6, 0.91 + 0.24 * t)
        shift(P, v(0, 0.248 + 0.31 * t - pos(P.b).y, 0))
        for (const s of ['left', 'right']) {
          limb(P, 'hip-' + s, -0.26 * t)
          limb(P, 'knee-' + s, 1.48 * t)
          touch(P, s, v(s === 'left' ? 0.84 : 0.37, 0.095, 0.47 + 0.41 * t))
        }
        if (sole(P.feet) < 0.008) ground(P, 0.008)
        pin(K, -0.58 + 0.59 * smooth(u, 0, 0.67), 1.04)
        turn(K, 1.71)
        touch(K, 'left', pos(P.o.getObjectByName('shoulder-right')))
        aim(v(1.92, 1.17, 3.42 - 0.41 * t), v(0.2, 0.52 + 0.15 * t, 1.01), 37)
      }
      if (id === 'P42.06' && K && P && L) {
        pin(L, 0, -1.62)
        turn(L, 0.03)
        pin(K, -0.16, 1.12 + 0.41 * smooth(u,.03,.35))
        pin(P, 0.58, 1.09 + 0.59 * smooth(u,.03,.35))
        turn(K, .01+3.12*smooth(u,.72,.99))
        turn(P, .18-2.79*smooth(u,.79,1))
        save(K.h);save(P.h)
        K.h.rotation.y=.45*Math.sin(Math.PI*smooth(u,.62,.97))
        P.h.rotation.y=-.28*Math.sin(Math.PI*smooth(u,.72,.99))
        aim(v(2.09, 1.42, 5.1 - 0.41 * t), v(0.03, 1.09, 0.77), 35)
      }
      if (id === 'P42.05' && K && P) {
        pin(P, 0.55, 1.07)
        pin(K, -0.06, 1.05)
        const release=record.v34?smooth(u,.57,.99):0
        turn(K, 1.55*(1-release))
        turn(P, -1.46+1.64*release)
        save(K.h);save(P.h)
        K.h.rotation.y=.13*Math.sin(u*3);P.h.rotation.y=-.16*Math.sin(u*3)
        for (const a of [K, P]) {
          for (const s of ['left', 'right']) {
            limb(a, 'hip-' + s, -1.4 * (1 - t))
            limb(a, 'knee-' + s, 2.14 * (1 - t))
            limb(a, 'foot-' + s, -0.74 * (1 - t))
          }
          ground(a, 0.012)
        }
        touch(K, 'left', pos(P.o.getObjectByName('shoulder-right')))
        aim(v(0.71, 1.16 + 0.38 * t, 2.77), v(0.26, 0.86 + 0.36 * t, 1.05), 34)
      }
    },
  }
}
