import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, type Performer } from './cast'
import { arc } from './passage'
import { call, threshold } from './twoHorizonsScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function joints({ rig }: Performer) {
  const slots = humanJointSlots(rig)
  return [
    rig.figure,
    rig.torso,
    rig.pelvis,
    rig.head,
    ...rig.arms,
    ...slots.elbows,
    ...slots.hands,
    ...rig.legs,
    ...slots.knees,
    ...slots.feet,
  ]
}

export function approachAperture(t: number, fugetsu: Performer) {
  const alongside = 1 - ease(1.09, 3.14, t)
  fugetsu.root.position.x -= 0.45 * alongside
  fugetsu.root.position.z -= 0.35 * alongside
  fugetsu.rig.figure.position.y -= 0.11 * alongside
  const duck = ease(3.01, 4.83, t)
  const passes = ease(threshold - 0.57, threshold + 0.57, t)
  const head = fugetsu.head.getWorldPosition(v())
  const actual = fugetsu.rig.figure.parent!.getWorldScale(v())
  fugetsu.rig.figure.position.y += ((0.66 - head.y) * duck) / actual.y
  fugetsu.root.position.z += (-0.6 - head.z) * duck
  fugetsu.root.position.x += (2.23 + 0.91 * (passes - 0.5) - head.x) * duck
  fugetsu.head.rotation.y += 0.29 * duck
  fugetsu.root.visible = true
}

export function passThePose(from: Performer, to: Performer) {
  const parts = joints(from)
  const matching = joints(to)
  return (t: number, fromPosition: THREE.Vector3, frame: THREE.Quaternion) => {
    const settles = ease(5.28, 6.08, t)
    to.root.position.lerp(fromPosition, 1 - settles)
    const turned = frame.clone().multiply(from.root.quaternion)
    to.root.quaternion.slerp(turned, 1 - settles)
    matching.forEach((part, i) => {
      part.position.lerp(parts[i]!.position, 1 - settles)
      part.quaternion.slerp(parts[i]!.quaternion, 1 - settles)
    })
    to.root.visible = t >= 4.25
    to.head.rotation.y -= 0.23 * ease(call - 0.48, call + 0.18, t)
    to.head.rotation.x += 0.1 * arc(t, [call + 0.25, call + 0.78, call + 1.24, call + 1.7])
  }
}
