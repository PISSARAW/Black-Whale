import { book } from './skillHunter'
import * as T from 'three'
import { catsName } from '@black-whale/scene-kit/tour/apparitionMangaObjectView'
import { buildPainPackerModel } from '@black-whale/scene-kit/tour/painPackerModel'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { part, reach } from './encounters'
import type { Actor } from './performances'

const ease = T.MathUtils.smoothstep
const tau = 2 * Math.PI
const ink = 0x171429
const V = T.Vector3
function group(parent: T.Object3D, name: string) {
  const node = new T.Group()
  node.name = name
  parent.add(node)
  return node
}

function cyclotron(scene: T.Scene, a: Actor) {
  const aura = group(scene, 'ripper-cyclotron')
  humanHandRig(a.hand)?.pose('fist')
  const rings = Array.from({ length: 5 }, (_, i) =>
    part(
      aura,
      new T.TorusGeometry(0.09 + i * 0.023, 0.007, 6, 48, 4.7),
      i % 2 ? 0xfffbd7 : 0xf98116,
    ),
  )
  const point = new V()
  return (t: number, p: number) => {
    const turn = -tau * 3 * ease(t, 0.04, 1.29)
    const hit = ease(t, 1.24, 1.44) * (1 - ease(t, 1.73, 2.29))
    a.pose(0.12 - 0.17 * hit, 0.4, 0.26)
    a.figure.position.x = 0.092
    a.rig.arms[0].rotation.set(-0.42 - 1.19 * hit, 0.06, -0.66 + turn, 'ZXY')
    a.rig.joints!.elbows[0].rotation.x = -1.52 + 1.39 * hit
    a.hand.getWorldPosition(point)
    aura.position.copy(point)
    aura.position.z += 0.06
    aura.scale.setScalar(0.14 + p * 0.61 + hit * 0.44)
    a.hand.scale.setScalar(1 + hit * 1.35)
    rings.forEach((r, i) => {
      r.rotation.set(0.58 * Math.sin(t * 7 + i), 0.35 * Math.cos(t * 9 + i), turn + i * 1.7 - t * 7)
    })
  }
}

function cat(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'cats-name')
  const glow = (color: number) => new T.MeshBasicMaterial({ color })
  catsName({ ...a.seen, size: 1 }, { THREE: T, root: beast, glow, skin: glow(ink) })
  const eyes = [-1, 1].map((side) => {
    const eye = beast.getObjectByName('eye-' + side) as T.Mesh<
      T.BufferGeometry,
      T.MeshBasicMaterial
    >
    eye.material.color.setHex(0xffe66e)
    const pupil = part(beast, new T.SphereGeometry(0.055), ink)
    pupil.position.set(side * 0.28, 2.4, 0.448)
    pupil.scale.x = 0.35
    return eye
  })
  return (t: number, p: number) => {
    a.pose(-0.29 + p * 0.33, 0.3 * p, 0.17)
    a.figure.position.y = -a.head.position.y - 0.19 * p
    a.figure.position.x = -0.156 * p
    beast.scale.setScalar(0.26 + 0.175 * p)
    beast.position.set(0.11, -1.34 + 0.32 * p, -0.42)
    beast.rotation.y = 0.18 * Math.sin(t * 4)
    eyes.forEach((e) => (e.scale.y = 0.02 + 0.09 * p))
  }
}

function sprout(scene: T.Scene, a: Actor) {
  const plant = group(scene, 'erigeron')
  plant.position.set(0, -0.418, 0.32)
  const seed = part(plant, new T.SphereGeometry(0.039), 0x915020)
  seed.scale.y = 0.68
  const stem = part(plant, new T.CylinderGeometry(0.007, 0.012, 1), 0x235935)
  const leaves = Array.from({ length: 6 }, (_, i) => {
    const leaf = group(plant, 'leaf-' + i)
    const blade = part(leaf, new T.SphereGeometry(1, 14, 10), i % 2 ? 0x248849 : 0x5cbd39)
    blade.scale.set(0.05, 0.106, 0.019)
    blade.position.y = 0.089
    part(leaf, new T.CylinderGeometry(0.002, 0.003, 0.15), 0xcaff8c).position.set(0, 0.08, 0.019)
    return leaf
  })
  return (t: number, p: number) => {
    a.pose(0.22, 0.6, 1)
    a.figure.position.x = -0.14 * p
    a.head.rotation.x = 0.28 - 0.27 * p
    const growth = ease(t, 0.23, 1.59) * (1 - ease(t, 1.95, 2.4))
    plant.position.x = 0.092 * p
    for (const i of [0, 1])
      reach(a, i, plant.localToWorld(new V((i ? 1 : -1) * (0.047 + 0.052 * growth), -0.015, 0)))
    stem.scale.y = 0.55 * growth
    stem.position.y = stem.scale.y / 2
    leaves.forEach((leaf, i) => {
      leaf.position.y = 0.074 + i * 0.084
      leaf.scale.setScalar(ease(growth, 0.12 + i * 0.135, 0.31 + i * 0.135))
      leaf.rotation.z = (i % 2 ? 1 : -1) * (1.23 - 0.08 * i + 0.12 * Math.sin(t * 6 + i))
    })
  }
}

