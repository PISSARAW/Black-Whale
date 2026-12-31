import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, type Performer } from './cast'
import { handAt } from './greeting'
import { arc, walk } from './passage'
import { DOOR_X, DOOR_Z } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const blend = THREE.MathUtils.lerp

export function bareFeet(who: Performer) {
  for (const foot of humanJointSlots(who.rig).feet) {
    for (const part of foot.children) part.visible = false
    const sole = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 8).scale(0.069, 0.041, 0.119),
      new THREE.MeshBasicMaterial({ color: 0xe7ddcb }),
    )
    sole.position.set(0, -0.006, 0.028)
    foot.add(sole)
  }
}

type Entry = {
  fugetsu: Performer
  phone: THREE.Group
  handle: THREE.Object3D
  leaf: THREE.Object3D
}

type Contact = {
  point: THREE.Vector3
  amount: number
  fingers: THREE.Vector3
  palm: THREE.Vector3
  pole: THREE.Vector3
  pose?: HumanHandPose
}

export function touch(who: Performer, index: number, contact: Contact) {
  if (contact.amount < 0.001) return
  const joint = humanJointSlots(who.rig).hands[index]
  const resting = joint.quaternion.clone()
  const destination = joint.getWorldPosition(v()).lerp(contact.point, contact.amount)
  const hand = handAt(who, index, {
    at: destination,
    toward: contact.palm,
    fingers: contact.fingers,
    pole: contact.pole,
  })
  joint.quaternion.copy(resting.slerp(joint.quaternion, contact.amount))
  hand?.pose(contact.pose ?? 'relaxed', contact.amount)
}

function bedPose(t: number, { fugetsu, phone }: Entry) {
  const { rig, root } = fugetsu
  const sit = ease(2.21, 4.79, t)
  const off = ease(4.96, 6.78, t)
  const turn = ease(0.41, 2.2, t)
  const foot = ease(4.82, 6.2, t)
  root.position.set(-5.89 + 0.1 * sit, 0, 7.65 - 0.28 * sit - 0.42 * off)
  root.rotation.y = Math.PI + 0.12 * sit * (1 - off)
  rig.figure.rotation.x = blend(-1.45, 0.0, sit) + 0.134 * arc(t, [4.62, 5.18, 5.87, 6.79])
  rig.figure.position.y = blend(blend(0.85, 0.15, sit), rig.figure.position.y, off)
  rig.figure.position.z = -0.12 * sit * (1 - off)
  rig.head.rotation.x += 0.27 * (1 - sit) + 0.15 * turn + 0.025 * off
  rig.head.rotation.y += 0.19 * turn * (1 - off)
  rig.head.rotation.z -= 0.1 * turn * (1 - sit)
  rig.legs.forEach((leg, i) => {
    const land = i === 0 ? foot : ease(5.12, 6.48, t)
    leg.rotation.x -= 1.43 * sit * (1 - land)
    rig.knees[i].rotation.x += (1.52 * sit + 0.17) * (1 - land)
  })
  phoneMotion(t, { fugetsu, phone }, sit)
  const brace = arc(t, [2.52, 3.33, 4.32, 5.92])
  touch(fugetsu, 0, {
    point: v(-5.43, 0.782, 7.83),
    amount: brace,
    fingers: v(0.7, 0, 0.66),
    palm: v(0, -1, 0),
    pole: v(-5.28, 1.1, 7.94),
  })
}

function phoneMotion(t: number, { fugetsu, phone }: Pick<Entry, 'fugetsu' | 'phone'>, sit: number) {
  const release = ease(3.71, 4.56, t)
  const head = fugetsu.head.getWorldPosition(v())
  const position = head.clone().add(v(-0.13 + 0.04 * sit, 0.18 - 0.56 * sit, -0.3 + 0.045 * sit))
  phone.position.copy(position.lerp(v(-6.16, 0.773, 7.6), release))
  phone.rotation.set(-0.55 - 1.02 * release, -0.14 + 0.28 * release, 0.075 * (1 - release), 'YXZ')
  const grip = 1 - ease(4.4, 4.89, t)
  touch(fugetsu, 1, {
    point: phone.localToWorld(v(-0.046, -0.05, -0.026)),
    amount: grip,
    fingers: v(0.12, 1, 0).applyQuaternion(phone.quaternion),
    palm: v(0.63, -0.08, 0.65).applyQuaternion(phone.quaternion),
    pole: v(-6.23, 0.96 + 0.18 * sit, 8.48 - 0.65 * sit),
    pose: 'book',
  })
}

