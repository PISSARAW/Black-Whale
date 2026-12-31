import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { plantFightFeet } from './openingFightFootwork'

const { lerp, smoothstep } = THREE.MathUtils
export const tableauStart = 55.39
export const tableauImpact = 55.72
const releaseEnd = 56.24

type Fighters = { franklin: CastModel; uvo: CastModel }

function turnSegment(
  segment: THREE.Object3D,
  next: THREE.Object3D,
  aimAt: { mark: THREE.Vector3; weight: number },
) {
  const parent = segment.parent!
  const from = parent
    .worldToLocal(next.getWorldPosition(new THREE.Vector3()))
    .sub(segment.position)
    .normalize()
  const to = parent.worldToLocal(aimAt.mark.clone()).sub(segment.position).normalize()
  const aim = new THREE.Quaternion().setFromUnitVectors(from, to)
  segment.quaternion.slerp(aim.multiply(segment.quaternion.clone()), aimAt.weight)
}

function frameArm(
  cast: CastModel,
  side: number,
  marks: { wrist: THREE.Vector3; elbow: THREE.Vector3; weight: number },
) {
  const { model, rig } = cast
  const root = rig.arms[side]
  const hinge = model.joints.elbows[side]
  const end = model.joints.hands[side]
  const shoulder = root.getWorldPosition(new THREE.Vector3())
  const joint = hinge.getWorldPosition(new THREE.Vector3())
  const upper = shoulder.distanceTo(joint)
  const lower = joint.distanceTo(end.getWorldPosition(new THREE.Vector3()))
  const direction = marks.wrist.clone().sub(shoulder)
  const length = Math.min(direction.length(), upper + lower - 0.006)
  direction.normalize()
  const along = (upper ** 2 + length ** 2 - lower ** 2) / (2 * length)
  const bend = marks.elbow.clone().sub(shoulder)
  bend.addScaledVector(direction, -bend.dot(direction)).normalize()
  const elbow = shoulder
    .clone()
    .addScaledVector(direction, along)
    .addScaledVector(bend, Math.sqrt(Math.max(0, upper ** 2 - along ** 2)))
  turnSegment(root, hinge, { mark: elbow, weight: marks.weight })
  turnSegment(hinge, end, {
    mark: shoulder.addScaledVector(direction, length),
    weight: marks.weight,
  })
}

export function crossedBlows({ franklin, uvo }: Fighters, t: number) {
  const wind = smoothstep(t, tableauStart, tableauImpact - 0.045)
  const recoil = smoothstep(t, tableauImpact, tableauImpact + 0.14)
  const release = smoothstep(t, 55.91, releaseEnd)
  const stepBack = smoothstep(t, 55.91, 56.46)
  const watchKuroro = smoothstep(t, 56.33, 56.94)
  const hit = wind * (1 - release)
  const poses = [
    { cast: franklin, x: -0.66, z: -0.55, yaw: -2.46, side: 1, sign: 1 },
    { cast: uvo, x: -1.58, z: -0.69, yaw: 2.44, side: 0, sign: -1 },
  ]
  for (const { cast, x, z, yaw, side, sign } of poses) {
    const { model, rig } = cast
    // Both arms read in silhouette, but their arcs pass at different depths.
    model.root.position.x = x + sign * (0.18 * (1 - wind) + 0.1 * recoil + 0.27 * stepBack)
    model.root.position.z = z + 0.04 * sign * wind + 0.13 * stepBack
    model.root.rotation.y = yaw + sign * (-0.16 * (1 - wind) + 0.18 * recoil)
    model.animate(t, 'idle', {
      motion() {
        rig.figure.rotation.x += 0.1 + 0.19 * recoil - 0.2 * stepBack
        rig.figure.rotation.z += sign * (0.07 + 0.18 * recoil - 0.11 * stepBack)
        rig.torso.rotation.y += -sign * (0.2 * (1 - wind) - 0.27 * recoil)
        rig.torso.rotation.z += sign * (0.03 + 0.09 * recoil)
        rig.head.rotation.y -= sign * (0.16 + 0.83 * wind - 0.32 * stepBack) + 0.47 * watchKuroro
        rig.head.rotation.x += sign * (0.1 + 0.2 * recoil)
        rig.head.rotation.z += sign * (0.08 + 0.12 * recoil)
        rig.legs[side].rotation.x -= 0.48 - 0.14 * recoil
        rig.knees[side].rotation.x += 0.63 - 0.19 * recoil
        rig.legs[1 - side].rotation.x += 0.18
        rig.knees[1 - side].rotation.x += 0.22
        rig.arms[side].rotation.set(-0.49 - 0.76 * hit, 0, 0.2 * sign)
        rig.arms[1 - side].rotation.set(-0.7, -0.15 * sign, -0.22 * sign)
        model.joints.elbows[side].rotation.x = -1.55 + 1.4 * hit
        model.joints.elbows[1 - side].rotation.x = -1.23
      },
    })
    settleOn(model.root, model.joints.feet)
    plantFightFeet(cast, sign > 0 ? 'franklin' : 'uvo', t)
    const shoulder = rig.arms[side].getWorldPosition(new THREE.Vector3())
    frameArm(cast, side, {
      wrist: new THREE.Vector3(
        -1.12 - sign * (0.48 + 0.06 * recoil),
        shoulder.y - (sign > 0 ? 0.17 : 0.33) - 0.045 * recoil,
        sign > 0 ? -0.99 : -1.26,
      ),
      elbow: new THREE.Vector3(x, shoulder.y - 0.13, z - 0.52),
      weight: hit,
    })
    for (const hand of model.joints.hands) humanHandRig(hand)?.pose('fist', 0.95)
  }
}

export function tableauCamera(camera: THREE.PerspectiveCamera, t: number) {
  const move = smoothstep(t, tableauStart, tableauImpact)
  const widen = smoothstep(t, tableauImpact + 0.025, 56.09)
  const shock = Math.max(0, t - tableauImpact)
  const jolt = Math.sin(shock * 44) * Math.exp(-shock * 23)
  camera.position.set(
    lerp(-1.06, -1.18, move),
    1.32 + 0.041 * jolt - 0.19 * widen,
    lerp(-3.76, -3.64, move) - 0.58 * widen,
  )
  camera.lookAt(-1.12, 1.18 - 0.26 * widen, -0.6)
  return lerp(42, 45, move) - 12 * widen
}