function sun(scene: T.Scene, a: Actor) {
  const orb = group(scene, 'rising-sun')
  // Keep the underlying skeleton for motion. Only the complete protective suit
  // is drawn in this shot, including on the frames before and after ignition.
  a.figure.traverse((node) => {
    if (node instanceof T.Mesh) node.visible = false
  })
  const armour = group(a.figure, 'pain-packer')
  const glow = (color: number) => new T.MeshBasicMaterial({ color })
  buildPainPackerModel({ ...a.seen, size: 1 }, { THREE: T, root: armour, glow, skin: glow(ink) })
  armour.position.copy(a.head.position)
  const hood = armour.getObjectByName('pain-packer-hood')!
  const sleeves = ['left', 'right'].map((side) => ({
    arm: armour.getObjectByName('pain-packer-arm-' + side)!,
    elbow: armour.getObjectByName('pain-packer-elbow-' + side)!,
  }))
  const corona = Array.from({ length: 36 }, (_, i) => {
    const flame = part(orb, new T.OctahedronGeometry(1), i % 3 ? 0xff5312 : 0xffda28)
    const angle = (tau * i) / 36
    flame.rotation.z = angle
    flame.position.set(-0.275 * Math.sin(angle), 0.275 * Math.cos(angle), 0)
    return flame
  })
  for (const [i, c] of [0xcd2720, 0xff7900, 0xffe447, 0xfffed3].entries()) {
    part(orb, new T.CircleGeometry(0.301 - i * 0.033, 64), c).position.z = 0.01 + i * 0.003
  }
  return (t: number, p: number) => {
    a.pose(-0.31, 0.84 * p, -0.15)
    a.figure.position.set(-0.137 * p, -a.head.position.y - 0.074 - 0.208 * p, 0)
    a.head.rotation.x = -0.18 * p
    hood.quaternion.copy(a.head.quaternion)
    sleeves.forEach(({ arm, elbow }, i) => {
      arm.quaternion.copy(a.rig.arms[i].quaternion)
      elbow.quaternion.copy(a.rig.joints!.elbows[i].quaternion)
    })
    orb.visible = armour.visible && hood.visible && p > 0
    orb.position.set(0.128, 0.031, -0.23)
    orb.rotation.z = t * 0.65
    orb.scale.setScalar(p * (0.88 + 0.044 * Math.sin(t * 13)))
    corona.forEach((r, i) => r.scale.set(0.044, 0.094 + 0.075 * Math.sin(i * 3 + t * 11), 0.014))
  }
}

export function future(scene: T.Scene, a: Actor, echo: Actor) {
  const dial = group(scene, 'parallel-future')
  dial.position.set(0, -0.075, -0.29)
  for (let i = 0; i < 60; i++) {
    const tick = part(
      dial,
      new T.BoxGeometry(0.006, i % 5 ? 0.024 : 0.065, 0.01),
      i % 5 ? 0xffffff : ink,
    )
    const angle = (tau * i) / 60
    tick.rotation.z = angle
    tick.position.set(-0.34 * Math.sin(angle), 0.34 * Math.cos(angle), 0)
  }
  echo.figure.traverse((n) => {
    if (!(n instanceof T.Mesh)) return
    n.material = n.material.clone()
    n.material.color?.setHex(0x2352ab)
    n.material.transparent = true
    n.material.opacity = 0.31
    n.material.depthWrite = false
  })
  return (t: number, p: number) => {
    const progress = ease(t, 0.1, 1.24) * (1 - ease(t, 1.35, 2.04))
    dial.rotation.z = -tau * progress
    dial.scale.setScalar(0.76 + 0.33 * p)
    for (const [i, body] of [a, echo].entries()) {
      body.pose(-0.55 + progress * (0.9 + i * 0.42), 0.2 + 0.67 * progress, 0.34)
      body.figure.position.x = (i ? 0.196 : -0.135) * progress
      body.eyes.forEach((eye) => (eye.scale.y = 1 - 0.93 * p))
    }
    echo.figure.visible = progress > 0.025
    echo.figure.position.z = -0.16
  }
}

