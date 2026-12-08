import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import { cylinder, ease, sides, v } from './tour-v4-rig'

type Side = (typeof sides)[number]

/** Animate the hinge in its local plane. Outward shoulder roll keeps the elbow on its own side. */
export function armArc(actor: T.Object3D, side: Side) {
  const upper = part(actor, 'shoulder-' + side)!
  const elbow = part(actor, 'elbow-' + side)!
  const hand = part(actor, 'hand-' + side)!
  const outward = side === 'left' ? -1 : 1
  return {
    hand,
    pose(pitch: number, bend: number, spread: number) {
      upper.rotation.set(pitch, 0, outward * spread, 'YXZ')
      elbow.rotation.set(-bend, 0, 0)
      hand.rotation.set(0.055, 0, outward * 0.025)
    },
  }
}

export function reachOutside(actor: T.Object3D, side: Side, drop = 0.075) {
  const arm = reachJoint(actor, 'arm', side)
  const shoulder = part(actor, 'shoulder-' + side)!
  const end = arm.end
  const hand = new T.Vector3()
  const pole = new T.Vector3()
  const localShoulder = new T.Vector3()
  const sign = side === 'left' ? -1 : 1
  return {
    hand: end,
    aim(world: T.Vector3) {
      actor.worldToLocal(hand.copy(world))
      actor.worldToLocal(shoulder.getWorldPosition(localShoulder))
      hand.x = sign * Math.max(Math.abs(localShoulder.x) - 0.027, sign * hand.x)
      hand.z = Math.max(0.16, hand.z)
      hand.y = Math.min(localShoulder.y - drop, hand.y)
      arm.aim(
        actor.localToWorld(hand),
        actor.localToWorld(pole.set(localShoulder.x + sign * 0.22, localShoulder.y - 0.26, 0.21)),
      )
      end.rotation.set(0.06, 0, sign * 0.03)
    },
  }
}

export function crateInFront(scene: T.Scene) {
  const green = part(scene, 'clean-green-civil')!
  const crate = part(scene, 'caisse-portee')!
  const handles = new T.MeshStandardMaterial({ color: 0xf0af5e, metalness: 0.49, roughness: 0.46 })
  for (const sign of [-1, 1]) {
    const x = sign * 0.337
    crate.add(cylinder([v(x, -0.023, -0.19), v(x, -0.023, -0.055)], handles, 0.025))
  }
  const arms = sides.map((side) => reachOutside(green, side))
  const origin = new T.Vector3()
  const yaw = new T.Quaternion()
  const wrist = new T.Vector3()
  const up = v(0, 1, 0)
  const standMaterial = new T.MeshStandardMaterial({ color: 0x586673, roughness: 0.57 })
  const caster = new T.Group()
  const slab = new T.Mesh(new T.BoxGeometry(0.71, 0.052, 0.43), standMaterial)
  slab.position.y = 0.738
  caster.add(slab)
  for (const x of [-0.29, 0.29])
    caster.add(cylinder([v(x, 0.032, 0.07), v(x, 0.71, 0.07)], standMaterial, 0.027))
  caster.position.set(-0.265, 0, 0.803)
  caster.rotation.y = 0.17
  scene.add(caster)
  return (phase: number) => {
    const lift = ease(phase, 0.12, 0.81)
    green.rotation.x = 0.108 * (1 - 0.86 * lift)
    green.rotation.z *= 0.5
    green.getWorldPosition(origin)
    yaw.setFromAxisAngle(up, green.rotation.y)
    crate.position.copy(
      v(0, 0, 0.615 - 0.022 * lift)
        .applyQuaternion(yaw)
        .add(origin),
    )
    crate.position.y = 0.944 + 0.208 * lift
    crate.rotation.set(0, green.rotation.y, 0)
    for (const [i, arm] of arms.entries()) {
      wrist.set(i === 0 ? -0.351 : 0.351, 0.014, -0.122)
      arm.aim(crate.localToWorld(wrist))
    }
  }
}

export function orangeAtBench(scene: T.Scene) {
  const actor = part(scene, 'clean-orange-civil')!
  const tool = part(scene, 'crochet-orange-atelier')!
  const left = armArc(actor, 'left')
  const right = armArc(actor, 'right')
  const touchdown = v(-0.43, 0.994, 0.61)
  const hand = new T.Vector3()
  const head = part(actor, 'head')!
  return (_: number, time: number) => {
    const grab = ease(time, 0.04, 0.39)
    const show = ease(time, 0.39, 1.06)
    const handoff = ease(time, 1.2, 1.68)
    left.pose(-0.19 - 0.16 * grab - 0.16 * show, 0.37 + 0.5 * show, 0.22 + 0.075 * show)
    right.pose(-0.08 - 0.17 * grab + 0.13 * handoff, 0.21 + 0.22 * grab - 0.2 * handoff, 0.18)
    left.hand.localToWorld(hand.set(0.014, -0.052, 0.028))
    tool.position.copy(touchdown).lerp(hand, grab)
    tool.rotation.set(0.28 - 0.39 * show, -0.37 * show, (Math.PI / 2) * (1 - grab) + 0.14 * show)
    head.rotateX(0.09 * grab - 0.15 * show)
  }
}
