import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import type { Cast357 } from './cast'
import {
  cotClearance,
  HISOKA_LEFT,
  HISOKA_RIGHT,
  MATTRESS,
  PARK_SAND_TOP,
  reachFor,
  settleOnLeftShoe,
} from './hisokaBlocking'
import type { Pose357, Shot357 } from './types'
import { armToward } from './v6Motion'

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const ease = T.MathUtils.smoothstep
const recumbent = new Set<Pose357>([
  'body',
  'pulse',
  'wake',
  'recover',
  'ringDown',
  'ringBrace',
  'riseToStand',
])

export function separateRestingArms(rig: AnimatedHuman, pose: Pose357, t: number) {
  if (!recumbent.has(pose)) return
  reachFor(rig, HISOKA_LEFT, { target: v(0.235, 1.07, 0.102), bend: v(0.72, -0.37, 0.52) })
  if (pose === 'ringBrace' || (pose === 'riseToStand' && t >= 0.22)) return
  const target = v(-0.21, 1.17, 0.23)
  if (pose === 'riseToStand') {
    const wrist = rig.joints!.hands[HISOKA_RIGHT].getWorldPosition(v(0, 0, 0))
    target.lerp(rig.figure.worldToLocal(wrist), ease(t, 0.09, 0.22))
  }
  reachFor(rig, HISOKA_RIGHT, { target, bend: v(-0.86, -0.12, 0.36) })
}

export function clearExamination(rig: AnimatedHuman, t: number) {
  const lean = ease(t, 0.17, 0.8)
  rig.figure.rotation.x = 0.055 + 0.12 * lean
  rig.head.rotation.set(0.24 + 0.14 * lean, -0.28, 0)
  armToward(rig, 0, v(0.34, 1.42, -0.75))
  armToward(rig, 1, v(0.68, 0.95, -0.29))
}

export function fingersAtCheek(actors: Cast357[], t: number) {
  const [patient, machi] = actors
  liftClearOfGround(machi, 0)
  const cheek = patient.built.rig.head.localToWorld(v(0.125, -0.019, 0.1))
  const raise = ease(t, 0.16, 0.5) * (1 - 0.24 * ease(t, 0.79, 0.99))
  const wrist = v(0.35, 1.42, -0.75).lerp(cheek.add(v(0.107, 0.075, 0.025)), raise)
  armToward(machi.built.rig, 0, wrist)
}

export function phoneBesideEar(rig: AnimatedHuman, t: number) {
  const target = rig.head.position.clone().add(v(0.225, -0.1, 0.094))
  reachFor(rig, 1, { target, bend: v(0.79, -0.08, 0.56) })
  rig.head.rotation.y = 0.095 + 0.055 * Math.sin(t * 9)
}

export function clearSewing(rig: AnimatedHuman, t: number) {
  const approach = ease(t, 0.26, 0.56) * (1 - ease(t, 0.83, 0.98))
  rig.figure.rotation.x = 0.055 + 0.035 * approach
  rig.head.rotation.set(0.3 + 0.17 * approach, 0.05 - 0.23 * approach, 0)
}

export function clearGrapple(rig: AnimatedHuman, t: number) {
  const lean = ease(t, 0.61, 0.8)
  rig.figure.rotation.x = 0.075 * lean
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    reachFor(rig, side, {
      target: v(sign * 0.254, 1.02 + 0.14 * lean, 0.13 + 0.1 * lean),
      bend: v(sign * 0.87, -0.25, 0.25),
    })
  }
}

export function restrainedMachi(rig: AnimatedHuman, t: number) {
  const tug = 0.035 * Math.sin(t * 11)
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    reachFor(rig, side, {
      target: v(sign * 0.219, 0.88 + tug, 0.157),
      bend: v(sign * 0.88, -0.36, 0.22),
    })
  }
  rig.head.rotation.set(-0.085, 0.18 - 0.24 * t, 0.095)
}

export function carryAwayFromBody(rig: AnimatedHuman) {
  reachFor(rig, HISOKA_RIGHT, { target: v(-0.37, 1.015, 0.25), bend: v(-0.76, -0.22, 0.55) })
}

export function receiveHead(rig: AnimatedHuman, t: number) {
  const ready = ease(t, 0.074, 0.8)
  rig.figure.rotation.x = 0.068 + 0.08 * ready
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    reachFor(rig, side, {
      target: v(sign * 0.18, 1.045 + 0.08 * ready, 0.26 + 0.14 * ready),
      bend: v(sign * 0.83, -0.47, 0.28),
    })
  }
  rig.head.rotation.x = 0.14 + 0.13 * ready
}

