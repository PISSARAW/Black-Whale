import * as T from 'three'
import { buildSupportBeastApparition } from '@black-whale/scene-kit/tour/apparitionSupportBeastView'
import { buildTsuchibokko } from '@black-whale/scene-kit/tour/silentMajoritySnake'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
const ink = 0x211c31

function sentry(scene: T.Scene, a: Actor) {
  const cell = group(scene, 'cell-lock')
  for (let i = 0; i < 5; i++)
    part(cell, new T.CylinderGeometry(0.017, 0.017, 1.3, 10), 0x424357).position.x = 0.104 * i
  part(cell, new T.BoxGeometry(0.47, 0.048, 0.045), ink).position.set(0.2, -0.3, 0)
  const bolt = part(cell, new T.BoxGeometry(0.176, 0.086, 0.055), 0x949baa)
  bolt.position.set(0.03, -0.3, 0.04)
  const latch = part(
    bolt,
    new T.CylinderGeometry(0.026, 0.026, 0.067, 10).rotateX(PI / 2),
    0xffcf70,
  )
  latch.position.set(-0.04, 0, 0.03)
  return (t: number, p: number) => {
    const shut = ease(t, 0.27, 0.87) * p
    const lock = ease(t, 0.87, 1.1) * p
    cell.position.set(0.48 - 0.396 * shut, 0, 0.258)
    bolt.position.x = 0.063 - 0.101 * lock
    a.figure.position.x = -0.14 * p
    a.pose(0.59 * p, 0.16 * p, 0.25)
    reach(a, 1, latch.getWorldPosition(new V()))
    reach(a, 0, new V(-0.26, -0.5 + 0.317 * lock, 0.245))
    a.head.rotation.y -= 0.53 * ease(t, 1.12, 1.64) * p
  }
}
function heartbeat(scene: T.Scene, a: Actor) {
  const heart = group(scene, 'steady-beat')
  const outline = new T.Shape()
  outline.moveTo(0, -0.074)
  outline.bezierCurveTo(-0.17, 0.041, -0.052, 0.114, 0, 0.045)
  outline.bezierCurveTo(0.052, 0.114, 0.17, 0.041, 0, -0.074)
  part(heart, new T.ExtrudeGeometry(outline, { depth: 0.014, bevelEnabled: false }), 0xba1741)
  const echoes = [0, 1].map(() => part(scene, new T.TorusGeometry(0.164, 0.006, 6, 40), 0xffeed9))
  return (t: number, p: number) => {
    a.pose(0.22 * p, 0.28 * p, 0.34)
    reach(a, 0, new V(0.033, -0.316, 0.223))
    heart.position.set(0.106, -0.267, 0.324)
    const phase = t % 0.8
    const beat = sin(PI * ease(phase, 0.12, 0.32)) + 0.57 * sin(PI * ease(phase, 0.32, 0.5))
    heart.scale.setScalar(p * (0.88 + 0.34 * beat))
    echoes.forEach((s, i) => {
      const u = ease(phase, 0.19 + i * 0.164, 0.57 + i * 0.164)
      s.position.copy(heart.position)
      s.scale.setScalar(p * (0.43 + 0.75 * u))
      s.material.transparent = true
      s.material.opacity = sin(PI * u)
    })
  }
}
function lesson(scene: T.Scene, a: Actor) {
  const dolphin = group(scene, 'lesson')
  buildSupportBeastApparition({ ...a.seen, kind: 'dolphin', size: 0.134 }, kit(dolphin))
  const glass = group(scene, 'water-divination')
  const cup = part(glass, new T.CylinderGeometry(0.093, 0.069, 0.17, 24), 0xbbf6ff)
  cup.material.transparent = true
  cup.material.opacity = 0.47
  cup.material.depthWrite = false
  part(glass, new T.CylinderGeometry(0.084, 0.066, 0.132, 24), 0x369ed1).position.y = -0.011
  const leaf = part(glass, new T.SphereGeometry(0.052, 14, 10), 0x489447)
  leaf.position.y = 0.081
  leaf.scale.set(1.13, 0.24, 0.59)
  return (t: number, p: number) => {
    a.pose(0.37 * p, 0.23 * p, 0.24)
    a.head.rotation.x += 0.258 * p
    glass.position.set(-0.058, -0.51 + 0.169 * p, 0.282)
    for (const i of [0, 1]) reach(a, i, glass.localToWorld(new V((i ? 1 : -1) * 0.097, -0.04, 0)))
    dolphin.position.set(0.228, -0.49 + 0.331 * p + 0.033 * sin(t * 7), 0.26)
    dolphin.rotation.z = -0.42 + 0.2 * sin(t * 4)
    dolphin.scale.setScalar(p)
    leaf.rotation.set(0.52, 0.23 * sin(t * 7), 0.127 * sin(11 * t))
  }
}
function ambush(scene: T.Scene, a: Actor) {
  const snakes = Array.from({ length: 4 }, () => {
    const root = group(scene, 'silent-majority')
    buildTsuchibokko({ ...a.seen, kind: 'blood-snake', size: 0.165 }, kit(root))
    return root
  })
  const y = a.figure.position.y
  return (t: number, p: number) => {
    const recoil = ease(t, 0.9, 1.22) * p
    a.pose(-0.34 * p + 0.65 * recoil, 0.39 * recoil, 0.37)
    a.figure.position.y = y - 0.081 * recoil
    a.head.rotation.x += 0.5 * recoil
    snakes.forEach((s, i) => {
      const side = i % 2 ? 1 : -1
      const u = ease(t, 0.19 + i * 0.157, 0.77 + i * 0.157) * p
      const strike = ease(t, 0.8 + i * 0.115, 1.05 + i * 0.115) * p
      s.position.set(
        side * (i < 2 ? 0.283 : 0.166),
        -0.662 + u * (i < 2 ? 0.351 : 0.129),
        0.262 + i * 0.037,
      )
      s.rotation.set(0.21, side * -0.6, side * (0.14 + 0.62 * strike))
      s.scale.setScalar(u)
    })
  }
}
function rift(scene: T.Scene, a: Actor) {
  const portal = group(scene, 'warehouse-rift')
  const opening = part(portal, new T.CircleGeometry(0.211, 44), 0x191528)
  opening.scale.x = 0.67
  for (let i = 0; i < 4; i++) {
    const ring = part(
      portal,
      new T.TorusGeometry(0.211 - 0.036 * i, 0.007, 6, 48),
      i === 0 ? 0xffefbb : 0x7365b4,
    )
    ring.scale.x = 0.67
    ring.position.z = 0.006
  }
  const crates = [0, 1].map((i) => {
    const box = part(scene, new T.BoxGeometry(0.259, 0.19, 0.16), 0x996045)
    for (const d of [-1, 1]) {
      const slat = part(box, new T.BoxGeometry(0.302, 0.019, 0.012), 0xe0b277)
      slat.position.z = 0.086
      slat.rotation.z = d * 0.59
    }
    box.position.set(0.217, -0.535 + 0.203 * i, 0.027)
    return box
  })
  return (t: number, p: number) => {
    a.pose(0.67 * p, 0.22 * p, 0.15)
    a.figure.position.x = -0.124 * p
    a.head.rotation.y += 0.59 * p
    portal.position.set(0.206, -0.024, 0.173)
    portal.scale.setScalar(p)
    portal.rotation.z = 0.09 * sin(t * 6)
    crates[1].rotation.z = 0.043 * sin(23 * t) * p
    reach(a, 1, new V(0.01, -0.43 + 0.28 * p, 0.235))
  }
}
export function interrogateHanal(scene: T.Scene, a: Actor, lynch: Actor) {
  const voice = group(scene, 'truth-echo')
  const bars = Array.from({ length: 11 }, (_, i) => {
    const s = part(voice, new T.BoxGeometry(0.012, 0.098, 0.01), 0xfff2ae)
    s.position.x = 0.022 * (i - 5)
    return s
  })
  const burst = part(scene, new T.TorusGeometry(0.098, 0.014, 5, 12), 0xffec69)
  const base = a.figure.position.y
  return (t: number, p: number) => {
    const jab = ease(t, 0.47, 0.68) * (1 - ease(t, 0.72, 1.04))
    const bend = ease(t, 0.67, 0.95) * p
    lynch.figure.position.x = -0.48 + 0.274 * p
    lynch.pose(1.09, 0.24, 0.14)
    a.figure.position.set(0.13 * p + 0.045 * jab, base - 0.124 * bend, 0)
    a.pose(-0.74 * p, 0.24 * bend, 0.4)
    a.head.rotation.x += 0.59 * bend
    reach(lynch, 1, new V(-0.146 + 0.231 * jab, -0.423, 0.244))
    lynch.rig.joints!.hands[1].getWorldPosition(burst.position)
    burst.position.z += 0.082
    burst.scale.setScalar(sin(PI * ease(t, 0.6, 0.87)))
    voice.position.set(0.143, -0.433 + 0.088 * ease(t, 0.82, 1.67), 0.39)
    voice.scale.setScalar(ease(t, 0.78, 1.04) * (1 - ease(t, 1.68, 1.95)))
    bars.forEach(
      (s, i) => (s.scale.y = 0.12 + Math.abs(sin(14 * t + i * 3.71)) * sin(((i + 1) * PI) / 12)),
    )
  }
}
function verdict(scene: T.Scene, a: Actor) {
  const hammer = group(scene, 'gavel')
  const handle = part(hammer, new T.CylinderGeometry(0.018, 0.021, 0.34, 12), 0x6a3824)
  handle.position.y = 0.095
  const head = part(hammer, new T.CylinderGeometry(0.064, 0.064, 0.186, 18), 0x47202a)
  head.rotation.z = PI / 2
  head.name = 'gavel-head'
  head.position.y = 0.247
  part(head, new T.CylinderGeometry(0.067, 0.067, 0.067, 20), 0xeab24b)
  const block = part(scene, new T.CylinderGeometry(0.123, 0.14, 0.063, 24), 0x86412d)
  block.name = 'sounding-block'
  block.position.set(0.013, -0.471, 0.327)
  const shock = part(scene, new T.TorusGeometry(0.14, 0.009, 6, 40), 0xffe6aa)
  shock.position.set(0.013, -0.432, 0.33)
  shock.rotation.x = 1.27
  return (t: number, p: number) => {
    const strike = ease(t, 0.67, 0.91) * (1 - ease(t, 1.02, 1.53))
    a.pose(-0.33 * p, 0.16 * p, 0.26)
    hammer.rotation.z = 0.28 + (PI / 2 - 0.28) * strike
    hammer.position.set(0.237, -0.48 + 0.299 * p - 0.1655 * strike, 0.329)
    reach(a, 1, hammer.position.clone())
    const u = ease(t, 0.91, 1.29)
    shock.scale.setScalar(1 + u)
    shock.material.transparent = true
    shock.material.opacity = sin(PI * u)
  }
}
function escape(scene: T.Scene, a: Actor) {
  const helm = group(scene, 'escape-helm')
  helm.position.set(0, -0.38, 0.326)
  part(helm, new T.TorusGeometry(0.197, 0.021, 8, 42), 0x865030)
  part(helm, new T.CylinderGeometry(0.056, 0.056, 0.046, 16).rotateX(PI / 2), 0x9caab9)
  for (let i = 0; i < 3; i++)
    part(helm, new T.BoxGeometry(0.021, 0.392, 0.018), 0xb6cbd4).rotation.z = (i * PI) / 3
  const spray = Array.from({ length: 26 }, () =>
    part(scene, new T.SphereGeometry(0.014, 8, 6), 0xf0ffff),
  )
  return (t: number, p: number) => {
    a.pose(-0.32 * p, 0.42 * p, 0.18)
    helm.rotation.z = 0.74 * p * sin(4 * t)
    for (const i of [0, 1]) reach(a, i, helm.localToWorld(new V((i ? 1 : -1) * 0.172, 0.095, 0)))
    spray.forEach((s, i) => {
      const u = (i * 0.618 + t * 1.55) % 1
      s.position.set(
        (i % 2 ? 1 : -1) * (0.23 + 0.22 * u),
        -0.658 + 0.39 * sin(PI * u) + 0.056 * sin(i),
        0.382,
      )
      s.scale.setScalar(sin(PI * u) * p)
    })
  }
}
export const voyage = {
  kanzai: sentry,
  kaiser: heartbeat,
  danjin: lesson,
  myuhan: ambush,
  'keni-wang': rift,
  'botobai-gigante': verdict,
  keeney: escape,
}