function approach(t: number, { fugetsu, phone }: Entry) {
  const { root, rig } = fugetsu
  const forward = ease(7.15, 10.96, t)
  const crouch = ease(10.51, 12.32, t)
  root.position.set(blend(-5.79, DOOR_X, forward), 0, blend(6.95, 6.38, forward))
  root.rotation.y = Math.PI + 0.89 * arc(t, [7.15, 7.71, 9.55, 10.92])
  walk(fugetsu, 1.14 * forward, arc(t, [7.18, 7.65, 10.15, 10.97]))
  rig.figure.position.y -= 0.45 * crouch
  rig.figure.rotation.x += 0.14 * crouch
  rig.head.rotation.x += 0.2 * crouch
  rig.legs.forEach((leg, i) => {
    leg.rotation.x -= (i ? 0.95 : 0.81) * crouch
    rig.knees[i].rotation.x += (i ? 1.69 : 1.49) * crouch
  })
  phone.position.set(-6.22, 0.773, 7.6)
  phone.rotation.set(-Math.PI / 2, 0.14, 0, 'YXZ')
}

export function aimDown(
  joint: THREE.Object3D,
  next: THREE.Object3D,
  goal: { to: THREE.Vector3; weight: number },
) {
  const { to, weight } = goal
  const parent = joint.parent!
  const aim = parent.worldToLocal(to.clone()).sub(joint.position).normalize()
  const bone = next.position.clone().multiply(joint.scale).normalize()
  joint.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(bone, aim), weight)
}

function settleKnees(t: number, who: Performer, motion: { amount: number; offset: number }) {
  const { amount, offset } = motion
  const { knees, feet } = humanJointSlots(who.rig)
  for (const side of [0, 1]) {
    const moved = ease(side ? 18.54 : 19.03, side ? 19.07 : 19.72, t)
    const raised = Math.sin(moved * Math.PI) * (side ? 0.082 : 0.058)
    const x = DOOR_X + (side ? -0.169 : 0.164)
    const z =
      (side ? 6.36 : 6.48) -
      (side ? 0.39 : 0.31) * moved -
      0.36 * ease(20, 20.78, t) +
      offset * 0.62
    const knee = v(x, 0.083 + raised, z)
    aimDown(who.rig.legs[side], knees[side], { to: knee, weight: amount })
    const actual = knees[side].getWorldPosition(v())
    aimDown(knees[side], feet[side], { to: actual.add(v(0.01, 0.013, 0.42)), weight: amount })
  }
}

function crawl(t: number, { fugetsu }: Entry) {
  const { rig, root } = fugetsu
  const fold = ease(17.02, 18.43, t)
  const forward = ease(19.28, 19.98, t)
  const lean = 1.18 * fold
  rig.figure.rotation.x += lean
  rig.figure.position.y += 0.29 * fold
  rig.figure.position.z -= 0.36 * fold + 0.37 * ease(18.7, 19.49, t)
  root.position.z -= 0.42 * forward
  followThrough(t, { fugetsu }, fold)
  rig.head.rotation.x -= 0.95 * fold
  rig.head.rotation.z += 0.075 * fold
  const headDepth = fugetsu.head.getWorldPosition(v()).z
  const release = ease(20.76, 21.48, t)
  const headPath = DOOR_Z + 0.59 - 0.23 * fold - 0.4 * ease(18.43, 20.72, t)
  const offset = (headPath - headDepth) * ease(17.08, 17.73, t) * (1 - release)
  root.position.z += offset
  settleKnees(t, fugetsu, { amount: fold, offset })
  for (const index of [0, 1]) {
    const near = index === 1
    const touchDown = near ? ease(17.78, 18.29, t) : ease(17.44, 17.97, t)
    const reach = near ? 0 : ease(19.04, 19.66, t)
    touch(fugetsu, index, {
      point: v(
        DOOR_X + (near ? -0.205 : 0.206),
        0.079 + 0.13 * Math.sin(reach * Math.PI),
        DOOR_Z +
          (near ? 0.25 : 0.42) -
          (near ? 0.4 : 0.56) * ease(18.62, 19.65, t) -
          0.35 * reach -
          0.32 * ease(20, 20.78, t) +
          offset * 0.3,
      ),
      amount: touchDown,
      fingers: v(near ? -0.03 : 0.04, -0.04, -1),
      palm: v(0, -1, 0),
      pole: v(DOOR_X + (near ? -0.38 : 0.37), 0.34, 6.03),
    })
  }
}

