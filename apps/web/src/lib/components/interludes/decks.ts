import * as T from 'three'
import { buildCrawlingApparition } from '@black-whale/scene-kit/tour/apparitionCrawlingView'
import {
  buildMangaPropApparition,
  paperDoll,
} from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { guardianCoin } from './succession'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
const ink = 0x211c31

function undertaker(scene: T.Scene, a: Actor) {
  const shroud = group(scene, 'undertaker-shroud')
  const bands = Array.from({ length: 11 }, (_, i) => {
    const b = part(
      shroud,
      new T.TorusGeometry(0.24, 0.009, 6, 40, 4.6),
      i % 2 ? 0x553782 : 0xe5deff,
    )
    b.rotation.set(1.37, 0, 0, 'YXZ')
    return b
  })
  const y = a.figure.position.y
  return (t: number, p: number) => {
    a.pose(-0.37 * p, 0.23 * p, 0.24)
    a.figure.position.y = y + 0.052 * sin(PI * p)
    a.head.rotation.x += 0.37 * p
    for (const i of [0, 1])
      reach(a, i, new V((i ? 1 : -1) * (0.265 - 0.154 * p), -0.47 + 0.147 * p, 0.25))
    shroud.position.set(0, -0.52 + 0.22 * p, 0.075)
    bands.forEach((b, i) => {
      const u = (i / 11 + t * 0.67) % 1
      b.position.y = 0.49 * u - 0.32
      b.rotation.y = 4 * t + i * 0.52
      b.scale.setScalar(p * sin(PI * u) * 1.27)
    })
  }
}
function surveillance(scene: T.Scene, a: Actor) {
  const doll = group(scene, 'paper-watcher')
  paperDoll({ ...a.seen, kind: 'paper', size: 0.168 }, kit(doll))
  const scraps = Array.from({ length: 14 }, (_, i) =>
    part(scene, new T.BoxGeometry(0.04, 0.023, 0.003), i % 3 ? 0xfff8ec : 0xec537b),
  )
  const y = a.figure.position.y
  return (t: number, p: number) => {
    const lift = ease(t, 0.47, 1.51) * p
    a.figure.position.set(-0.088 * p, y - 0.062, 0)
    a.pose(0.46 * p, 0.19 * p, 0.26)
    a.head.rotation.y += 0.39 * lift
    reach(a, 1, new V(0.197, -0.46 + 0.206 * p, 0.24))
    a.rig.joints!.hands[1].getWorldPosition(doll.position)
    doll.position.y += 0.154 * lift
    doll.position.z += 0.072
    doll.rotation.set(0.16, 0.76 * sin(5 * t), 0.41 * sin(t * 7))
    doll.scale.setScalar(p)
    scraps.forEach((s, i) => {
      const u = ease(t, 0.21 + 0.068 * i, 0.89 + 0.068 * i)
      s.position.set(0.32 * cos(7 * u + i), -0.56 + 0.76 * u, 0.27 + 0.12 * sin(i + 5 * u))
      s.rotation.set(i + t * 6, i, 5 * t + i)
      s.scale.setScalar(sin(u * PI) * p)
    })
  }
}
function rotation(scene: T.Scene, a: Actor) {
  const dial = group(scene, 'guard-rotation')
  part(dial, new T.CylinderGeometry(0.161, 0.161, 0.025, 40).rotateX(PI / 2), ink)
  part(dial, new T.TorusGeometry(0.164, 0.008, 6, 40), 0xe5ca72)
  const hand = part(dial, new T.BoxGeometry(0.013, 0.113, 0.009).translate(0, 0.054, 0), 0xfff3d9)
  hand.position.z = 0.022
  const posts = Array.from({ length: 3 }, (_, i) => {
    const angle = (i * 2 * PI) / 3
    const dot = part(dial, new T.CircleGeometry(0.024, 16), 0xffcc42)
    dot.position.set(0.109 * sin(angle), 0.109 * cos(angle), 0.025)
    return dot
  })
  return (t: number, p: number) => {
    a.pose(0.25 * p, 0.23 * p, 0.15)
    a.head.rotation.x += 0.24 * p
    dial.position.set(0, -0.556 + 0.227 * p, 0.314)
    const step = ease(t, 0.51, 0.76) + ease(t, 1.09, 1.34) + ease(t, 1.67, 1.92)
    hand.rotation.z = (-2 * PI * step) / 3
    posts.forEach((dot, i) =>
      dot.material.color.setHex(Math.round(step) % 3 === i ? 0xffd249 : 0x8f8799),
    )
    for (const i of [0, 1]) reach(a, i, dial.localToWorld(new V((i ? 1 : -1) * 0.16, -0.013, 0)))
  }
}
function scope(scene: T.Scene, a: Actor) {
  const device = group(scene, 'microscope')
  part(device, new T.BoxGeometry(0.307, 0.045, 0.147), ink).position.y = -0.209
  part(device, new T.TorusGeometry(0.133, 0.026, 8, 28, PI), 0x526579).rotation.z = PI / 2
  part(device, new T.BoxGeometry(0.24, 0.025, 0.113), 0x456479).position.y = -0.104
  const barrel = part(device, new T.CylinderGeometry(0.037, 0.029, 0.21, 16), ink)
  barrel.position.set(0.04, 0.102, 0)
  barrel.rotation.z = -0.29
  const eyepiece = new T.Object3D()
  eyepiece.name = 'scope-eyepiece'
  eyepiece.position.y = 0.105
  barrel.add(eyepiece)
  const offset = eyepiece.getWorldPosition(new V())
  part(barrel, new T.CylinderGeometry(0.042, 0.042, 0.054, 14), 0xb6ccd4).position.y = -0.065
  const wheel = part(device, new T.CylinderGeometry(0.042, 0.042, 0.064, 14).rotateX(PI / 2), ink)
  wheel.position.set(-0.13, -0.014, 0.055)
  part(wheel, new T.BoxGeometry(0.055, 0.007, 0.006), 0xe2faff).position.z = 0.035
  const light = part(device, new T.CircleGeometry(0.034, 20), 0x79ffff)
  light.position.set(0.009, -0.071, 0.064)
  return (t: number, p: number) => {
    a.pose(-0.37 * p, 0.21 * p, 0.25)
    a.head.rotation.x += 0.33 * p
    const eye = a.eyes[0].getWorldPosition(new V())
    eye.z += 0.028
    device.position.set(-0.149, -0.58, 0.26).lerp(eye.sub(offset), p)
    wheel.rotation.z = 6 * ease(t, 0.57, 1.56)
    light.scale.setScalar(ease(t, 1.23, 1.51) * p)
    reach(a, 0, wheel.getWorldPosition(new V()))
    reach(a, 1, device.localToWorld(new V(0.126, -0.166, 0.026)))
  }
}
function tribute(scene: T.Scene, a: Actor) {
  const coin = guardianCoin(scene)
  const box = group(scene, 'tribute-box')
  part(box, new T.BoxGeometry(0.257, 0.103, 0.188), 0x6a2a27)
  part(box, new T.BoxGeometry(0.26, 0.017, 0.19), 0xe6b03a).position.y = 0.034
  const hinge = new T.Group()
  box.add(hinge)
  hinge.position.set(0, 0.053, -0.093)
  part(hinge, new T.BoxGeometry(0.26, 0.033, 0.19), 0x47202a).position.z = 0.094
  return (t: number, p: number) => {
    a.pose(0.34 * p, 0.21 * p, 0.19)
    a.head.rotation.x += 0.22 * p
    box.position.set(0.123, -0.578 + 0.126 * p, 0.319)
    hinge.rotation.x = -1.87 * ease(t, 0.18, 0.63) * p
    const raise = ease(t, 0.62, 1.36) * p
    coin.position.copy(box.position).add(new V(-0.321 * raise, 0.061 + 0.229 * raise, 0.065))
    coin.scale.setScalar(0.85 * raise)
    coin.rotation.y = PI * 2 * raise
    reach(a, 0, coin.position.clone().add(new V(-0.063, -0.069, 0)))
    reach(a, 1, box.localToWorld(new V(0.122, -0.036, 0)))
  }
}
function trap(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'desire')
  const jaw = buildCrawlingApparition(
    { ...a.seen, kind: 'centipede', size: 0.062, colour: 0xb95e36 },
    kit(beast),
  )!
  const segments = beast.getObjectByName('segments')!.children
  const caseBox = part(scene, new T.BoxGeometry(0.177, 0.119, 0.084), 0x51312a)
  part(caseBox, new T.BoxGeometry(0.035, 0.044, 0.008), 0xffcf47).position.z = 0.045
  part(caseBox, new T.TorusGeometry(0.034, 0.009, 6, 14, PI), ink).position.y = 0.059
  return (t: number, p: number) => {
    const coil = ease(t, 0.42, 1.43) * p
    a.pose(-0.34 * p, 0.28 * p, 0.23)
    a.head.rotation.z += 0.18 * coil
    reach(a, 0, new V(-0.154, -0.49 + 0.097 * p, 0.247))
    a.hand.getWorldPosition(caseBox.position)
    caseBox.position.y += 0.101
    caseBox.scale.setScalar(p)
    beast.position
      .copy(caseBox.position)
      .add(new V(0.45 - 0.335 * coil, -0.117 + 0.103 * coil, 0.119))
    beast.rotation.y = -0.22
    beast.scale.setScalar(p)
    jaw.rotation.z = -0.42 * sin(PI * ease(t, 1.19, 1.61))
    segments.forEach((s, i) => {
      const angle = (i + 1) * 0.49 * coil
      s.position.x = -0.043 * i * (1 - coil) + 0.127 * (cos(angle) - 1)
      s.position.y = 0.118 * sin(angle) + 0.016 * sin(11 * t - i) * (1 - coil)
      s.rotation.z = angle - PI / 2
    })
  }
}
function search(scene: T.Scene, a: Actor) {
  const phone = group(scene, 'missing-contact')
  buildMangaPropApparition({ ...a.seen, kind: 'phone', stage: 0, size: 0.193 }, kit(phone))
  for (const side of [-1, 1]) phone.getObjectByName('beetle-wing-' + side)!.visible = false
  const cross = [-1, 1].map((side) => {
    const slash = part(phone, new T.BoxGeometry(0.009, 0.058, 0.004), 0xff4c61)
    slash.position.set(0, 0.058, 0.029)
    slash.rotation.z = (side * PI) / 4
    return slash
  })
  const pulses = [0, 1, 2].map(() =>
    part(scene, new T.TorusGeometry(0.072, 0.008, 6, 24, 1.8), 0xe6ffff),
  )
  return (t: number, p: number) => {
    const lost = ease(t, 1.24, 1.42) * p
    a.pose(-0.33 * p, 0.28 * p, 0.26)
    a.head.rotation.x += 0.25 * lost
    phone.position.set(-0.139, -0.463 + 0.237 * p, 0.281)
    phone.rotation.z = 0.13 * p + 0.045 * sin(47 * t) * (p - lost)
    reach(a, 0, phone.localToWorld(new V(-0.036, -0.08, 0)))
    reach(
      a,
      1,
      new V(0.218, -0.43, 0.2).lerp(
        phone.localToWorld(new V(0.028, -0.033, 0.05)),
        sin(PI * ease(t, 0.18, 0.74)),
      ),
    )
    cross.forEach((c) => c.scale.setScalar(lost))
    pulses.forEach((r, i) => {
      const u = ease(t, 0.34 + i * 0.25, 0.76 + i * 0.25)
      r.position.copy(phone.position).add(new V(0.031, 0.094, 0))
      r.rotation.z = -0.54
      r.scale.setScalar(0.55 + u)
      r.material.transparent = true
      r.material.opacity = sin(PI * u)
    })
  }
}
function autograph(scene: T.Scene, a: Actor) {
  const board = group(scene, 'autograph-board')
  part(board, new T.BoxGeometry(0.319, 0.307, 0.014), 0xbc832f)
  part(board, new T.BoxGeometry(0.301, 0.289, 0.016), 0xfff3d9)
  const spider = new T.Group()
  board.add(spider)
  spider.position.set(0, 0.048, 0.013)
  part(spider, new T.SphereGeometry(0.038, 12, 10), ink).scale.set(0.79, 1.23, 0.16)
  for (const i of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const leg = part(spider, new T.BoxGeometry(0.077, 0.006, 0.003), ink)
      leg.position.set(i * 0.046, (j - 2.5) * 0.016, 0)
      leg.rotation.z = i * (j - 2.5) * 0.24
    }
  const pen = part(scene, new T.CylinderGeometry(0.013, 0.009, 0.222, 10), ink)
  const flashes = Array.from({ length: 6 }, (_, i) => {
    const f = part(scene, new T.OctahedronGeometry(0.034), 0xfffeae)
    f.position.set((i % 2 ? 1 : -1) * 0.268, -0.07 - 0.148 * Math.floor(i / 2), 0.322)
    return f
  })
  return (t: number, p: number) => {
    a.pose(0.22 * p, 0.43 * p, 0.2)
    board.position.set(-0.054, -0.57 + 0.258 * p, 0.243)
    board.rotation.z = 0.092 * sin(5 * t) * p
    reach(a, 0, board.localToWorld(new V(-0.149, -0.081, 0.018)))
    pen.position.set(0.19, -0.49 + 0.257 * p, 0.295)
    pen.rotation.z = -0.35 + 0.24 * sin(9 * t)
    reach(a, 1, pen.position.clone())
    flashes.forEach((f, i) => {
      const size = p * (0.63 + 0.55 * sin(11 * t + i))
      f.scale.set(size * 0.45, size * 1.6, size)
    })
  }
}
export const decks = {
  'misha-hao': undertaker,
  ginta: surveillance,
  'saccho-kobayakawa': rotation,
  'sanbica-norton': scope,
  'onior-longbao': tribute,
  'brocco-li': trap,
  otocin: search,
  tsudonke: autograph,
}
