import * as T from 'three'
import { buildBenjaminFigure } from '@black-whale/scene-kit/tour/nenBenjaminFigure'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { buildMechanicalApparition } from '@black-whale/scene-kit/tour/apparitionMechanicalView'
import { buildCrawlingApparition } from '@black-whale/scene-kit/tour/apparitionCrawlingView'
import { buildWormPortal } from '@black-whale/scene-kit/tour/apparitionPortalView'
import { buildDragonApparition } from '@black-whale/scene-kit/tour/apparitionDragonView'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { guardianCoin } from './succession'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3

function unma(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'benjamin-guardian')
  buildBenjaminFigure({ ...a.seen, kind: 'benjamin-guardian', size: 0.149 }, kit(beast))
  const wings = [-1, 1].map((side) => beast.getObjectByName('cape-wing-' + side)!)
  const y = a.figure.position.y
  return (t: number, p: number) => {
    a.pose(0.43 * p, 0.14 * p, 0.15)
    a.figure.position.set(-0.124 * p, y - 0.062, 0)
    a.head.rotation.y += 0.36 * p
    reach(a, 0, new V(-0.099, -0.51 + 0.225 * p, 0.205))
    beast.position.set(0.182, -0.645 + 0.243 * p, 0.25)
    beast.scale.setScalar(p)
    beast.rotation.y = -0.48 + 0.31 * sin(t * 4)
    wings.forEach((wing, i) => (wing.rotation.y = (i ? 1 : -1) * (0.46 + 0.42 * sin(t * 8))))
  }
}
function duazul(scene: T.Scene, a: Actor) {
  const medusa = group(scene, 'medusa')
  const skirt = buildGuardianApparition(
    { ...a.seen, kind: 'medusa', size: 0.086, colour: 0xb74d84 },
    kit(medusa),
  )!
  const crown = medusa.getObjectByName('camilla-eye-canopy')!
  return (t: number, p: number) => {
    a.pose(-0.35 * p, 0.31 * p, 0.17)
    a.figure.position.x = 0.109 * p
    a.head.rotation.x += 0.16 * p
    reach(a, 0, new V(-0.121, -0.5 + 0.165 * p, 0.238))
    medusa.position.set(-0.164, -0.386 + 0.323 * p + 0.049 * sin(6 * t) * p, 0.302)
    medusa.rotation.x = -0.81
    medusa.scale.setScalar(p)
    crown.rotation.y = t * 1.6
    skirt.rotation.y = -t * 2.7
    skirt.children.forEach((tip, i) => (tip.position.y = -0.148 + 0.024 * sin(i + 8 * t)))
  }
}
function tang(scene: T.Scene, a: Actor) {
  const wheel = group(scene, 'royal-wheel')
  buildMechanicalApparition({ ...a.seen, kind: 'wheel', size: 0.106, colour: 0xb87918 }, kit(wheel))
  const coin = guardianCoin(scene)
  return (t: number, p: number) => {
    a.pose(0.28 * p, 0.26 * p, 0.22)
    a.figure.position.x = -0.106 * p
    reach(a, 1, new V(0.175, -0.478, 0.195))
    wheel.position.set(0.178, -0.063, 0.23)
    wheel.scale.setScalar(p)
    wheel.rotation.z = PI * 1.25 * ease(t, 0.18, 1.08)
    const fall = ease(t, 0.87, 1.41)
    a.rig.joints!.hands[1].getWorldPosition(coin.position)
    coin.position.y += 0.087 + 0.059 * sin(PI * ease(t, 1.41, 1.71))
    coin.position.lerp(wheel.position, 1 - fall * fall)
    coin.position.z += 0.062
    coin.rotation.x = 2 * PI * fall
    coin.scale.setScalar(0.717 * ease(t, 0.77, 1.06) * p)
  }
}
function katrono(scene: T.Scene, a: Actor) {
  const heart = group(scene, 'tyson-heart')
  const wings = buildMechanicalApparition(
    { ...a.seen, kind: 'tyson-guardian', size: 0.104, colour: 0xc12f65 },
    kit(heart),
  )!
  const wogs = [-1, 1].map(() => {
    const w = group(scene, 'eye-wog')
    buildGuardianApparition({ ...a.seen, kind: 'wog', size: 0.109 }, kit(w))
    return w
  })
  return (t: number, p: number) => {
    a.pose(0.21 * p, 0.25 * p, 0.23)
    a.head.rotation.z += 0.14 * sin(4 * t) * p
    for (const i of [0, 1]) reach(a, i, new V((i ? 1 : -1) * 0.142, -0.51 + 0.105 * p, 0.22))
    heart.position.set(0, -0.478 + 0.19 * p + 0.019 * sin(8 * t), 0.321)
    heart.scale.setScalar(p * (1 + 0.072 * sin(12 * t)))
    wings.rotation.x = 0.65 * sin(17 * t)
    wogs.forEach((w, i) => {
      const u = ease(t, 0.71 + 0.23 * i, 1.43 + 0.23 * i) * p
      w.position
        .copy(heart.position)
        .add(new V((i ? 1 : -1) * u * 0.274, u * 0.215 + 0.04 * sin(t * 6 + i), 0.1))
      w.scale.setScalar(u)
      w.rotation.z = 0.31 * sin(9 * t + i)
    })
  }
}
function swinko(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'smoke-guardian')
  const lips = buildCrawlingApparition(
    { ...a.seen, kind: 'mouths', size: 0.129, colour: 0x9d79c7 },
    kit(beast),
  )!
  const haze = Array.from({ length: 20 }, (_, i) => {
    const puff = part(scene, new T.SphereGeometry(0.068, 12, 8), i % 2 ? 0xede8ff : 0x9165c5)
    puff.material.transparent = true
    puff.material.depthWrite = false
    return puff
  })
  return (t: number, p: number) => {
    a.pose(-0.47 * p, 0.3 * p, 0.21)
    a.figure.position.x = 0.123 * p
    const sweep = ease(t, 1.05, 1.63) * p
    reach(a, 0, new V(0.077 - 0.31 * sweep, -0.5 + 0.35 * p, 0.286))
    beast.position.set(-0.216, -0.19 + 0.048 * sin(t * 5), 0.22)
    beast.scale.setScalar(p)
    beast.rotation.y = 0.56 * sin(t * 4)
    lips.scale.y = 1 + 0.09 * sin(t * 13)
    haze.forEach((h, i) => {
      const u = ease(t, 0.29 + i * 0.059, 1.41 + i * 0.059)
      h.position.set(
        -0.211 + 0.613 * u - 0.22 * sweep,
        -0.178 + 0.095 * cos(i * 2.2) + 0.32 * sweep * u,
        0.4 + 0.06 * sin(i),
      )
      h.scale.setScalar(0.27 + u * 1.24)
      h.material.opacity = 0.55 * sin(PI * u) * p
    })
  }
}
function seiko(scene: T.Scene, a: Actor) {
  const door = group(scene, 'twins-door')
  buildWormPortal({ ...a.seen, kind: 'portal', stage: 2, size: 0.443 }, kit(door))
  door.position.set(0.194, -0.184, 0.149)
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const lights = [-1, 1].map(() => part(scene, new T.SphereGeometry(0.038, 18, 12), 0xffcbdd))
  return (t: number, p: number) => {
    const open = ease(t, 0.28, 0.96) * (1 - ease(t, 1.66, 2.24))
    a.figure.position.x = -0.141
    a.pose(0.7 * p, 0.19 * p, 0.26)
    a.head.rotation.x += 0.26 * ease(t, 1.46, 2.03) * p
    leaf.rotation.y = open * 1.52
    reach(a, 1, new V(-0.022 + 0.123 * open, -0.416 + 0.164 * open, 0.27))
    lights.forEach((s, i) => {
      const u = ease(t, 0.78, 1.74)
      s.position.set(0.194 + (i ? 1 : -1) * (0.037 + 0.04 * u), -0.231 + 0.183 * u, 0.222)
      s.scale.setScalar(open * (i ? 1 : 1 - ease(t, 1.09, 1.43)))
    })
  }
}
function sevanti(scene: T.Scene, a: Actor) {
  const dragon = group(scene, 'royal-dragon')
  const jaws = buildDragonApparition(
    { ...a.seen, kind: 'dragon', variant: 'enlarged', size: 0.134, colour: 0x6199bb },
    kit(dragon),
  )!
  const tail = dragon.getObjectByName('marayam-tail')!
  const bars = Array.from({ length: 11 }, (_, i) => {
    const arc = part(scene, new T.TorusGeometry(0.441, 0.003, 6, 56, PI), 0xe0fbff)
    arc.rotation.y = (i - 5) * 0.23
    return arc
  })
  return (t: number, p: number) => {
    a.pose(0.39 * p, 0.16 * p, 0.24)
    a.figure.position.x = -0.117 * p
    reach(a, 1, new V(0.052, -0.467 + 0.133 * p, 0.19))
    dragon.position.set(0.173, -0.546 + 0.135 * p, 0.243)
    dragon.scale.setScalar(p)
    dragon.rotation.y = -0.23 + 0.16 * sin(t * 4)
    jaws.rotation.x = 0.21 * sin(7 * t)
    tail.rotation.y = 0.47 * sin(t * 5)
    bars.forEach((b, i) => {
      b.position.set(0, -0.29, -0.232)
      b.rotation.x = 0.78 * PI * ease(t, 0.67 + i * 0.046, 1.35 + i * 0.046)
      b.scale.setScalar(p)
    })
  }
}
function calls(scene: T.Scene, a: Actor) {
  const phone = group(scene, 'royal-line')
  buildMangaPropApparition({ ...a.seen, kind: 'phone', stage: 0, size: 0.151 }, kit(phone))
  // The royal telephone uses the plain handset without the beetle ornaments.
  for (const side of [-1, 1]) phone.getObjectByName('beetle-wing-' + side)!.visible = false
  const receiver = new V(0, 0.086, 0)
  const ear = new T.Object3D()
  ear.name = 'shimanu-ear'
  ear.position.set(-0.178, -0.031, 0.076)
  a.head.add(ear)
  const indicators = [0xf15755, 0xffcb52, 0x68cd91].map((color, i) => {
    const led = part(phone, new T.SphereGeometry(0.0085, 10, 8), color)
    led.position.set((i - 1) * 0.021, 0.045, 0.024)
    return led
  })
  const tones = [0, 1, 2].map(() =>
    part(scene, new T.TorusGeometry(0.089, 0.006, 6, 24, 1.97), 0xfff8d5),
  )
  return (t: number, p: number) => {
    const pick = ease(t, 0.97, 1.45) * p
    a.pose(-0.26 * p, 0.32 * p, 0.15)
    a.head.rotation.z += 0.16 * pick
    phone.rotation.set(0, -0.8 * pick, 0.18 + 0.12 * pick + 0.077 * sin(48 * t) * (1 - pick))
    const contact = ear
      .getWorldPosition(new V())
      .sub(receiver.clone().applyQuaternion(phone.quaternion))
    phone.position.set(-0.101, -0.46 + 0.132 * p, 0.287).lerp(contact, pick)
    reach(a, 0, phone.localToWorld(new V(0, -0.054, 0)))
    tones.forEach((s, i) => {
      const u = ease(t, 0.16 + i * 0.272, 0.539 + i * 0.272)
      s.position.copy(phone.position).add(new V(0.021, 0.028, 0))
      s.rotation.z = -0.905
      s.scale.setScalar(1 + u)
      s.visible = u > 0 && u < 1
      indicators[i].visible = i === 1 || (u > 0 && u < 1)
    })
  }
}
export const households = {
  'unma-hui-guo-rou': unma,
  'duazul-hui-guo-rou': duazul,
  'tang-zhao-li-hui-guo-rou': tang,
  'katrono-hui-guo-rou': katrono,
  'swinko-swinko-hui-guo-rou': swinko,
  'seiko-hui-guo-rou': seiko,
  'sevanti-hui-guo-rou': sevanti,
  shimanu: calls,
}
