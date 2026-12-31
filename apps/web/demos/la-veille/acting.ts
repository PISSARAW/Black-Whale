import * as T from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, type Actor } from '../succession-opening/onirique/sets'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { box } from '../succession-opening/stage'

export function reach(
  performer: Actor,
  side: 0 | 1,
  options: {
    point: T.Vector3
    direction: T.Vector3
    weight?: number
    pose?: HumanHandPose
    digit?: number
  },
) {
  const { point, direction, weight = 1, pose = 'book', digit = 1 } = options
  const palm = performer.joints.hands[side]
  const fingers = humanHandRig(palm)
  fingers?.pose(pose, 0.85)
  const anchored = fingers?.fingers[digit].distal
  const tip = new T.Vector3(0, -0.014, 0.002)
  const localTip = anchored
    ? palm.worldToLocal(anchored.localToWorld(tip))
    : new T.Vector3(0, -0.1, 0)
  const world = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, -1, 0),
    direction.clone().normalize(),
  )
  const target = point.clone().sub(localTip.applyQuaternion(world))
  const pole = target.clone().add(new T.Vector3(side ? 0.27 : -0.27, -0.34, direction.z * -0.14))
  reachHumanLimb(
    { root: performer.rig.arms[side], hinge: performer.joints.elbows[side], end: palm },
    target,
    { pole, weight },
  )
  const local = palm.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(world)
  palm.quaternion.slerp(local, weight)
}

export function lamp(
  scene: T.Scene,
  at: Point,
  style: { hue: number; power: number; scale?: number },
) {
  const [x, y, z] = at
  const s = style.scale ?? 1
  const shade = new T.Mesh(
    new T.CylinderGeometry(0.113 * s, 0.205 * s, 0.22 * s, 28, 1, true),
    new T.MeshStandardMaterial({
      color: style.hue,
      emissive: style.hue,
      emissiveIntensity: 0.64,
      side: T.DoubleSide,
    }),
  )
  shade.position.set(x, y, z)
  scene.add(shade, box([0.048, 0.29 * s, 0.048], [x, y - 0.22 * s, z], 0x705038))
  const glow = new T.PointLight(style.hue, style.power, 7, 1.53)
  glow.position.set(x - 0.02, y - 0.13 * s, z + 0.035)
  scene.add(glow)
  return glow
}

export function stroll(actor: Actor, time: number, route: { a: Point; b: Point; leave: number }) {
  const a = new T.Vector3(...route.a)
  const finish = new T.Vector3(...route.b)
  const v = finish.clone().sub(a)
  actor.root.position.copy(a).lerp(finish, Math.min(1, Math.max(0, time / route.leave)))
  actor.root.rotation.y = Math.atan2(v.x, v.z)
  actor.play(time * 0.92, time < route.leave ? 'walk' : 'idle')
}

export function pacedLook(t: number, start: number, end: number) {
  return ease(t, start, end) * (1 - 0.25 * ease(t, end + 0.45, end + 1.55))
}
