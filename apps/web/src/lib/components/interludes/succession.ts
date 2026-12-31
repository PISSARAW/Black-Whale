import * as T from 'three'
import { buildGrimmelArrow } from '@black-whale/scene-kit/tour/emittedHatsuModels'
import { buildWormPortal } from '@black-whale/scene-kit/tour/apparitionPortalView'
import { buildBiohazardApparition } from '@black-whale/scene-kit/tour/apparitionBiohazardView'
import { buildGelSnakeStrike } from '@black-whale/scene-kit/tour/gelSnakeHead'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const ease = T.MathUtils.smoothstep
const V = T.Vector3
const { sin, cos, PI } = Math
export function transformBiscuit(scene: T.Scene, small: Actor, adult: Actor) {
  const rays = group(scene, 'biscuit-burst')
  for (let i = 0; i < 24; i++) {
    const r = part(
      rays,
      new T.ConeGeometry(0.029, 0.32 + (i % 3) * 0.06, 4),
      i % 2 ? 0xffec94 : 0xff6092,
    )
    const angle = (i * PI) / 12
    r.rotation.z = angle
    r.position.set(-sin(angle) * 0.49, cos(angle) * 0.49, 0)
  }
  return (t: number, p: number) => {
    const strong = p > 0.55
    small.figure.visible = !strong
    adult.figure.visible = strong
    small.pose(-0.24, 0.15 + p, 0.6)
    small.head.rotation.x += 0.7 * p
    adult.pose(0.2 - 0.24 * p, 0.6, 0.1)
    for (const i of [0, 1]) reach(adult, i, new V((i ? 1 : -1) * 0.255, -0.32 + 0.31 * p, 0.12))
    rays.position.set(0, -0.17, 0.43)
    rays.rotation.z = 0.25 * t
    rays.scale.setScalar(0.04 + 1.6 * ease(p, 0.42, 1))
    rays.visible = p > 0.42 && (p < 1 || t < 1.6)
  }
}
function arrow(scene: T.Scene, a: Actor) {
  const shaft = buildGrimmelArrow(T, new T.MeshBasicMaterial({ color: 0xe6ffff }))
  scene.add(shaft)
  shaft.rotation.y = -PI / 2
  const bow = part(scene, new T.TorusGeometry(0.36, 0.014, 8, 50, 2.4), 0x38bfff)
  bow.rotation.z = -1.2
  const strings = [-1, 1].map(() =>
    part(scene, new T.CylinderGeometry(0.004, 0.004, 1, 6), 0xafffff),
  )
  return (t: number, p: number) => {
    const fire = ease(t, 1.08, 1.28)
    a.pose(0.48 * p, p, 0.1)
    a.figure.position.x = -0.09 * p
    const draw = -0.04 - 0.21 * p + 0.28 * fire * p
    reach(a, 0, new V(draw - fire * p * 0.26, -0.21, 0.28))
    reach(a, 1, new V(0.26, -0.21, 0.28))
    bow.position.set(-0.1, -0.21, 0.3)
    bow.scale.setScalar(p)
    shaft.position.set(draw + 0.24 + 0.95 * fire, -0.21, 0.31)
    shaft.scale.setScalar(0.3 * p)
    strings.forEach((s, i) => {
      const tip = new V(-0.1 + 0.36 * cos(1.2) * p, -0.21 + (i ? 1 : -1) * 0.36 * sin(1.2) * p, 0.3)
      const delta = new V(draw, -0.21, 0.3).sub(tip)
      s.position.copy(tip).addScaledVector(delta, 0.5)
      s.scale.y = delta.length() * p
      s.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize())
    })
  }
}
function worm(scene: T.Scene, a: Actor) {
  const door = group(scene, 'worm')
  buildWormPortal({ ...a.seen, kind: 'portal', stage: 2, size: 0.54 }, kit(door))
  door.position.set(0.19, -0.17, 0.1)
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const handle = door.getObjectByName('magical-worm-handle')!
  return (t: number, p: number) => {
    const open = ease(t, 0.47, 1.32) * p
    a.figure.position.x = -0.17 + 0.105 * ease(t, 1.25, 1.88) * p
    a.figure.position.z = -0.42 * ease(t, 1.25, 1.88) * p
    a.pose(0.95 * p, 0.12 * p, 0.3)
    leaf.rotation.y = 1.54 * open
    reach(a, 1, handle.getWorldPosition(new V()))
  }
}
function pigeons(scene: T.Scene, a: Actor) {
  const pair = group(scene, 'biohazard')
  buildBiohazardApparition({ ...a.seen, kind: 'animal-object', size: 0.31, stage: 1 }, kit(pair))
  const birds = pair.children.filter((m) => m.name.startsWith('pigeon-'))
  const wings = [-1, 1].map((i) => pair.getObjectByName('pigeon-wing-' + i)!)
  return (t: number, p: number) => {
    a.pose(-0.33 * p, p, 0.48)
    reach(a, 0, new V(-0.05, -0.51 + 0.18 * p, 0.31))
    a.hand.getWorldPosition(pair.position)
    pair.position.y += 0.17 * ease(t, 0.86, 1.75) * p
    pair.rotation.set(1.13 * (1 - p), 0.37 * sin(4 * t) * p, 0)
    for (const b of birds) b.visible = p > 0.52
    wings.forEach((wing, i) => {
      const beat = sin((t - 0.53) * 24)
      wing.rotation.z = (i ? 1 : -1) * (0.9 + 0.69 * beat)
      wing.position.x = (i ? 1 : -1) * (0.235 + 0.045 * beat)
    })
  }
}
function snake(scene: T.Scene, a: Actor) {
  const root = group(scene, 'snake-arm')
  const head = buildGelSnakeStrike(kit(root))
  return (t: number, p: number) => {
    a.pose(-0.3 * p, p, 0.4)
    reach(a, 0, new V(-0.22, -0.48 + 0.19 * p, 0.19))
    a.hand.getWorldPosition(root.position)
    root.scale.setScalar(0.29 * p)
    root.rotation.z = 0.09 + 0.17 * sin(5 * t)
    head.rotation.set(0.16, PI + 0.44 * sin(5 * t), 0.12)
    const strike = ease(t, 1, 1.2) * (1 - ease(t, 1.27, 1.65))
    head.scale.setScalar(1 + strike * 0.67)
    root.rotation.x = 0.4 + strike * 0.75
  }
}
function haiku(scene: T.Scene, a: Actor) {
  const page = group(scene, 'haiku')
  part(page, new T.BoxGeometry(0.32, 0.23, 0.008), 0xfff0cc)
  const strokes = Array.from({ length: 17 }, (_, i) => {
    const s = part(page, new T.BoxGeometry(0.009 + 0.003 * (i % 4), 0.009, 0.003), 0x24182a)
    const col = i < 5 ? 0 : i < 12 ? 1 : 2
    s.position.set(0.085 - 0.085 * col, 0.084 - 0.027 * (i - [0, 5, 12][col]), 0.008)
    s.rotation.z = sin(i * 4)
    return s
  })
  const brush = part(scene, new T.CylinderGeometry(0.013, 0.002, 0.21, 8), 0x381c24)
  const fire = Array.from({ length: 19 }, (_, i) =>
    part(page, new T.ConeGeometry(0.035, 0.21, 6), [0xff4222, 0xffa212, 0xffec6a][i % 3]),
  )
  return (t: number, p: number) => {
    a.pose(-0.24 * p, 0.7 * p, 0.3)
    page.position.set(0.04, -0.43 + p * 0.13, 0.3)
    page.rotation.z = 0.14 * p
    const n = Math.floor(ease(t, 0.17, 1.08) * 17 * (1 - ease(t, 2, 2.4)))
    strokes.forEach((s, i) => (s.visible = i < n))
    strokes[Math.min(n, 16)].getWorldPosition(brush.position)
    brush.rotation.z = 0.98
    brush.position.add(new V(-0.09, 0.06, 0.02))
    brush.position.x -= 0.21 * ease(t, 1.08, 1.4) * p
    reach(a, 0, brush.position.clone())
    reach(a, 1, page.localToWorld(new V(0.16, -0.05, 0)))
    fire.forEach((f, i) => {
      const h = ease(t, 1.05, 1.36) * p * (0.73 + 0.33 * sin(24 * t + i * 5))
      f.scale.setScalar(h)
      f.position.set((i - 9) * 0.018, 0.086 + 0.074 * h, 0.01 + i * 0.001)
      f.rotation.z = 0.27 * sin(i + 12 * t)
    })
  }
}
function scouts(scene: T.Scene, a: Actor) {
  const drops = Array.from({ length: 7 }, () => {
    const d = group(scene, 'scout')
    part(d, new T.SphereGeometry(0.052, 20, 12), 0xba0d38)
    part(d, new T.ConeGeometry(0.042, 0.083, 12), 0xba0d38).position.y = 0.066
    part(d, new T.SphereGeometry(0.032, 16, 10), 0xfff2d9).position.z = 0.031
    part(d, new T.SphereGeometry(0.018, 12, 8), 0x1e172c).position.z = 0.056
    return d
  })
  return (t: number, p: number) => {
    a.pose(-0.4 * p, 0.55 * p, 0.3)
    reach(a, 0, new V(-0.13, -0.45 + 0.16 * p, 0.26))
    drops.forEach((d, i) => {
      const u = ease(t, 0.26 + i * 0.115, 0.76 + i * 0.115) * p
      const angle = (i * PI * 2) / 7 + t * 0.85
      a.hand.getWorldPosition(d.position)
      d.position.lerp(new V(0.32 * cos(angle), -0.16 + 0.34 * sin(angle), 0.32), u)
      d.rotation.y = 0.62 * sin(i + t * 6)
      d.scale.setScalar(Math.sqrt(u))
    })
  }
}
export function guardianCoin(scene: T.Scene) {
  const medal = group(scene, 'guardian-coin')
  part(medal, new T.CylinderGeometry(0.1, 0.1, 0.018, 48), 0xffcc48).rotation.x = PI / 2
  for (const sign of [-1, 1]) {
    const face = new T.Group()
    medal.add(face)
    face.rotation.y = sign < 0 ? PI : 0
    part(face, new T.TorusGeometry(0.081, 0.005, 6, 40), 0xb36a14).position.z = 0.01
    part(face, new T.BoxGeometry(0.014, 0.093, 0.005), 0x754016).position.z = 0.012
    const tip = part(face, new T.BoxGeometry(0.038, 0.013, 0.005), 0x754016)
    tip.position.set(-0.011, 0.033, 0.012)
    tip.rotation.z = 0.67
  }
  return medal
}
function coin(scene: T.Scene, a: Actor) {
  const medal = guardianCoin(scene)
  return (t: number, p: number) => {
    a.pose(0.34 * p, 0.51 * p, 0.3)
    reach(a, 0, new V(-0.18, -0.46 + 0.15 * p, 0.24))
    a.hand.getWorldPosition(medal.position)
    const flight = T.MathUtils.clamp((t - 0.42) / 1.22, 0, 1)
    medal.position.y += 0.11 + 0.32 * 4 * flight * (1 - flight)
    medal.position.x -= 0.093
    medal.rotation.x = 4 * PI * flight
    medal.rotation.y = 0.32 * sin(t * 5) * p
    medal.scale.setScalar(0.54 + 0.46 * p)
  }
}
export const succession = {
  'prince-halkenburg': arrow,
  'prince-fugetsu': worm,
  'hinrigh-biganduffno': pigeons,
  basho: haiku,
  gel: snake,
  'zakuro-custard': scouts,
  'prince-zhanglei': coin,
}
