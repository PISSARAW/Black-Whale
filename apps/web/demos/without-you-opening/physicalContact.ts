import * as THREE from 'three'
import { contactShadow } from '../../src/lib/tour/contactShadow'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { reachHumanLimb } from '../../src/lib/tour/humanLimbReach'
import type { Performer } from './cast'

const v = () => new THREE.Vector3()
const bounds = new THREE.Box3()
const worldUp = new THREE.Vector3(0, 1, 0)
const soleBounds = (foot: THREE.Object3D) => bounds.setFromObject(foot, true).min.y

/** Put the lowest shoe on its support, while keeping the swing foot free. */
export function groundStride(who: Performer, floor: (z: number) => number = () => 0) {
  const feet = humanJointSlots(who.rig).feet
  const gap = Math.min(...feet.map((foot) => soleBounds(foot) - floor(foot.getWorldPosition(v()).z)))
  who.root.position.y -= THREE.MathUtils.clamp(gap - .003, -.12, .17)
}

/** A seated person keeps the pelvis on the cushion and reaches the deck with the legs. */
export function plantSeatedShoes(who: Performer, weight = 1) {
  const { feet, knees } = humanJointSlots(who.rig)
  const facing = who.root.getWorldQuaternion(new THREE.Quaternion())
  for (const [i, foot] of feet.entries()) {
    const side = i ? 1 : -1
    const yaw = new THREE.Quaternion().setFromAxisAngle(worldUp, side * .11).premultiply(facing)
    const flat = () => foot.quaternion.copy(knees[i].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(yaw))
    const original = foot.quaternion.clone()
    flat()
    const target = foot.getWorldPosition(v())
    target.y += .005 - soleBounds(foot)
    const pole = who.root.localToWorld(new THREE.Vector3(side * .18, .4, .94))
    reachHumanLimb({ root: who.rig.legs[i], hinge: knees[i], end: foot }, target, { pole, weight })
    flat()
    foot.quaternion.copy(original.slerp(foot.quaternion, weight))
  }
}

export function floorShade(scene: THREE.Scene, who: Performer, radius = .28) {
  const shadow = contactShadow(THREE, { radius, strength: .53, squash: .73 })
  scene.add(shadow)
  return (floor = 0) => {
    shadow.position.set(who.root.position.x, floor + .01, who.root.position.z)
    shadow.visible = who.root.visible
  }
}

export function shoeShades(scene: THREE.Scene, who: Performer) {
  const feet = humanJointSlots(who.rig).feet
  const shadows = feet.map(() => contactShadow(THREE, { radius: .115, strength: .66, squash: .69 }))
  scene.add(...shadows)
  return () => feet.forEach((foot, i) => {
    const shadow = shadows[i]
    const point = foot.localToWorld(new THREE.Vector3(0, 0, .036))
    shadow.position.set(point.x, .013, point.z)
    shadow.visible = who.root.visible && soleBounds(foot) < .055
  })
}
