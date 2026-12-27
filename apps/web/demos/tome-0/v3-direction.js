import {room521} from './ajouts-v521.js'
import {buildForest} from './foret-v520.js'
import {buildMarket} from './marche-v517.js'
import {buildRide} from './route-v516.js'
import { hideout, family, exam } from './lukso.ts'
import { elder } from './returnCast.ts'
import { nanchaRetake } from './sequences.ts'
import { place } from '/places.ts'
import { castGroup } from '/crowd.ts'
import { actor } from '/cast.ts'
import { bindSpine } from '/spine.ts'
import { speak } from '/articulation.ts'
import { bend, terrain } from '/terrain.ts'
import { reach, pos } from '/returnCast.ts'
const bank =
  'bank bet leaves pick tease current listen eddy win rest question answer crack turn approach'.split(
    ' ',
  )
const { sin, cos, PI } = Math
const clamp = (x) => Math.min(1, Math.max(0, x))
function ease(t, a, b) {
  let x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const beat = (u, c, w) => Math.exp(-(((u - c) / w) ** 2))
function stride(o, t, pace, effort) {
  const phase = t * pace * PI * 2
  for (let side of ['left', 'right']) {
    const a = phase + (side === 'left' ? 0 : PI),
      lift = Math.max(0, sin(a)),
      swing = 0.48 * cos(a)
    const set = (name, x) => (o.getObjectByName(name + '-' + side).rotation.x = x)
    set('hip', (-swing - 0.34 * lift) * effort)
    set('knee', 0.04 + 0.76 * lift * effort)
    set('foot', (swing - 0.4 * lift) * effort)
    set('shoulder', -0.07 + swing * 0.83 * effort)
    set('elbow', -0.22 - 0.37 * effort)
  }
}
export function director({ T, world, cam, scene, sun, record, flash, current }) {
  const { ref: id, base, n, caption } = record,
    secs = n / 24
  const v = (...q) => new T.Vector3(...q)
  const lens = (eye, at, fov) => {
    cam.position.copy(eye)
    current.at.copy(at)
    cam.near = 0.025
    cam.fov = fov
  }
  if(record.retour==='retour'&&record.start<68*24){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    const t=record.start/24
    record.backdrop=t<15?139:t<20?112:t<25?81:t<30?49:8
    buildMarket(T,world,scene,sun,record)
    return {custom:true}
  }
  if(record.retour==='marche'){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    buildMarket(T,world,scene,sun,record)
    return {custom:true}
  }
  if(['livre','memoire'].includes(record.restore)){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    room521(T,world,record,sun)
    return {custom:true}
  }
  if(record.retour==='foret'){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    buildForest(T,world,scene,sun,record)
    return {custom:true}
  }
  if(record.retour==='route'){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    buildRide(T,world,scene,sun,record)
    return {custom:true}
  }
  if(record.retour==='aube'){
    for(const o of [...world.children])if(!o.isLight&&!o.isCamera)world.remove(o)
    const t=record.start/24
    if(t<80){
      place(world,0,true)
      for(const o of world.children){
        if(o.userData.role==='candidat-clair')o.position.set(.98,0,-1.65)
        if(o.userData.role==='candidat-brun')o.position.set(3.78,0,-1.64)
        if(o.userData.role==='examinateur')o.position.set(3.69,0,-3.58)
      }
    }
    else if(t<115){terrain(world,false);actor(world,0,0,0);actor(world,1,1,0)}
    else {place(world,1,true);for(const o of [...world.children])if(o.userData.role==='sheila')world.remove(o)}
    sun.color.setHex(t<80?0xffdda6:0xffe6c6)
    return {custom:true}
  }
  if(record.retour==='grotte'){
    for(const child of [...world.children]) if(!child.isLight&&!child.isCamera)world.remove(child)
    const t=record.start/24
    if(t<120||t>=145&&t<155||t>=411){
      place(world,t<120?1:0)
      for(const o of [...world.children])if(o.userData.role)world.remove(o)
    }else hideout(world,false,true)
    if(t<145||t>=155&&t<370)actor(world,2,0,0,0)
    if(t>=15){actor(world,0,0,0,0);actor(world,1,1,0,0)}
    return {custom:true}
  }
  if(record.retour==='examen'){
    for(const child of [...world.children]) if(!child.isLight && !child.isCamera)world.remove(child)
    const t=record.start/24
    if(t<67||t>=78&&t<98)family(world,true)
    else if(t<117){
      place(world,0)
      for(const o of [...world.children])if(o.userData.role)world.remove(o)
      actor(world,0,0,1,0);actor(world,1,1,1,0)
      castGroup(world,0,[[4,-2.36,2.4,1.35],[5,-1.69,2.53,-1.4],[8,2.38,.22,-1.35]])
    }else if(t<222){
      exam(world,true);elder(world,-.63,-2.37,.46)
      const sheet=world.getObjectByName('Feuille')
      if(sheet)sheet.parent.visible=false
    }else place(world,2)
    return {custom:true}
  }
  if(record.retour==='magasin'){
    for(const child of [...world.children]) if(!child.isLight && !child.isCamera)world.remove(child)
    nanchaRetake(world)
    return {custom:true}
  }
  if (window.repair) {
    const keep = (roles) =>
      world.traverse((o) => {
        if (roles.includes(o.userData.role)) o.visible = true
      })
    if(record.retour==='elder')keep(['lukso-elder','pairo','kurapika'])
    if (record.fight!=null || ['P42.05', 'P42.06', 'P44.01', 'P45.02', 'P46.01'].includes(id))
      keep(['bretelles', 'fourrure', 'meneur'])
    if (['P18.02', 'P18.03', 'P18.06'].includes(id)) keep(['lukso-elder'])
    if (['P58.02', 'P58.03'].includes(id)) keep(['pere', 'mere', 'pairo', 'kurapika'])
    if (id === 'P23.06') {
      castGroup(world, 0, [
        [0, -1.14, -1.96, 0.4, 0.08],
        [1, 2.2, -1.52, -1.3, 0.08],
        [2, 2.27, -0.55, -1.51, 0.08],
        [3, 2.22, 0.47, -1.85, 0.08],
        [6, -2.2, -0.77, 1.24, 0.08],
        [11, -2.09, 0.14, 1.5, 0.08],
      ])
      actor(world, 4, -1.51, 1.17, 2.56, 0.08)
      actor(world, 5, -0.88, 1.63, 2.86, 0.08)
    }
  }
  if(record.retour==='depart')return {custom:true}
  const players = []
  world.traverseVisible((o) => {
    if (o.userData.role) players.push(o)
  })
  if (flash || base === 'P63.03-A') return {}
  if (window.v32) {
    const revised = continuity({ T, id, secs, players, world, lens, v })
    if (revised) return revised
  }
  const quiet = id === 'empty'
  if (['dawn', 'square', 'race', 'marketTalk', 'door'].includes(id))
    for (const o of players)
      if (['kurapika', 'pairo'].includes(o.userData.role)) o.removeFromParent()
  if (quiet) for (const o of players) o.removeFromParent()
  const dust = []
  if (
    bank.includes(id) ||
    ['dawn', 'square', 'race', 'empty', 'woods', 'returnBank'].includes(id)
  ) {
    const points = new T.BufferGeometry(),
      pts = []
    for (let j = 0; j < 175; j++)
      pts.push(9 * sin(j * 734.3), 2.6 + 2.55 * cos(j * 316), 9 * cos(j * 617.23))
    points.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    const pollen = new T.Points(
      points,
      new T.PointsMaterial({
        color: 0xffe6ab,
        size: 0.015,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    )
    world.add(pollen)
    dust.push(pollen)
    sun.color.setHex(quiet ? 0xb7c9d2 : 0xffdfae)
    if (quiet) {
      sun.intensity = 0.42
      if (scene.fog) scene.fog.color.setHex(0x899498)
    }
  }
  const float = (t) =>
    dust.forEach((g) => {
      g.position.set(0.13 * t, 0.15 * sin(t * 0.71), 0.14 * cos(t))
    })
  if (window.repair && ['race', 'woods', 'P11.04'].includes(id)) {
    const village = id === 'race',
      woods = id === 'woods'
    for (const o of players) if (['kurapika', 'pairo'].includes(o.userData.role)) o.visible = false
    const ks = [actor(world, 0, 0, 0)]
    if (!window.v32 || id !== 'P11.04') ks.push(actor(world, 1, 0, 0))
    const solve = bindSpine({
      traverseVisible(f) {
        ks.forEach(f)
      },
    })
    return {
      custom: true,
      act(u) {
        const t = u * secs,
          d = village ? u * 6.66 : woods ? u * 5.56 : u * 4.74
        ks.forEach((o, j) => {
          const z = (village ? 1.06 : -2.16) + d - j * 0.86
          o.position.set((j ? -0.06 : 0.81) + 0.145 * sin(z * 0.63), 0, z)
          o.rotation.set(0, 0.09 * cos(z * 0.63), 0)
          const h = o.getObjectByName('manga-face').parent
          h.rotation.set(
            -0.03 + 0.04 * cos(d * 6),
            j ? 0.27 * beat(u, 0.6, 0.18) : -0.58 * beat(u, 0.54, 0.16),
            0,
          )
          o.getObjectByName('torso').rotation.set(0.105, 0, 0)
          stride(o, d + j * 0.35, 1.03, 0.86)
        })
        solve()
      },
      lens(u) {
        float(u * secs)
        if (village) lens(v(1.02, 1.46, 4.92 + u * 6.48), v(0.29, 0.87, 0.62 + u * 6.66), 36)
        else if (woods) lens(v(2.69, 5.65, 1.05 + u * 5.38), v(0.35, 0.8, -2.61 + u * 5.56), 36)
        else lens(v(-1.32, 1.48, 2.25 + u * 3.23), v(0.37, 0.84, -2.51 + u * 4.74), 39)
      },
    }
  }
  if (id === 'race') {
    const k = actor(world, 0, 0, 0),
      p = actor(world, 1, 0, 0),
      floor = k.position.y
    const solve = bindSpine({
      traverseVisible(f) {
        f(k)
        f(p)
      },
    })
    return {
      act(u) {
        const t = u * secs
        for (const [j, o] of [k, p].entries()) {
          o.position.set(
            j ? -0.46 : 0.43,
            floor + 0.038 * Math.abs(sin(t * 7.3)),
            -2.5 + t * 1.04 - j * 1.16,
          )
          const h = o.getObjectByName('manga-face').parent
          h.rotation.y = j ? 0.21 : -0.16 - 0.91 * beat(u, 0.69, 0.14)
          o.getObjectByName('torso').rotation.set(0.105, 0, 0)
          stride(o, t, 1.14, 0.91)
        }
        solve()
      },
      lens(u) {
        float(u * secs)
        lens(v(1.13, 1.02, 1.65 + u * 6.8), v(0.03, 0.94, -2.65 + u * 8.15), 41)
      },
    }
  }
  if (bank.includes(id) || id === 'returnBank') {
    for (const o of players)
      o.visible =
        window.v32 && ['crack', 'turn', 'approach'].includes(id) && o.userData.role === 'sheila'
    const k = actor(world, 0, -2.51, 0.23, 1.49),
      p = actor(world, 1, -2.89, -0.82, 1.15)
    const solve = bindSpine(world),
      step = bank.indexOf(id)
    const stageTimes = [0, 9, 17, 23, 30, 36, 45, 52, 58, 66, 75, 83, 90, 96, 101]
    const leaves = []
    for (let j = 0; j < 2; j++) {
      const g = new T.Group()
      world.add(g)
      const shape = new T.Shape()
      shape.moveTo(-0.23, 0)
      shape.quadraticCurveTo(-0.02, 0.198, 0.25, 0)
      shape.quadraticCurveTo(-0.02, -0.198, -0.23, 0)
      const sheet = new T.Mesh(
        new T.ShapeGeometry(shape),
        new T.MeshStandardMaterial({ color: j ? 0xffbe24 : 0xb33819, side: T.DoubleSide }),
      )
      sheet.rotation.x = -PI / 2
      g.add(sheet)
      const vein = new T.Mesh(
        new T.CylinderGeometry(0.004, 0.006, 0.51, 6),
        new T.MeshBasicMaterial({ color: 0xffdb91 }),
      )
      vein.rotation.z = PI / 2
      vein.position.y = 0.003
      g.add(vein)
      const ring = new T.Mesh(
        new T.RingGeometry(0.97, 1, 60),
        new T.MeshBasicMaterial({
          color: 0xbde9dd,
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      )
      ring.rotation.x = -PI / 2
      world.add(ring)
      leaves.push({ g, ring })
    }
    const talker = {
      bet: 0,
      pick: 1,
      tease: 0,
      listen: 1,
      win: 1,
      question: 0,
      answer: 1,
      turn: 1,
    }[id]
    const rigs = [k, p].map((o, j) => {
      const h = o.getObjectByName('manga-face').parent
      const lips = speak(
        h,
        h.getObjectByName('face-mouth'),
        j ? 'P06.03' : 'P05.06',
        j ? 'P' : 'K',
        3.3,
        step < 12,
        false,
        false,
      )
      const eyes = ['left', 'right'].map((s) => h.getObjectByName('face-eye-' + s))
      return { o, h, lips, eyes, scales: eyes.map((e) => e.scale.y), home: o.position.clone() }
    })
    const shots = {
      bank: [[-0.2, 4.9, 4.6], [-1.53, 0.39, -0.64], 46],
      bet: [[0.11, 1.42, 1.26], [-2.64, 1, -0.28], 36],
      pick: [[-0.71, 1.26, -0.77], [-2.9, 1.17, -0.82], 27],
      tease: [[-0.91, 1.29, -0.47], [-2.53, 1.15, 0.22], 31],
      listen: [[-0.92, 1.27, -1.1], [-2.87, 1.15, -0.82], 29],
      win: [[-0.37, 1.15, -0.04], [-2.72, 1.12, -0.3], 40],
      rest: [[-4.52, 1.84, 1.24], [-1.67, 0.67, -0.36], 49],
      question: [[-0.95, 1.09, -0.91], [-2.55, 1.15, 0.2], 30],
      answer: [[-0.95, 1.33, -0.46], [-2.89, 1.18, -0.82], 29],
      crack: [[0.13, 1.02, 1.47], [-2.65, 1.03, -0.33], 37],
      turn: [[-1.11, 1.36, -0.37], [-2.9, 1.17, -0.82], 30],
      approach: [[-0.53, 2.48, 1.77], [-3.4, 0.74, -2], 45],
      returnBank: [[-3.8, 2.2, 2.2], [-1.6, 0.67, -0.4], 47],
    }
    return {
      custom: true,
      act(u) {
        const t =
          window.v32 && id === 'crack'
            ? 90.56 + u * 5.44
            : id === 'returnBank'
              ? 37 + u * 19
              : (stageTimes[step] || 0) + u * (record.v4 && step>=0 && step<11 ? stageTimes[step+1]-stageTimes[step] : secs)
        if (id === 'returnBank') {
          k.visible = p.visible = false
        }
        float(t)
        for (const [j, { g, ring }] of leaves.entries()) {
          if(record.lastLeaf&&!j){g.visible=ring.visible=false;continue}
          const z = record.lastLeaf?-.87+2.32*u:-2.3 + 3.99 * ease(t, 13, j ? 57 : 68) - (j ? 0 : 0.75 * beat(t, 52, 7))
          const x = bend(z) + (j ? 0.38 : -0.39) + 0.1 * sin(t * 0.4 + j)
          g.position.set(x, -0.022 + 0.004 * cos(t * 4), z)
          g.rotation.set(0.033 * sin(5 * t), t * (j ? 0.18 : -0.26), 0.03 * cos(t * 4))
          const phase = (t * 0.63 + j * 0.5) % 1
          ring.position.copy(g.position)
          ring.position.y -= 0.003
          ring.scale.setScalar(0.14 + 0.34 * phase)
          ring.material.opacity = (1 - phase) * 0.49
        }
        for (const [j, { o, h, lips, eyes, scales, home }] of rigs.entries()) {
          const turn = ease(t, 91 + j * 0.3, 93.1 + j * 0.35),
            walk = ease(t, 101 + j * 0.95, 106.9 + j * 0.8)
          const exchange = beat(t, 28, 5) + beat(t, 60, 4) + beat(t, 81, 6)
          const point = beat(t, j ? 55 : 13, 2.2) + beat(t, j ? 26 : 34, 2)
          const active = talker === j,
            em = active ? beat(u, 0.39, 0.17) : 0
          o.position.copy(home)
          o.rotation.y = (j ? 1.15 : 1.49) + (j ? 2.16 : 2.08) * turn
          o.position.z -= 3.03 * walk
          o.position.x -= walk * (j ? 1.38 : 2.31)
          if (window.repair && id === 'approach') {
            o.position.x = home.x - (j ? 1.0 : 2.3) * walk + (j ? 0.18 : -1.17) * sin(PI * walk)
            o.position.z = home.z - (j ? 3.21 : 4.22) * walk + (j ? -0.13 : 0.31) * sin(PI * walk)
            o.rotation.set(0, (j ? 3.31 : 3.72) + (j ? -3.52 : -3.54) * ease(u, 0.79, 1), 0)
          }
          if (window.repair && id === 'bank') {
            const enter = 1 - ease(u, 0, 0.49 + j * 0.08)
            o.position.z -= 1.55 * enter
            o.position.x -= enter * (j ? 0.47 : 1.04)
            o.rotation.y = 0.27 * enter + (j ? 1.15 : 1.49) * (1 - enter)
          }
          const moving = 4 * walk * (1 - walk)
          stride(
            o,
            t,
            0.96,
            window.repair && id === 'bank' ? 0.74 * (1 - ease(u, 0.25, 0.5)) : moving,
          )
          o.position.y += 0.028 * moving * Math.abs(sin(t * 6))
          const a = o.getObjectByName('shoulder-right'),
            b = o.getObjectByName('elbow-right')
          a.rotation.x -= point * 1.04
          b.rotation.x -= point * 0.36
          h.rotation.set(
            0.22 * (1 - turn) + 0.042 * sin(2 * t + j) - 0.145 * exchange + 0.1 * em,
            (j ? -0.69 : 0.84) * exchange + 0.17 * sin(0.57 * t + j) + 0.48 * beat(t, 91, 0.71),
            0.04 * cos(t * 1.23) + em * 0.06,
          )
          o.getObjectByName('torso').rotation.set(
            0.064 + 0.053 * point + 0.02 * sin(t * 2),
            0.12 * sin(0.92 * t) * exchange,
            0.024 * sin(1.13 * t),
          )
          for (let k = 0; k < 2; k++)
            eyes[k].scale.y = scales[k] * (1 - 0.96 * beat((t + 1.6 * j) % 4.21, 2.04, 0.071))
          lips(active ? clamp((u - 0.12) * 1.45) : 0, t, em)
        }
        solve()
      },
      lens(u) {
        if (['leaves', 'current', 'eddy'].includes(id)) {
          const a = leaves[0].g.position.clone().lerp(leaves[1].g.position, 0.5)
          const d = id === 'eddy' ? 3.76 : id === 'current' ? 2.9 : 1.67
          lens(a.clone().add(v(0.34, d, 0.58)), a, 48)
        } else {
          const [e, c, f] = shots[id],
            eye = v(...e),
            at = v(...c)
          if (id === 'returnBank') {
            eye.y += 1.13
            at.y -= 0.53
            at.x += u * 0.6
            at.z += u * 1.25
          }
          if (id === 'bank') {
            eye.y -= u * 2.35
            at.y += 0.4 * u
          }
          if (id === 'approach') {
            eye.z -= u * 1.7
            at.z -= u * 1.49
            if (window.repair) {
              eye.set(-1.04, 3.57, 2.27 - 3.74 * u)
              at.set(-3.04 - 1.26 * u, 0.65, -0.48 - 3.44 * u)
            }
          }
          if (id === 'rest') {
            eye.x -= u * 0.64
            at.z += u * 0.65
          }
          lens(eye, at, f)
        }
      },
    }
  }
  const byRole = (role) => players.find((o) => o.userData.role === role)
  const K = byRole('kurapika'),
    P = byRole('pairo'),
    D = byRole('lukso-elder')
  const face = (o) => o?.getObjectByName('manga-face')?.parent
  const hands = (o, side) => o?.getObjectByName('hand-' + side)
  const Khead = face(K),
    Ph = face(P),
    Dh = face(D)
  const pen =
    base === 'P01.03' && D
      ? new T.Mesh(
          new T.CylinderGeometry(0.008, 0.015, 0.27, 12),
          new T.MeshStandardMaterial({ color: 0x572a19 }),
        )
      : null
  if (pen) {
    world.add(pen)
    pen.rotation.z = 0.38
    pen.rotation.x = -0.5
  }
  const bottle = world.getObjectByName('Collyre')
  const other = id === 'P55.08' && bottle ? bottle.clone() : null
  if (other) {
    world.add(other)
    other.visible = true
    other.traverse((m) => {
      if (m.isMesh) {
        m.material = m.material.clone()
        m.material.color.setHex(m.material.color.r < 0.52 ? 0x844221 : 0xffe6b6)
      }
    })
    other.scale.copy(bottle.scale)
    other.rotation.copy(bottle.rotation)
  }
  const actors = players
    .map((o) => ({
      o,
      h: face(o),
      g: o.userData.acting?.gesture || '',
      e: o.userData.acting?.emotion || '',
    }))
    .filter(({ h }) => h)
  const still = /^P(2[34]|27|4[2-8]|51|55|59|60|63)\./.test(base)
  const focus = actors.filter((a) => a.o.userData.acting)
  const isChild = (o) => o === K || o === P
  return {
    act(u) {
      const t = u * secs
      float(t)
      for (const [j, { o, h, g, e }] of actors.entries()) {
        if (
          !h ||
          /sleep|shut|pain/.test(e) ||
          /phone|ears|drink|eyes|drops|grip|clasp|restrain|basket|reins|write|map|glasses|chin/.test(
            g,
          ) ||
          still
        )
          continue
        const f = beat(t, 1.08 + ((0.49 * j) % 2.3), 0.47),
          a = beat(t, secs * 0.73 + 0.17 * j, 0.76)
        const sign = j % 2 ? 1 : -1
        const reacting = focus.length > 1 && !!o.userData.acting
        const resp = reacting ? 0.116 : 0.052
        h.rotation.y += sign * resp * (f - a * 0.75)
        h.rotation.x += resp * (f * 0.58 - a * 0.39)
        if (!o.userData.acting && !isChild(o) && o !== D) {
          const elbow = o.getObjectByName('elbow-left')
          if (elbow && j % 3 === 1)
            elbow.rotation.x -= 0.4 * beat(t, secs * (0.26 + 0.48 * Math.abs(cos(j))), 0.94)
        }
      }
      if ((id === 'P11.05' || id === 'P30.02') && K) {
        const ask = beat(u, 0.41, 0.19)
        for (const side of ['left', 'right']) {
          const sign = side === 'right' ? 1 : -1
          const lift = ask * (side === 'right' ? 1 : 0.27)
          K.getObjectByName('shoulder-' + side).rotation.set(
            -0.1 - 1.09 * lift,
            0,
            sign * (0.09 + 0.18 * lift),
          )
          K.getObjectByName('elbow-' + side).rotation.set(-0.17 - 0.31 * lift, 0, 0)
        }
        Khead.rotation.y += id === 'P30.02' ? 0.53 * sin(u * 5.4) : 0.06 * ask
        Khead.rotation.x -= 0.15 * ask
      }
      if (pen) {
        const writing = 1 - ease(t, 5.3, 6.1),
          look = ease(t, 6.3, 7.36)
        Dh.rotation.x += 0.38 * (1 - look)
        Dh.rotation.y -= 0.14 * (1 - look)
        const target = v(
          0.18 + 0.21 * ease(t, 0, 5),
          0.99 + 0.055 * look + 0.008 * sin(21 * t) * writing,
          -1.34 + 0.017 * sin(9 * t) * writing,
        )
        reach(D, 'right', target, [1, -1, 0])
        Khead.rotation.x += 0.14 * beat(t, 3.8, 0.93)
        K.getObjectByName('torso').rotation.x += 0.11 * ease(t, 4.7, 6.1)
      }
      if (base === 'P24.01' && P && bottle) {
        Ph.rotation.x += 0.23
        Ph.rotation.y -= 0.28 * ease(u, 0.07, 0.63)
        reach(
          P,
          'right',
          pos(bottle).add(v(-0.14 + 0.09 * ease(u, 0.1, 0.79), 0.025, 0.06)),
          [-1, -1, 0],
        )
      }
      if (other && P) {
        const pull = ease(u, 0.12, 0.49),
          swap = ease(u, 0.45, 0.84)
        const ground = (x, z) => {
          const a = P.localToWorld(v(x, 0, z))
          a.y = 0.155
          return a
        }
        bottle.visible = true
        bottle.position.copy(ground(0.54 - 0.15 * pull, 0.51 - 0.46 * pull))
        bottle.position.y += 0.21 * pull
        other.position.copy(ground(-0.45 + 0.84 * swap, 0.03 + 0.48 * swap))
        other.position.y += 0.24 * (1 - swap)
        bottle.rotation.set(0, 0, -1.57 + pull)
        other.rotation.set(0, 0, -0.55 - swap)
        reach(P, 'right', pos(bottle).add(v(0, 0.05, 0)), [1, -1, 0])
        reach(P, 'left', pos(other).add(v(0, 0.05, 0)), [-1, -1, 0])
      }
      if (id === 'P42.06' && K) {
        const stop = ease(u, 0.38, 0.69)
        Khead.rotation.y -= 0.37 * stop
        Khead.rotation.x += 0.14 * stop
        K.getObjectByName('elbow-right').rotation.x -= 0.27 * stop
      }
      if (id === 'P53.03' && Khead) {
        Khead.rotation.x += 0.27 * ease(u, 0.47, 0.9)
        Khead.rotation.y -= 0.09 * ease(u, 0.26, 0.56)
      }
      if (id === 'P60.02' && Khead) {
        Khead.rotation.x += 0.17 * beat(u, 0.69, 0.14)
        Khead.rotation.z -= 0.075 * ease(u, 0.25, 0.71)
      }
    },
    lens(u) {
      if (pen) pen.position.copy(pos(hands(D, 'right'))).add(v(0.012, 0.036, 0.01))
      if (other) {
        if (K) K.visible = false
        for (const [obj, side] of [
          [bottle, 'right'],
          [other, 'left'],
        ]) {
          obj.visible = true
          obj.position.copy(pos(hands(P, side))).add(v(0, -0.055, 0))
          obj.rotation.set(0.16, 0.2, side === 'left' ? 0.24 : -0.32)
        }
        const a = P.localToWorld(v(0.03, 0, 0.26)),
          e = P.localToWorld(v(0.04, 0, 1.58))
        a.y = 0.52
        e.y = 1.24
        lens(e, a, 39)
      }
      if (id === 'P15.02') cam.near = cam.position.distanceTo(current.at) * 0.52
      if (id === 'P11.05') {
        lens(v(0.32, 1.11, -0.27), v(0.13, 1.27, 1.77), 35)
        cam.near = 1.23
      }
      if (id === 'P30.02') cam.fov *= 0.9
      if (id === 'P41.05' && Khead && Ph) {
        const a = pos(Khead).lerp(pos(Ph), 0.5)
        a.y += 0.13
        lens(a.clone().add(v(1.47, 1.36, 3.35)), a, 39)
      }
      if (id === 'P39.02') {
        cam.fov *= 0.56
        current.at.y += 0.4
      }
      if (id === 'P37.05') {
        cam.fov *= 0.8
        current.at.y += 0.098
      }

      if (id === 'P23.08') lens(v(0.13, 0.5, 0.81), v(-0.51, 0.22, 0.32), 33)
      if (id === 'P11.02') {
        const a = ease(u, 0.18, 0.94)
        cam.position.lerp(v(0.29, 1.36, -1.06), a)
        current.at.lerp(v(0, 0.122, -0.58), a)
        cam.fov = cam.fov * (1 - a) + 32 * a
      }
      if (id === 'empty') {
        cam.fov *= 1.02
        cam.position.y += 0.21
      }
      if (id === 'P37.02') {
        cam.position.y -= 0.21
        cam.fov *= 0.9
      }
      if (id === 'P15.01') cam.near = cam.position.distanceTo(current.at) * 0.68
      if (id === 'P62.03') cam.fov = current.fov
    },
  }
}

function continuity({ T, id, secs, players, world, lens, v }) {
  const who = (role) => players.find((o) => o.userData.role === role)
  const head = (o) => o.getObjectByName('manga-face').parent
  const bind = (arr) =>
    bindSpine({
      traverseVisible(f) {
        arr.forEach(f)
      },
    })
  if (['P09.01', 'P09.03'].includes(id)) {
    const intro = id === 'P09.01'
    function voice(o, code, cues) {
      if (window.dubbed) return () => {}
      const h = head(o)
      const mouth =
        h.children.find((n) => n.name.startsWith('Expression ·')) || h.getObjectByName('face-mouth')
      const tracks = cues.map(([index, num]) => {
        const update = speak(h, mouth, 'P90.0' + num, code, secs / 3, true, false, false)
        return { index, update, pivot: h.children.at(-1) }
      })
      return (u) => {
        const line = Math.min(2, Math.floor(u * 3))
        const track = tracks.find((t) => t.index === line) || tracks[0]
        for (const c of h.children)
          if (c.name === 'Articulation Tour') c.visible = c === track.pivot
        track.update(line === track.index ? 3 * u - line : 0, u * secs, 0.3)
      }
    }
    const speakK = voice(
      who('kurapika'),
      'K',
      intro
        ? [[1, 1]]
        : [
            [0, 2],
            [2, 3],
          ],
    )
    const speakS =
      intro &&
      voice(who('sheila'), 'S', [
        [0, 4],
        [2, 5],
      ])
    return {
      lens(u) {
        speakK(u)
        if (speakS) speakS(u)
        if (!intro) {
          const focus = head(who('kurapika')).getWorldPosition(v())
          const center = head(who('pairo'))
            .getWorldPosition(v())
            .lerp(focus, 0.5 + 0.5 * ease(u, 0.46, 0.7))
          center.y -= 0.088
          const eye = focus.clone().sub(head(who('pairo')).getWorldPosition(v()))
          eye.set(-eye.z, 0, eye.x).normalize().multiplyScalar(1.72)
          lens(
            center
              .clone()
              .add(eye)
              .add(v(0, -0.12, 0)),
            center,
            32 - 13 * ease(u, 0.46, 0.7),
          )
        }
      },
    }
  }
  if (id === 'P09.07' || id === 'P13.02' || id === 'P16.08' || id === 'P02.06') {
    players.forEach((o) => (o.visible = false))
    if (id === 'P09.07') {
      const bottle = world.getObjectByName('Gourde de Sheila')
      if (bottle) bottle.visible = false
      return {
        custom: true,
        lens(u) {
          lens(v(-1.6 - u, 2.4 - 0.8 * u, 1.8 - u), v(-4.83, 1, -5.7), 39)
        },
      }
    }
    if (id === 'P13.02')
      return {
        custom: true,
        lens(u) {
          const t = ease(u, 0, 1)
          lens(v(-2.2 + t, 3.8 + 2 * t, 5), v(0, 2.7 + 6 * t, -4), 46)
        },
      }
    const k = actor(world, 0, 0, 0),
      solve = bind([k]),
      arrive = id === 'P02.06'
    const floor = k.position.y
    return {
      custom: true,
      act(u) {
        const f = 1 - ease(u, 0.67, 0.91)
        const d =
          6.2 *
          (u < 0.67
            ? u
            : 0.67 + 0.24 * ((x) => x - x ** 3 + 0.5 * x ** 4)(clamp((u - 0.67) / 0.24)))
        k.position.set(
          0.13 * sin(d),
          floor + 0.023 * f * sin(d * 6.28) ** 2,
          arrive ? 4.22 - d : -0.54 + d,
        )
        k.rotation.y = arrive ? PI : 0
        stride(k, d, 1, f * (arrive ? 0.85 : 0.58))
        head(k).rotation.set(-0.18 * ease(u, 0.69, 0.98), 0.17 * sin(u * 5), 0)
        k.getObjectByName('torso').rotation.x = 0.1 * f
        solve()
      },
      lens(u) {
        const z = k.position.z
        if (arrive) lens(v(-1.18, 1.42, z + 3.18 - 0.54 * u), v(0, 1.14, z - 0.64), 37)
        else lens(v(1.82 - u, 1.09, z + 3.15), v(0.05, 1.05, z), 34 - 6 * u)
      },
    }
  }

  if (id === 'P10.02') {
    const scenery = new T.Group()
    place(scenery, 1)
    scenery.children.filter((o) => o.userData.role).forEach((o) => o.removeFromParent())
    for (const o of world.children)
      if (!o.userData.role && o.name !== 'Gourde de Sheila' && !o.isLight) o.visible = false
    scenery.rotation.y = PI - 0.57
    scenery.position.copy(v(4.61, 0, 3.37).applyQuaternion(scenery.quaternion)).add(v(0, 0, -0.4))
    world.add(scenery)
    return {}
  }
  if (id === 'P61.03') {
    const p = who('pairo')
    return {
      act(u) {
        const lower = ease(u, 0.49, 0.98)
        p.getObjectByName('shoulder-left').rotation.z = -2.72 + 2.55 * lower
      },
      lens(u) {
        const c = head(p)
          .getWorldPosition(v())
          .add(v(0, -0.08, 0))
        lens(c.clone().add(v(0.36, 0.03, 1.35 + 0.44 * u)), c, 32)
      },
    }
  }
  if (id === 'P28.03' || id === 'P55.11') {
    const k = who('kurapika'),
      p = who('pairo')
    return {
      lens(u) {
        const c = head(p).getWorldPosition(v()).lerp(head(k).getWorldPosition(v()), 0.48)
        for (const o of [k, p]) {
          const h = head(o)
          for (const m of h.children) if (m.name === 'Articulation Tour') m.visible = false
          const lip = h.getObjectByName('face-mouth')
          if (lip) lip.visible = true
        }
        if (id === 'P55.11') {
          head(p).rotation.x = 0.02
          for (const side of ['left', 'right'])
            head(p).getObjectByName('face-eye-' + side).scale.y = 1
        }
        if (id === 'P28.03') lens(c.clone().add(v(-1.34 - 0.3 * u, 0.23, 0.76)), c, 33)
        else lens(c.clone().add(v(-2.31 - u, 1.27 + u, -3.1 - 3 * u)), c.add(v(0, -0.54, 0)), 42)
      },
    }
  }
  if (id === 'P08.01')
    return {
      lens(u) {
        const t = ease(u, 0, 1)
        lens(
          v(-2.65 - 2.42 * t, 3.86 - 2.49 * t, -0.52 + 0.4 * t),
          v(-4.37, 0.53 + 0.26 * t, -3.52),
          40 - 6 * t,
        )
      },
    }
  if (id !== 'sortie') return
  who('kurapika').visible = who('pairo').visible = false
  const s = who('sheila'),
    pivot = s.parent
  const solve = bind([s]),
    home = head(s).position.clone()
  const restY = pivot.position.y
  return {
    custom: true,
    act(u) {
      const walk = ease(u, 0, 0.79),
        fall = ease(u, 0.665, 0.878),
        bend = beat(u, 0.714, 0.071)
      const a = 1.52 * fall
      pivot.position.set(
        -4.9 + 0.43 * walk + 0.05 * sin(17 * u) * (1 - fall),
        restY + 0.57 * cos(a) - 0.17 * bend,
        -5.01 + 2.16 * walk,
      )
      pivot.rotation.set(-a, 0.14 + 0.8 * ease(u, 0.43, 0.84), 0)
      head(s).position.copy(home)
      head(s).rotation.set((0.23 + 0.19 * bend) * (1 - fall), 0.04, 0.12 * sin(14 * u) * (1 - fall))
      s.getObjectByName('torso').rotation.set(0.19 * (1 - fall), 0, 0.09 * sin(16 * u) * (1 - fall))
      stride(s, walk * 2.35, 1, (1 - ease(u, 0.61, 0.7)) * ease(u, 0, 0.1) * 0.62)
      for (const side of ['left', 'right']) {
        const right = side === 'right'
        s.getObjectByName('hip-' + side).rotation.x -= 0.76 * bend + (right ? 0.58 : 0) * fall
        s.getObjectByName('knee-' + side).rotation.x += 1.46 * bend + (right ? 1.0 : 0) * fall
        s.getObjectByName('shoulder-' + side).rotation.z =
          (right ? 1 : -1) * (0.125 + 0.55 * bend + (right ? 0.05 : 0.815) * fall)
      }
      solve()
    },
    lens(u) {
      const t = ease(u, 0.32, 0.94)
      lens(
        v(-3.33 - 2.23 * t, 1.49 + 1.34 * t, -0.74 + 0.68 * t),
        v(-4.82 + 0.36 * t, 1.0 - 0.54 * t, -4.53 + 1.48 * t),
        37 + 6 * t,
      )
    },
  }
}
