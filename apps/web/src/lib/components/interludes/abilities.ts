import * as T from 'three'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { buildSupportBeastApparition } from '@black-whale/scene-kit/tour/apparitionSupportBeastView'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const V = T.Vector3
const ease = T.MathUtils.smoothstep

function baton(scene: T.Scene, a: Actor) {
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.014 : 0.032
    const x = sin((i * PI) / 5) * r,
      y = cos((i * PI) / 5) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const stars = Array.from({ length: 4 }, () => part(scene, new T.ShapeGeometry(shape), 0xffcf26))
  const palm = a.figure.getObjectByName('hand-right')!
  const scale = palm.scale.clone()
  const halo = part(scene, new T.TorusGeometry(0.105, 0.005, 6, 40), 0xffeda4)
  return (t: number, p: number) => {
    a.pose(-0.35 * p, 0.16 * p, 0.3)
    reach(a, 1, new V(0.22, -0.48 + 0.31 * p, 0.36))
    palm.scale.copy(scale).multiplyScalar(1 + 1.12 * p)
    palm.getWorldPosition(halo.position)
    halo.position.z += 0.13
    halo.scale.setScalar(p * (1 + 0.08 * sin(13 * t)))
    stars.forEach((s, i) => {
      const angle = (i * PI) / 2
      const u = ease(t, 0.27 + i * 0.21, 0.48 + i * 0.21) * p
      s.name = 'baton-star'
      s.position
        .copy(halo.position)
        .add(new V(0.047 * sin(angle), 0.047 * cos(angle) + 0.35 * (1 - u), 0.01))
      s.scale.setScalar(u)
      s.rotation.z = PI * 2 * u
    })
  }
}
function contagion(scene: T.Scene, a: Actor) {
  const core = part(scene, new T.OctahedronGeometry(0.053), 0xff4286)
  const links = Array.from({ length: 22 }, () => {
    const node = part(scene, new T.SphereGeometry(0.014, 10, 8), 0xffd6e8)
    node.name = 'contagion-node'
    const line = part(scene, new T.CylinderGeometry(0.0025, 0.0025, 1, 5), 0xab154e)
    return { node, line }
  })
  return (t: number, p: number) => {
    a.pose(0.28 * p, 0.4 * p, 0.15)
    reach(a, 0, new V(-0.038, -0.5 + 0.12 * p, 0.27))
    a.hand.getWorldPosition(core.position)
    core.position.y += 0.078
    core.position.z += 0.105
    core.rotation.set(t * 3, t * 4, 0)
    core.scale.setScalar(p)
    links.forEach(({ node, line }, i) => {
      const u = ease(t, 0.28 + i * 0.047, 0.64 + i * 0.047) * p
      const angle = (i * PI) / 11 + 0.29 * t
      const delta = new V(
        0.31 * cos(angle),
        0.22 * sin(angle),
        0.05 * cos(3 * angle),
      ).multiplyScalar(u)
      node.position.copy(core.position).add(delta)
      node.scale.setScalar(u * (1 + 0.27 * sin(12 * t + i)))
      line.position.copy(core.position).addScaledVector(delta, 0.5)
      line.scale.y = delta.length()
      line.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize())
    })
  }
}
function staff(scene: T.Scene, a: Actor) {
  const rod = group(scene, 'priest-staff')
  buildMangaPropApparition({ ...a.seen, kind: 'staff', size: 0.31 }, kit(rod))
  return (t: number, p: number) => {
    a.pose(0.42 * p, 0.43 * p, 0.2)
    rod.position.set(-0.04, -0.29, 0.34)
    rod.rotation.z = 0.24 + 1.06 * p + PI * ease(t, 0.78, 1.51)
    rod.scale.y = 0.25 + 0.75 * p
    for (const i of [0, 1])
      reach(
        a,
        i,
        rod.localToWorld(new V(0, (i ? -0.105 : 0.105) * cos(PI * ease(t, 1.02, 1.29)), 0)),
      )
  }
}
function projectile(scene: T.Scene, a: Actor) {
  const shot = group(scene, 'aura-shot')
  part(shot, new T.SphereGeometry(0.055, 18, 12), 0xf1ffff)
  const tail = part(shot, new T.ConeGeometry(0.045, 0.29, 10), 0x298ac7)
  tail.rotation.z = PI / 2
  tail.position.x = -0.14
  const wave = part(scene, new T.TorusGeometry(0.1, 0.007, 6, 32), 0xdcffff)
  return (t: number, p: number) => {
    const fire = ease(t, 0.87, 1.28)
    a.pose(0.65 * p, 0.18 * p, 0.2)
    a.figure.position.x = -0.11 * p
    reach(a, 1, new V(0.14 - 0.11 * sin(fire * PI), -0.21, 0.34))
    a.rig.joints!.hands[1].getWorldPosition(wave.position)
    wave.position.x += 0.065
    wave.scale.setScalar((0.69 + 0.14 * sin(23 * t) + fire) * p * (1 - fire))
    shot.position.copy(wave.position)
    shot.position.x += 0.88 * fire
    shot.scale.setScalar(p * (1 - ease(t, 1.23, 1.3)))
    tail.scale.y = fire
    tail.position.x = -0.14 * fire
  }
}
function predator(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'predator')
  buildSupportBeastApparition({ ...a.seen, kind: 'predator-salesale', size: 0.18 }, kit(beast))
  const smoke = Array.from({ length: 9 }, () =>
    part(scene, new T.SphereGeometry(0.045, 10, 8), 0xe2e8de),
  )
  return (t: number, p: number) => {
    a.pose(0.43 * p, 0.49 * p, 0.4)
    a.figure.position.x = -0.115 * p
    a.head.rotation.x += 0.18 * p
    const bite = ease(t, 1.18, 1.36) * (1 - ease(t, 1.4, 1.72))
    beast.position.set(0.13, -0.29 + 0.075 * p, 0.28)
    beast.rotation.z = 0.36 * sin(4 * t)
    beast.scale.set(p, p * (1 - 0.82 * bite), p)
    smoke.forEach((s, i) => {
      const u = ease(t, 0.48 + i * 0.044, 1.17 + i * 0.024)
      s.position
        .copy(beast.position)
        .add(new V(0.26 * cos(i * 2), 0.34 * sin(i * 2), 0.19).multiplyScalar(1 - u))
      s.scale.setScalar((1 - u) * p)
    })
  }
}
function transit(scene: T.Scene, a: Actor) {
  const gates = [-1, 1].map((side) => {
    const gate = group(scene, 'transit')
    const rim = part(gate, new T.TorusGeometry(0.35, 0.023, 8, 56), 0xe0caff)
    rim.scale.x = 0.35
    const hole = part(gate, new T.CircleGeometry(0.35, 56), 0x241332)
    hole.scale.x = 0.35
    gate.position.set(side * 0.28, -0.14, 0.36)
    return gate
  })
  const trail = Array.from({ length: 11 }, () =>
    part(scene, new T.OctahedronGeometry(0.019), 0xe0cbff),
  )
  // Clip the moving figure at the plane of each passage.
  const plane = new T.Plane(new V(-1, 0, 0), 0.28)
  a.figure.traverse((obj) => {
    if (obj instanceof T.Mesh) for (const m of [obj.material].flat()) m.clippingPlanes = [plane]
  })
  return (t: number, p: number) => {
    const returning = t >= 1.15
    const slide = returning ? ease(t, 1.15, 1.88) - 1 : ease(t, 0.42, 1.15)
    a.pose(0.95 * p, 0.25 * p, 0.25)
    a.figure.position.x = 0.49 * slide
    trail.forEach((spark, i) => {
      const u = ease(t, 0.83 + i * 0.025, 1.21 + i * 0.025)
      spark.position.set(0.28 - 0.56 * u, -0.15 + 0.09 * sin(i + u * PI), 0.41)
      spark.scale.setScalar(sin(u * PI))
    })
    plane.normal.x = returning ? 1 : -1
    gates.forEach((g, i) => {
      g.scale.set(p * (0.88 + 0.12 * sin(15 * t + i)), p, p)
      g.rotation.z = 0.055 * sin(t * 9 + i)
    })
  }
}
function tools(_: T.Scene, a: Actor) {
  const hand = a.figure.getObjectByName('hand-right')!
  const weapons = ['hammer', 'drill', 'axe'].map((name) =>
    a.figure.getObjectByName('padaille-' + name + '-right-hand')!,
  )
  return (t: number, p: number) => {
    const index = t < 0.86 ? 0 : t < 1.53 ? 1 : 2
    const swing = sin(PI * ease(t, 0.35, 0.85)) + sin(PI * ease(t, 1.55, 2.1))
    a.pose(-0.35 * p, 0.16 * p, 0.3)
    reach(a, 1, new V(0.215 - 0.12 * swing, -0.42 + 0.27 * p - 0.15 * swing, 0.21))
    hand.visible = p < 0.15
    weapons.forEach((w, i) => {
      w.visible = !hand.visible && index === i
      w.scale.setScalar(0.72 * p)
      const rotation = new T.Quaternion().setFromEuler(
        new T.Euler(0, i === 1 ? t * 42 : PI, PI - 0.08 - 0.36 * swing, 'ZXY'),
      )
      w.quaternion
        .copy(w.parent!.getWorldQuaternion(new T.Quaternion()).invert())
        .multiply(rotation)
    })
  }
}
function readers(scene: T.Scene, a: Actor) {
  const book = group(scene, 'tyson-book')
  part(book, new T.BoxGeometry(0.265, 0.193, 0.038), 0xab2464)
  part(book, new T.BoxGeometry(0.243, 0.173, 0.04), 0xffda79)
  part(book, new T.BoxGeometry(0.232, 0.163, 0.042), 0xbd376c)
  for (const i of [-1, 1]) {
    const petal = part(book, new T.SphereGeometry(0.037, 16, 12), 0xffdf8d)
    petal.position.set(i * 0.02, 0, 0.022)
    petal.scale.set(0.84, 1.45, 0.24)
    petal.rotation.z = -i * 0.65
  }
  const wogs = Array.from({ length: 5 }, () => {
    const w = group(scene, 'eye-wog')
    buildGuardianApparition({ ...a.seen, kind: 'wog', size: 0.134 }, kit(w))
    return w
  })
  return (t: number, p: number) => {
    a.pose(-0.21 * p, 0.46 * p, 0.12)
    book.position.set(0, -0.52 + 0.22 * p, 0.28)
    book.rotation.z = 0.13 * sin(4 * t) * p
    for (const i of [0, 1]) reach(a, i, book.localToWorld(new V(i ? 0.134 : -0.134, 0, 0)))
    wogs.forEach((w, i) => {
      const u = ease(t, 0.32 + i * 0.18, 0.83 + i * 0.18) * p
      const angle = (i * 2 * PI) / 5 + t * 0.85
      w.position
        .copy(book.position)
        .lerp(new V(0.305 * cos(angle), -0.15 + 0.31 * sin(angle), 0.34), u)
      w.rotation.z = 0.36 * sin(7 * t + i)
      w.scale.setScalar(u)
    })
  }
}
export const abilities = {
  'prince-benjamin': baton,
  'morena-prudo': contagion,
  saiyu: staff,
  theta: projectile,
  rihan: predator,
  luini: transit,
  padaille: tools,
  'prince-tyson': readers,
}