function followThrough(t: number, { fugetsu }: Pick<Entry, 'fugetsu'>, fold: number) {
  if (t <= 20) return
  const through = ease(20, 20.78, t)
  fugetsu.root.position.z -= 0.45 * through * fold
}

function workLatch(t: number, entry: Entry) {
  const { handle, leaf, fugetsu } = entry
  const turn = arc(t, [15.08, 15.46, 15.76, 16.14])
  const grip = arc(t, [14.6, 15.31, 16.08, 16.67])
  const clearsLeaf = arc(t, [15.2, 15.86, 17.05, 18.04])
  fugetsu.root.position.x -= 0.57 * clearsLeaf
  fugetsu.root.position.z += 0.12 * clearsLeaf
  fugetsu.root.rotation.y += 0.34 * clearsLeaf
  walk(
    fugetsu,
    0.59 * ease(15.2, 15.86, t) + 0.57 * ease(17.05, 18.04, t),
    0.32 * (arc(t, [15.2, 15.4, 15.67, 15.89]) + arc(t, [17.05, 17.26, 17.8, 18.04])),
  )
  leaf.rotation.y = ease(15.76, 17.3, t) * 1.77
  fugetsu.rig.figure.rotation.x += grip * 0.087
  fugetsu.head.rotation.x += grip * 0.069
  const orientation = leaf.getWorldQuaternion(new THREE.Quaternion())
  const at = handle.getWorldPosition(v()).add(v(-0.026, -0.032, 0.059).applyQuaternion(orientation))
  touch(fugetsu, 1, {
    point: at,
    amount: grip,
    palm: v(0, 0.17, -1).applyQuaternion(orientation),
    fingers: v(0.2, 0.96, -0.09 - 0.28 * turn).applyQuaternion(orientation),
    pole: v(DOOR_X - 0.51, 0.41, 6.23),
    pose: 'book',
  })
}

export function wormMotion(t: number, entry: Entry) {
  const { fugetsu } = entry
  fugetsu.update(t + 2.07)
  for (const hand of humanJointSlots(fugetsu.rig).hands) {
    hand.rotation.set(0, 0, 0)
    humanHandRig(hand)?.pose('relaxed')
  }
  if (t < 7) bedPose(t, entry)
  else approach(t, entry)
  workLatch(t, entry)
  if (t >= 17) crawl(t, entry)
  const surprise = arc(t, [0.32, 1.45, 10.63, 12.54])
  const recognise = ease(11.41, 13.96, t)
  face(fugetsu, {
    t: t + 1.84,
    details: {
      tears: 0.91 * (1 - ease(2.8, 7.5, t)),
      brow: 0.19 - 0.18 * surprise,
      lift: 0.009 * surprise,
      gazeY: -0.012 + 0.015 * surprise - 0.006 * recognise,
      mouthPress: 0.19 * (1 - surprise),
      frown: 0.28 * (1 - ease(0.8, 6.4, t)),
      jaw: 0.075 * surprise,
      gaze: 0.008 * ease(0.4, 1.4, t),
    },
  })
}