function stitches(scene: T.Scene, a: Actor) {
  const seam = group(scene, 'nen-stitches')
  const threads = Array.from({ length: 14 }, (_, i) => {
    const line = part(seam, new T.CylinderGeometry(0.004, 0.004, 1, 6), i % 2 ? 0xfff2fb : 0xff43c6)
    return line
  })
  const up = new V(0, 1, 0)
  const left = new V(),
    right = new V(),
    delta = new V()
  return (t: number, p: number) => {
    a.pose(-0.23 + 0.46 * p, 0.5, 0.5)
    const pull = ease(t, 0.24, 1.47) * (1 - ease(t, 1.91, 2.4))
    const spread = 0.052 + 0.298 * pull
    left.set(-spread, -0.24 + 0.076 * Math.sin(t * 10), 0.265)
    right.set(spread, -0.26 - 0.076 * Math.sin(t * 10), 0.265)
    reach(a, 0, left.clone())
    reach(a, 1, right.clone())
    a.hand.getWorldPosition(left)
    a.rig.joints!.hands[1].getWorldPosition(right)
    threads.forEach((thread, i) => {
      const s = i / 14
      const e = (i + 1) / 14
      const start = left.clone().lerp(right, s)
      const end = left.clone().lerp(right, e)
      const height = 0.05 * Math.sin(pull * Math.PI) + 0.012
      start.y += i % 2 ? height : -height
      end.y += i % 2 ? -height : height
      delta.subVectors(end, start)
      thread.position.lerpVectors(start, end, 0.5)
      thread.quaternion.setFromUnitVectors(up, delta.normalize())
      thread.scale.y = start.distanceTo(end)
    })
  }
}

function punch(scene: T.Scene, a: Actor) {
  const portal = group(scene, 'remote-punch')
  portal.position.set(0.166, -0.255, 0.5)
  part(portal, new T.CircleGeometry(0.162, 48), ink)
  const rim = part(portal, new T.TorusGeometry(0.16, 0.015, 8, 48), 0x76fff8)
  const fist = group(portal, 'fist')
  const skin = a.profile.skin
  const shade = 0x9e5948
  part(fist, new T.CylinderGeometry(0.089, 0.078, 0.35, 18), 0x232e51).rotation.x = Math.PI / 2
  const palm = part(fist, new T.SphereGeometry(0.111), shade)
  palm.position.z = 0.155
  palm.scale.z = 0.66
  for (let i = 0; i < 4; i++) {
    const finger = part(fist, new T.CapsuleGeometry(0.026, 0.063, 5, 12), skin)
    const crease = part(fist, new T.CapsuleGeometry(0.031, 0.067, 5, 12), shade)
    crease.position.set((i - 1.5) * 0.056, 0.012, 0.248)
    finger.position.set((i - 1.5) * 0.056, 0.012, 0.257)
  }
  const thumb = part(fist, new T.CapsuleGeometry(0.037, 0.066, 5, 12), skin)
  const outline = part(fist, new T.CapsuleGeometry(0.042, 0.07, 5, 12), shade)
  outline.position.set(-0.053, -0.057, 0.282)
  outline.rotation.z = 1.18
  thumb.rotation.z = 1.18
  thumb.position.set(-0.053, -0.057, 0.289)
  const rays = Array.from({ length: 16 }, (_, i) => {
    const ray = part(portal, new T.OctahedronGeometry(1), 0xf6ffff)
    ray.rotation.z = (i * tau) / 16
    ray.position.set(-0.269 * Math.sin(ray.rotation.z), 0.269 * Math.cos(ray.rotation.z), 0.2)
    return ray
  })
  return (t: number, p: number) => {
    const hit = ease(t, 0.58, 0.82) * (1 - ease(t, 1.23, 1.69))
    a.pose(0.24 - 0.55 * p, 0.96 - 0.89 * ease(t, 0.24, 0.55), 0.46)
    a.figure.position.x = -0.121 * p
    portal.scale.setScalar(ease(t, 0.35, 0.58) * (1 - ease(t, 1.65, 2.1)))
    rim.rotation.y = 0.23 * Math.cos(t * 12)
    fist.position.z = -0.29 + 0.48 * hit
    fist.scale.setScalar(0.47 + 1.02 * hit)
    fist.rotation.z = -0.69 + 0.87 * hit
    rays.forEach((ray, i) =>
      ray.scale.set(0.009, 0.058 + 0.035 * (i % 3), 0.007).multiplyScalar(hit),
    )
  }
}

export const techniques = {
  'chrollo-lucilfer': book,
  'phinks-magcub': cyclotron,
  'prince-camilla': cat,
  bill: sprout,
  'rising-sun': sun,
  'machi-komacine': stitches,
  'leorio-paradinight': punch,
}
