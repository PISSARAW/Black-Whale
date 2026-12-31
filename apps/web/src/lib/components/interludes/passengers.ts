import * as T from 'three'
import { buildDragonApparition } from '@black-whale/scene-kit/tour/apparitionDragonView'
import { buildLsdfApparition } from '@black-whale/scene-kit/tour/apparitionLsdfView'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
const ink = 0x211d30

function interrogation(scene: T.Scene, a: Actor) {
  // Keep the pale vest distinct from the arms under flat lighting.
  a.figure.traverse((obj) => {
    if (obj instanceof T.Mesh && obj.material.color?.getHex() === a.profile.jacket)
      obj.material.color.setHex(0xfffaf0)
  })
  const target = group(scene, 'witness')
  part(target, new T.SphereGeometry(0.093, 20, 16), ink).position.y = 0.17
  part(target, new T.CapsuleGeometry(0.129, 0.28, 6, 16), ink).position.y = -0.146
  const voice = group(scene, 'soul-voice')
  const bars = Array.from({ length: 13 }, (_, i) => {
    const bar = part(voice, new T.BoxGeometry(0.012, 0.07, 0.012), 0xffecbc)
    bar.position.x = (i - 6) * 0.019
    return bar
  })
  const burst = part(scene, new T.TorusGeometry(0.105, 0.011, 5, 12), 0xffd73e)
  return (t: number, p: number) => {
    const jab = ease(t, 0.53, 0.73) * (1 - ease(t, 0.78, 1.14))
    a.figure.position.x = -0.14 + 0.064 * jab
    a.pose(0.58 * p, 0.25 * p, 0.37)
    a.head.rotation.z += 0.24 * sin(PI * ease(t, 0.14, 0.51))
    reach(a, 1, new V(-0.045 + 0.214 * jab, -0.22, 0.22))
    target.position.set(0.244 + 0.042 * jab, -0.21, 0.16)
    target.rotation.z = -0.29 * jab
    a.rig.joints!.hands[1].getWorldPosition(burst.position)
    burst.position.z += 0.075
    burst.scale.setScalar(ease(t, 0.67, 0.81) * (1 - ease(t, 0.82, 1)))
    voice.position.copy(target.position).add(new V(-0.077, 0.026, 0.186))
    voice.scale.setScalar(ease(t, 0.82, 1.02) * (1 - ease(t, 1.8, 2.1)))
    bars.forEach(
      (b, i) => (b.scale.y = 0.25 + 1.6 * Math.abs(sin(i * 4 + t * 19)) * sin((PI * (i + 1)) / 14)),
    )
  }
}
function consoleScan(scene: T.Scene, a: Actor) {
  const deck = group(scene, 'combo-master')
  part(deck, new T.BoxGeometry(0.36, 0.206, 0.055), ink)
  part(deck, new T.BoxGeometry(0.219, 0.148, 0.012), 0x194350).position.z = 0.031
  for (const angle of [0, PI / 2]) {
    const key = part(deck, new T.BoxGeometry(0.071, 0.021, 0.015), 0xc0d7db)
    key.position.set(-0.143, 0, 0.033)
    key.rotation.z = angle
  }
  for (const i of [-1, 1])
    part(
      deck,
      new T.CylinderGeometry(0.017, 0.017, 0.014, 14).rotateX(PI / 2),
      i < 0 ? 0xff566b : 0xffe256,
    ).position.set(0.143 + i * 0.014, i * 0.019, 0.035)
  const cells = Array.from({ length: 6 }, (_, i) => {
    const cell = part(deck, new T.BoxGeometry(0.023, 0.092, 0.008), 0x71ffc7)
    cell.position.set((i - 2.5) * 0.032, 0, 0.04)
    return cell
  })
  return (t: number, p: number) => {
    a.pose(-0.24 * p, 0.18 * p, 0.24)
    a.head.rotation.x += 0.29 * p
    deck.position.set(0, -0.55 + 0.24 * p, 0.296)
    deck.rotation.set(-0.31 * p, 0.17 * sin(4 * t) * p, -0.09 * p)
    for (const i of [0, 1]) reach(a, i, deck.localToWorld(new V(i ? 0.18 : -0.18, 0, 0)))
    cells.forEach((c, i) => {
      c.scale.y = ease(t, 0.42 + i * 0.165, 0.52 + i * 0.165) * p
      c.material.color.setHex(t > 1.47 ? 0xffcd46 : 0x71ffc7)
    })
  }
}
function synthesis(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'synthesis')
  buildGuardianApparition({ ...a.seen, kind: 'toad', size: 0.105, colour: 0x7fb08a }, kit(beast))
  const flask = group(scene, 'vial')
  const glass = part(flask, new T.CylinderGeometry(0.049, 0.049, 0.174, 20), 0xcafffd)
  glass.material.transparent = true
  glass.material.opacity = 0.35
  glass.material.depthWrite = false
  part(flask, new T.TorusGeometry(0.049, 0.009, 6, 20), 0xe2ffff).rotation.x = PI / 2
  flask.children[1].position.y = 0.088
  const liquid = part(flask, new T.CylinderGeometry(0.044, 0.044, 0.142, 20), 0x00e5b3)
  const drops = Array.from({ length: 4 }, () =>
    part(scene, new T.SphereGeometry(0.022, 12, 8), 0x008cc4),
  )
  return (t: number, p: number) => {
    a.pose(-0.31 * p, 0.35 * p, 0.3)
    reach(a, 0, new V(-0.153, -0.47 + 0.086 * p, 0.22))
    a.hand.getWorldPosition(flask.position)
    flask.position.z += 0.12
    beast.position.set(0.193, -0.35 + 0.13 * p, 0.26)
    beast.rotation.y = -0.29 + 0.13 * sin(8 * t)
    beast.scale.setScalar(p)
    const fill = ease(t, 0.8, 1.92) * p
    liquid.scale.y = fill
    liquid.position.y = -0.08 + 0.071 * fill
    drops.forEach((d, i) => {
      const u = ease(t, 0.54 + i * 0.24, 0.94 + i * 0.24)
      d.position
        .copy(beast.position)
        .add(new V(-0.073, -0.044, 0.074))
        .lerp(flask.position, u)
      d.position.y += 0.105 * sin(PI * u)
      d.scale.setScalar(sin(PI * u) * p)
    })
  }
}
function guards(scene: T.Scene, a: Actor) {
  const force = group(scene, 'lsdf')
  const formation = buildLsdfApparition({ ...a.seen, kind: 'lsdf-guard', stage: 5 }, kit(force))!
  force.position.set(0, -0.62, 0.35)
  force.scale.setScalar(0.207)
  const starts = formation.children.map((c) => c.position.clone())
  return (t: number, p: number) => {
    a.pose(0.23 * p, 0.54 * p, -0.1)
    reach(a, 1, new V(0.226, -0.45 + 0.32 * p, 0.13))
    formation.position.z = 0.19 * p
    formation.children.forEach((guard, i) => {
      const u = ease(t, 0.17 + i * 0.27, 0.54 + i * 0.27) * p
      guard.position.copy(starts[i])
      guard.position.y -= 2.2 * (1 - u)
      guard.position.y += 0.083 * Math.abs(sin(11 * t - i)) * u
      guard.rotation.y = 0.19 * sin(11 * t - i)
    })
  }
}
function transfer(scene: T.Scene, a: Actor) {
  const cubes = [0, 1].map(() => part(scene, new T.BoxGeometry(0.142, 0.143, 0.143), 0x617285))
  const bolt = part(scene, new T.OctahedronGeometry(0.049), 0xffde55)
  bolt.name = 'damage-transfer'
  const shards = Array.from({ length: 8 }, (_, i) =>
    part(scene, new T.TetrahedronGeometry(0.053), i % 2 ? 0x344256 : 0x829aad),
  )
  return (t: number, p: number) => {
    a.pose(-0.36 * p, 0.33 * p, 0.16)
    cubes.forEach((c, i) => {
      reach(a, i, new V((i ? 1 : -1) * 0.231, -0.43 + p * 0.142, 0.24))
      a.rig.joints!.hands[i].getWorldPosition(c.position)
      c.position.y += 0.088
      c.rotation.set(0.32, i ? 0.41 : -0.41, 0.1)
    })
    const pass = ease(t, 0.62, 1.12)
    bolt.position.copy(cubes[1].position).lerp(cubes[0].position, pass)
    bolt.position.y += 0.61 * (1 - ease(t, 0.21, 0.62)) - 0.12 * sin(pass * PI)
    bolt.position.z += 0.13
    bolt.scale.setScalar(p * (1 - ease(t, 1.13, 1.25)))
    const split = ease(t, 1.12, 1.86)
    cubes[0].visible = t < 1.12 || t > 2.14
    shards.forEach((s, i) => {
      s.visible = !cubes[0].visible
      s.position
        .copy(cubes[0].position)
        .add(
          new V(
            cos(i * 2.4) * 0.24 * split,
            sin(i * 2.4) * 0.26 * split - 0.51 * split * split,
            0.08,
          ),
        )
      s.rotation.set(i, split * 6, i + split * 5)
      s.scale.setScalar(1 - 0.8 * split)
    })
  }
}
function door(scene: T.Scene, a: Actor) {
  const frames = [-1, 1].map((side) => {
    const root = group(scene, 'door-frame')
    root.position.set(0.196 * side, -0.17, 0.35)
    for (const i of [-1, 1])
      part(root, new T.BoxGeometry(0.026, 0.72, 0.035), 0x6a4432).position.x = 0.17 * i
    part(root, new T.BoxGeometry(0.366, 0.036, 0.035), 0x6a4432).position.y = 0.36
    const threshold = part(root, new T.PlaneGeometry(0.318, 0.7), 0x6bfadb)
    threshold.material.transparent = true
    threshold.material.depthWrite = false
    const arrow = part(root, new T.ConeGeometry(0.035, 0.07, 3), 0xffed94)
    arrow.rotation.z = -PI / 2
    arrow.position.set(0, 0.36, 0.04)
    return { root, threshold }
  })
  const plane = new T.Plane(new V(-1, 0, 0), 0)
  a.figure.traverse((obj) => {
    if (obj instanceof T.Mesh) for (const m of [obj.material].flat()) m.clippingPlanes = [plane]
  })
  return (t: number, p: number) => {
    const emerge = t >= 1.15
    const u = emerge ? ease(t, 1.15, 1.75) : ease(t, 0.55, 1.15)
    const x = emerge ? -0.235 + 0.425 * u : -0.19 + 0.425 * u
    plane.normal.x = emerge ? 1 : -1
    plane.constant = 1 - p
    a.figure.position.x = x * p
    a.pose((emerge ? -0.75 : 0.75) * p, 0.34 * p, 0.36)
    frames.forEach(({ root, threshold }, i) => {
      root.scale.setScalar(p)
      threshold.material.opacity = (i === Number(emerge) ? 0.12 + 0.5 * sin(u * PI) : 0.07) * p
    })
  }
}
function vehicle(scene: T.Scene, a: Actor) {
  const car = group(scene, 'kurton-car')
  part(car, new T.BoxGeometry(0.59, 0.137, 0.263), 0xcb4031)
  part(car, new T.BoxGeometry(0.365, 0.136, 0.228), 0xf65e3b).position.set(-0.04, 0.115, 0)
  for (const i of [-1, 1]) {
    part(car, new T.BoxGeometry(0.151, 0.097, 0.238), 0x244961).position.set(
      -0.042 + i * 0.085,
      0.119,
      0,
    )
    part(car, new T.BoxGeometry(0.022, 0.048, 0.075), 0xfff6b7).position.set(0.296, 0.01, i * 0.086)
  }
  const wheels = [-1, 1].flatMap((x) =>
    [-1, 1].map((z) => {
      const wheel = part(car, new T.CylinderGeometry(0.076, 0.076, 0.056, 24).rotateX(PI / 2), ink)
      wheel.position.set(0.188 * x, -0.058, 0.132 * z)
      part(wheel, new T.CylinderGeometry(0.041, 0.041, 0.06, 16).rotateX(PI / 2), 0xabbccc)
      part(wheel, new T.BoxGeometry(0.066, 0.013, 0.064), 0x4d6379)
      return wheel
    }),
  )
  const tracks = Array.from({ length: 6 }, () =>
    part(scene, new T.BoxGeometry(0.195, 0.009, 0.009), 0xfff9df),
  )
  const flash = part(scene, new T.TorusGeometry(0.24, 0.027, 6, 36), 0xfff3a5)
  return (t: number, p: number) => {
    const drive = ease(t, 1.14, 2.12)
    a.pose(0.7 * p, p, 0.36)
    a.head.rotation.x += 0.43 * p
    a.figure.visible = p < 0.59
    car.visible = !a.figure.visible
    car.position.set(-0.07 + drive * 0.29, -0.24 + 0.023 * sin(17 * t), 0.21)
    car.rotation.y = -0.7 + 0.66 * drive
    car.scale.setScalar(p * (1 - 0.38 * drive))
    wheels.forEach((w) => (w.rotation.z = -9 * t - 12 * drive))
    tracks.forEach((line, i) => {
      line.position.set(0.56 - ((i * 0.31 + t * 1.52) % 1.12), -0.39 + i * 0.06, 0)
      line.scale.x = ease(t, 0.97, 1.3) * p
    })
    flash.position.set(0, -0.17, 0.49)
    flash.scale.setScalar(2 * ease(p, 0.39, 0.84))
    flash.visible = t < 0.71
  }
}
function isolation(scene: T.Scene, a: Actor) {
  const baseY = a.figure.position.y
  const dragon = group(scene, 'room-1013')
  const head = buildDragonApparition(
    { ...a.seen, kind: 'dragon', variant: 'aggressive', size: 0.152, colour: 0x8fb8c9 },
    kit(dragon),
  )!
  const jaw = dragon.getObjectByName('jaw')!
  const barrier = part(scene, new T.SphereGeometry(0.395, 32, 20), 0x72dbff)
  barrier.position.set(0, -0.176, 0.04)
  barrier.material.transparent = true
  barrier.material.depthWrite = false
  const rings = [0, 1, 2].map(() => part(scene, new T.TorusGeometry(0.396, 0.006, 6, 64), 0xd7ffff))
  return (t: number, p: number) => {
    a.pose(-0.41 * p, 0.42 * p, 0.23)
    a.figure.position.set(-0.084 * p, baseY - 0.088, 0)
    dragon.position.set(0.214, -0.49 + 0.081 * p, 0.16)
    dragon.rotation.y = -0.37 * p
    dragon.scale.setScalar(p)
    const roar = sin(PI * ease(t, 0.66, 1.31))
    head.rotation.x = -0.36 * roar
    jaw.rotation.x = 0.65 * roar
    const lock = ease(t, 0.75, 1.49) * p
    barrier.scale.setScalar(lock)
    barrier.material.opacity = 0.16 + 0.18 * sin(PI * lock)
    rings.forEach((r, i) => {
      r.position.copy(barrier.position)
      r.rotation.set(i * 0.65 * (1 - lock), i * 0.75 * (1 - lock), t * 0.85)
      r.scale.setScalar(ease(t, 0.59 + 0.14 * i, 1.16 + 0.14 * i) * p)
    })
  }
}
export const passengers = {
  'lynch-fullbokko': interrogation,
  furykov: consoleScan,
  'prince-tubeppa': synthesis,
  yokotani: guards,
  terebellum: transfer,
  voconte: door,
  kurton: vehicle,
  'prince-marayam': isolation,
}
