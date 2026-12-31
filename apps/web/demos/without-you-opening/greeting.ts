import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, type Performer } from './cast'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const arc = (t: number, times: [number, number, number, number]) =>
  ease(times[0], times[1], t) * (1 - ease(times[2], times[3], t))

type HandCue = {
  at: THREE.Vector3
  toward: THREE.Vector3
  fingers: THREE.Vector3
  pole: THREE.Vector3
}

export function handAt(who: Performer, index: number, cue: HandCue) {
  const { elbows, hands } = humanJointSlots(who.rig)
  const hand = hands[index]
  reachHumanLimb({ root: who.rig.arms[index], hinge: elbows[index], end: hand }, cue.at, {
    pole: cue.pole,
  })
  const y = cue.fingers.clone().negate().normalize()
  const z = cue.toward.clone().addScaledVector(y, -cue.toward.dot(y)).normalize()
  const x = y.clone().cross(z)
  const rotation = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(x, y, z),
  )
  hand.quaternion.copy(
    hand.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation),
  )
  return humanHandRig(hand)
}

function clasp(
  who: Performer,
  index: number,
  grip: { center: THREE.Vector3; squeeze: number; roll: number },
) {
  const { center, squeeze, roll } = grip
  const side = index ? 1 : -1
  const target = center
    .clone()
    .add(v(-side * (0.038 - 0.004 * squeeze), -side * 0.008, side * 0.026))
  const palm = v(side * 0.81, -0.17, -side * 0.56 + roll)
  const fingers = v(side * 0.3, -0.96, -side * 0.05 + roll * 0.2)
  const pole = who.root.localToWorld(v(-side * 0.16, 1.1, -0.42))
  const hand = handAt(who, index, { at: target, toward: palm, fingers, pole })
  if (!hand) return
  hand.pose('book', 0.7 + squeeze * 0.08)
  for (const [i, digit] of hand.fingers.entries()) {
    const curl = (0.08 + i * 0.03) * squeeze
    digit.proximal.rotation.x -= curl
    digit.middle.rotation.x -= curl * 0.66
  }
  hand.thumb.proximal.rotation.x -= 0.19 * squeeze
  hand.thumb.middle.rotation.x -= 0.11 * squeeze
}

export function linkedHands(t: number, twins: { kacho: Performer; fugetsu: Performer }) {
  const tender = arc(t, [0.74, 1.66, 2.04, 2.84])
  const glance = arc(t, [4.64, 5.36, 6.08, 6.8])
  const squeeze = Math.max(tender, glance * 0.76)
  const shift = 0.014 * Math.sin(t * 1.87) - 0.013 * glance
  const center = v(
    0.015 + shift,
    0.889 + 0.012 * Math.sin(t * 2.1 + 0.2) + 0.022 * squeeze,
    0.17 + 0.023 * glance,
  )
  const connection = { center, squeeze, roll: 0.09 * Math.sin(t * 1.6) }
  clasp(twins.fugetsu, 1, connection)
  clasp(twins.kacho, 0, connection)
}

export type Wave = {
  hand: 0 | 1
  phase: number
  size: number
  lift?: number
  hold?: boolean
  glance?: boolean
}
const up = v(0, 1, 0)

export function greet(who: Performer, t: number, setup: Wave) {
  const { hand, phase, size, lift = 0, hold = false, glance = false } = setup
  const side = hand ? 1 : -1
  const local = t + phase
  const head = who.head.getWorldPosition(v())
  const peak = hold ? arc(local, [2.8, 4.1, 10.18, 12.92]) : arc(local, [2.8, 4.1, 9.29, 10.94])
  const interruption = glance ? 0.43 * arc(t, [4.33, 5.04, 6.02, 6.87]) : 0
  const greeting = peak * (1 - interruption)
  const pulse = (0.58 + 0.42 * Math.sin(local * 1.36 + 0.45)) * (hold ? 0.22 : 1)
  const twist = Math.sin(local * (hold ? 3.13 : 6.21) + 0.36 * Math.sin(local * 1.63))
  const forearm = Math.sin(local * 5.25 - 0.69)
  const traveling = greeting * (0.5 + 0.5 * pulse) * size
  const at = head.add(
    v(
      side * (0.29 + 0.055 * greeting + traveling * forearm * 0.123),
      -0.39 + greeting * (0.37 + lift) + forearm * traveling * 0.024,
      0.215 + forearm * traveling * 0.077,
    ),
  )
  const slant = side * (0.24 + twist * traveling * 0.64)
  const toward = v(-side * (0.08 + twist * traveling * 0.25), 0.115 * (1 - greeting), 1)
  const fingers = up.clone().add(v(slant, 0, -0.23 + traveling * 0.21 * twist))
  const pole = who.root.localToWorld(v(side * (0.63 + 0.09 * traveling), 1.14, -0.24))
  const digits = handAt(who, hand, { at, toward, fingers, pole })
  if (!digits) return
  digits.pose('guard', 0.12 + 0.21 * (1 - greeting))
  for (const [i, digit] of digits.fingers.entries()) {
    const delay = Math.sin(local * 5.25 - i * 0.23 - 0.52)
    digit.proximal.rotation.x -= 0.095 * traveling * (1 + delay)
    digit.proximal.rotation.z = side * (i - 1.6) * 0.028 * greeting
  }
}