export function recoilFromStrike(rig: AnimatedHuman, t: number) {
  const react = ease(t, 0.41, 0.88)
  receiveHead(rig, 1)
  rig.figure.rotation.set(0.146 - 0.72 * react, 0, 0.26 * react)
  rig.head.rotation.x = 0.27 - 0.65 * react
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    reachFor(rig, side, {
      target: v(sign * (0.18 + 0.15 * react), 1.125 - 0.31 * react, 0.4 - 0.32 * react),
      bend: v(sign * 0.8, -0.5, 0.33),
    })
  }
}

export function strikePose(rig: AnimatedHuman, t: number) {
  const extend = ease(t, 0.27, 0.39) * (1 - ease(t, 0.43, 0.57))
  rig.figure.rotation.x = 0.19 * extend
  rig.figure.rotation.y = -0.12 * extend
  reachFor(rig, HISOKA_RIGHT, {
    target: v(-0.18, 1.01 + 0.28 * extend, 0.19 + 0.27 * extend),
    bend: v(-0.8, -0.25, 0.25),
  })
}

export function guideGesture(rig: AnimatedHuman, t: number) {
  const indicate = ease(t, 0.014, 0.08)
  rig.head.rotation.y = -0.09 - 0.31 * indicate
  reachFor(rig, 0, { target: v(-0.45, 1.13 + 0.16 * indicate, 0.26), bend: v(-0.3, -0.85, 0.3) })
}

export function keepSuspended(actor: Cast357) {
  const { rig } = actor.built
  rig.legs.forEach((leg, side) => {
    leg.rotation.x = -1.05
    rig.knees[side].rotation.x = 1.48
  })
  liftClearOfGround(actor, PARK_SAND_TOP + 0.035)
}

function liftClearOfGround(actor: Cast357, floor: number) {
  const { joints, root } = actor.built
  root.updateMatrixWorld(true)
  const bounds = new T.Box3()
  joints.feet.forEach((foot) => bounds.expandByObject(foot, true))
  root.position.y += Math.max(0, floor - bounds.min.y)
  root.updateMatrixWorld(true)
}

export function stageV7(actors: Cast357[], marks: { shot: Shot357; t: number }) {
  const { shot, t } = marks
  if (shot.beat === 'examine') fingersAtCheek(actors, t)
  switch (shot.coverage?.kind) {
    case 'weightTransfer': {
      const { built } = actors[0]
      settleOnLeftShoe(built, t)
      const pressure = ease(t, 0.47, 0.56) * (1 - ease(t, 0.76, 0.93))
      if (pressure > 0) {
        const wrist = built.joints.hands[HISOKA_RIGHT]
        const at = wrist.getWorldPosition(v(0, 0, 0))
        const low = new T.Box3().setFromObject(wrist, true).min.y
        const support = v(-0.472, MATTRESS.top + Math.max(0.052, at.y - low) + 0.021, 0.24)
        const upper = built.rig.arms[HISOKA_RIGHT]
        const forearm = built.joints.elbows[HISOKA_RIGHT]
        const shoulderRest = upper.quaternion.clone(),
          elbowRest = forearm.quaternion.clone()
        for (const weight of [1, 0.75, 0.5, 0.25, 0]) {
          upper.quaternion.copy(shoulderRest)
          forearm.quaternion.copy(elbowRest)
          if (!weight) break
          armToward(built.rig, HISOKA_RIGHT, at.clone().lerp(support, pressure * weight))
          if (cotClearance(built) >= 0.001) break
        }
      }
      break
    }
    case 'recoil': {
      const { rig, joints } = actors[1].built
      const retract = ease(t, 0.4, 0.65)
      for (const [side, x, y, z] of [
        [0, -0.28, 1.08, 0.21],
        [1, 0.26, 1.17, 0.23],
      ]) {
        const wrist = joints.hands[side].getWorldPosition(v(0, 0, 0))
        armToward(rig, side, wrist.lerp(rig.figure.localToWorld(v(x, y, z)), retract))
      }
      break
    }
    case 'textureOrbit': {
      const { rig, joints } = actors[0].built
      const wrist = joints.hands[HISOKA_RIGHT].getWorldPosition(v(0, 0, 0))
      const outside = rig.head.localToWorld(v(-0.136, -0.159, 0.227))
      armToward(rig, HISOKA_RIGHT, wrist.lerp(outside, ease(t, 0.4, 0.52) * (1 - ease(t, 0.8, 1))))
      break
    }
    case 'headFlight': {
      const actor = actors.find((a) => a.cue.role === 'hisoka')!
      const { rig, joints } = actor.built
      const grip = joints.hands[HISOKA_RIGHT].getWorldPosition(v(0, 0, 0))
      const relax = rig.figure.localToWorld(v(-0.3, 0.98, 0.2))
      armToward(rig, HISOKA_RIGHT, grip.lerp(relax, ease(t, 0.36, 0.83)))
      break
    }
  }
}
