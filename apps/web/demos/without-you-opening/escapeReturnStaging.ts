import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, type Performer } from './cast'
import { frame, v } from './escapeCamera'
import type { ReunionTunnel } from './reunionTunnel'
import { touch } from './wormMotion'

export function passageColours({ tube }: ReunionTunnel) {
  const surfaces: { material: THREE.MeshBasicMaterial; base: THREE.Color }[] = []
  const known = new Set<THREE.Material>()
  tube.traverse((part) => {
    if (!(part instanceof THREE.Mesh && part.material instanceof THREE.MeshBasicMaterial)) return
    if (known.has(part.material)) return
    known.add(part.material)
    surfaces.push({ material: part.material, base: part.material.color.clone() })
  })
  const frost = new THREE.Color(0x7b9aba)
  const relief = new THREE.Color(0xf4deb9)
  const tint = new THREE.Color()
  return (t: number) => {
    const warmth = ease(13.62, 16.8, t)
    tint.copy(frost).lerp(relief, warmth)
    for (const { material, base } of surfaces) material.color.copy(base).multiply(tint)
  }
}

export function quietThreshold(
  time: number,
  camera: THREE.PerspectiveCamera,
  { twins, light }: ReunionTunnel,
) {
  const warmth = ease(13.53, 15.37, time)
  light.color.set(0xf8bc82)
  light.intensity += 0.48 * warmth
  if (time < 14.65) {
    frame(camera, { at: [-0.6, 0.99, 2.67], look: [0.12, 0.66, 0.49], fov: 48 })
    return
  }
  const kacho = twins.kacho.head.getWorldPosition(v())
  const fugetsu = twins.fugetsu.head.getWorldPosition(v())
  const comesCloser = ease(15.06, 17.69, time)
  frame(camera, {
    at: [0.51 + 0.09 * comesCloser, 0.79, 1.83 - 0.27 * comesCloser],
    look: kacho.lerp(fugetsu, 0.3 + 0.2 * comesCloser).add(v(0.01, -0.1, 0)),
    fov: 48 + 8 * comesCloser,
  })
}

export function heldHands(
  time: number,
  camera: THREE.PerspectiveCamera,
  { twins, scene }: ReunionTunnel,
) {
  const { kacho, fugetsu } = twins
  const left = fugetsu.rig.arms[1]!.getWorldPosition(v())
  const right = kacho.rig.arms[1]!.getWorldPosition(v())
  const point = left.lerp(right, 0.49).add(v(0.035, -0.24, 0.13))
  const release = ease(6.98, 7.47, time)
  const reassures = ease(6.39, 6.69, time)
  claspHands(
    { who: fugetsu, hand: 1 },
    { who: kacho, hand: 1 },
    {
      center: point,
      squeeze: 0.68 + 0.29 * reassures - 0.82 * release,
      separation: 0.12 * release,
    },
  )
  const creep = ease(6.38, 7.46, time)
  frame(camera, {
    at: point.clone().add(v(-0.34 + 0.04 * creep, 0.37, 0.66 - 0.08 * creep)),
    look: point.clone().add(v(0.006, -0.024, 0)),
    fov: 39,
  })
  return scene
}

type Hand = { who: Performer; hand: number }

export function claspHands(
  first: Hand,
  second: Hand,
  {
    center,
    squeeze,
    separation = 0,
    reaches = 1,
  }: { center: THREE.Vector3; squeeze: number; separation?: number; reaches?: number },
) {
  const a = first.who.rig.arms[first.hand]!.getWorldPosition(v())
  const b = second.who.rig.arms[second.hand]!.getWorldPosition(v())
  const axis = b.clone().sub(a).setY(0).normalize()
  const across = axis.clone().cross(v(0, 1, 0))
  for (const [i, { who, hand }] of [first, second].entries()) {
    const side = i ? -1 : 1
    const direction = axis.clone().multiplyScalar(side)
    touch(who, hand, {
      point: center
        .clone()
        .addScaledVector(direction, -0.037 - 0.027 * (1 - squeeze) - separation)
        .add(v(0, 0.008 * side, 0)),
      amount: 0.99 * reaches,
      fingers: direction.clone().add(v(0, -0.37, 0)),
      palm: across
        .clone()
        .multiplyScalar(side)
        .add(v(0, -0.31, 0)),
      pole: (i ? b : a)
        .clone()
        .addScaledVector(direction, -0.21)
        .add(v(0, -0.29, 0)),
      pose: 'relaxed',
    })
    const fingers = humanHandRig(humanJointSlots(who.rig).hands[hand]!)
    for (const [index, digit] of (fingers?.fingers ?? []).entries()) {
      digit.proximal.rotation.x -= (0.1 + index * 0.06) * squeeze * reaches
      digit.middle.rotation.x -= 0.19 * squeeze * reaches
    }
  }
}
