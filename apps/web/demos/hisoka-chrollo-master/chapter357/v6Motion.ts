import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import {
  balanceBeforeStep,
  HISOKA_LEFT,
  HISOKA_RIGHT,
  lying,
  reachFor,
  sitUp,
} from './hisokaBlocking'
import type { Actor357, Pose357 } from './types'

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const e = T.MathUtils.smoothstep
type Motion = (rig: AnimatedHuman, t: number) => void

function arm(rig: AnimatedHuman, side: number, target: T.Vector3) {
  reachFor(rig, side, { target, bend: v(side ? 0.75 : -0.75, -0.38, 0.32) })
}

export function armToward(rig: AnimatedHuman, side: number, world: T.Vector3) {
  arm(rig, side, rig.figure.worldToLocal(world.clone()))
}

export const walk357 = new Set<Pose357>([
  'walk',
  'leave',
  'approach',
  'machiLeave',
  'grapple',
  'caught',
  'phoneWalk',
  'carry',
  'runDrop',
])
export const handset357 = new Set<Pose357>([
  'phone',
  'turn',
  'flinch',
  'report',
  'phoneWalk',
  'checkPhone',
  'runDrop',
])
export const hasCot357 = new Set<Pose357>([
  'body',
  'pulse',
  'wake',
  'recover',
  'rise',
  'riseToStand',
])

function forehead(rig: AnimatedHuman, t: number) {
  const down = e(t, 0.14, 0.69)
  rig.figure.position.y -= 0.28 * down
  rig.figure.rotation.x = 0.3 + 0.12 * down
  rig.legs[0].rotation.x = -0.72 * down
  rig.knees[0].rotation.x = 1.47 * down
  rig.legs[1].rotation.x = -0.14 * down
  rig.knees[1].rotation.x = 0.57 * down
  rig.head.rotation.set(0.36 + 0.23 * down, -0.15, 0)
  armToward(rig, 0, v(0.086, 1.38, -0.74))
  armToward(rig, 1, v(0.48, 1.12, -0.54))
}

function ringBrace(rig: AnimatedHuman, t: number) {
  lying(rig)
  const reach = e(t, 0.12, 0.43) * (1 - e(t, 0.51, 0.95))
  arm(rig, HISOKA_RIGHT, v(-0.22 - 0.4 * reach, 1.21 + 0.22 * reach, 0.13 + 0.11 * reach))
  rig.head.rotation.x += 0.18 * e(t, 0.42, 0.92)
  rig.knees[HISOKA_LEFT].rotation.x = 0.08 + 0.48 * e(t, 0.44, 0.94)
}

function riseToStand(rig: AnimatedHuman, t: number) {
  sitUp(rig, T.MathUtils.clamp(t / 0.48, 0, 1))
  const swivel = e(t, 0.35, 0.68)
  const plant = e(t, 0.56, 0.77)
  const rise = e(t, 0.78, 1)
  rig.figure.rotation.x = T.MathUtils.lerp(rig.figure.rotation.x, -0.075, swivel) + 0.11 * rise
  rig.figure.rotation.y = -1.46 * swivel - 2.85 * rise
  rig.figure.rotation.z = 0.038 * rise
  rig.legs[HISOKA_LEFT].rotation.x =
    T.MathUtils.lerp(rig.legs[HISOKA_LEFT].rotation.x, -0.84, swivel) + 0.91 * rise
  rig.knees[HISOKA_LEFT].rotation.x = 0.07 + 0.95 * plant * (1 - rise)
  rig.legs[HISOKA_RIGHT].rotation.x = T.MathUtils.lerp(
    rig.legs[HISOKA_RIGHT].rotation.x,
    -0.39,
    swivel,
  )
  rig.knees[HISOKA_RIGHT].rotation.x = 0.065 + 0.52 * swivel
  rig.arms[HISOKA_RIGHT].rotation.x += 0.32 * rise
}

function healFace(rig: AnimatedHuman, t: number) {
  balanceBeforeStep(rig, 0)
  const inspect = e(t, 0.12, 0.37) * (1 - 0.18 * e(t, 0.76, 1))
  const target = v(-0.18, 0.99, 0.11).lerp(
    rig.head.position.clone().add(v(-0.03, -0.195, 0.235)),
    inspect,
  )
  arm(rig, HISOKA_RIGHT, target)
  rig.head.rotation.set(0.22 * (1 - inspect), -0.16, 0.06)
}

function showHand(rig: AnimatedHuman, t: number) {
  balanceBeforeStep(rig, 0)
  const curl = e(t, 0.17, 0.43)
  arm(rig, HISOKA_LEFT, v(0.24, 1.38 + 0.15 * curl, 0.47))
  rig.joints!.hands[HISOKA_LEFT].rotation.set(-0.26 + 0.38 * e(t, 0.7, 0.94), 0.17, 0.08)
  rig.head.rotation.set(0.22, 0.29, 0.05)
}

function gumLoad(rig: AnimatedHuman, t: number) {
  const down = e(t, 0.07, 0.82)
  rig.figure.rotation.x = 0.08 + 0.24 * down
  rig.legs[HISOKA_RIGHT].rotation.x = -0.04 - 0.32 * down
  rig.knees[HISOKA_RIGHT].rotation.x = 0.09 + 0.62 * down
  rig.legs[HISOKA_LEFT].rotation.x = 0.18 + 0.19 * down
  rig.knees[HISOKA_LEFT].rotation.x = 0.09 + 0.26 * down
  rig.joints!.feet[HISOKA_RIGHT].rotation.x = -0.13 - 0.39 * down
  rig.joints!.feet[HISOKA_RIGHT].scale.set(1 + 0.2 * down, 1 - 0.3 * down, 1 + 0.21 * down)
}

export function airborne(rig: AnimatedHuman, t: number, revised = false) {
  const hold = 1 - e(t, 0.06, 0.34)
  gumLoad(rig, hold)
  rig.figure.rotation.x = revised ? 0.25 : 0.32
  rig.legs[0].rotation.x = 0.3 - 0.56 * e(t, 0.15, 0.59)
  rig.legs[1].rotation.x = -0.45 + 0.56 * e(t, 0.54, 0.93)
  rig.knees[0].rotation.x = 0.46
  rig.knees[1].rotation.x = 0.51
  const tone = e(t, 0.2, 0.54)
  arm(
    rig,
    HISOKA_RIGHT,
    revised
      ? v(-0.3, 1.08 + 0.13 * e(t, 0, 0.34), 0.29 + 0.17 * tone)
      : v(-0.21, 1.08 + 0.26 * e(t, 0, 0.34), 0.34 + 0.34 * tone),
  )
}

function defensiveHands(rig: AnimatedHuman, t: number) {
  const brace = e(t, 0.05, 0.48)
  rig.figure.rotation.x = 0.05 + 0.15 * brace
  for (const side of [0, 1])
    arm(rig, side, v((side ? 1 : -1) * 0.21, 1.13 + 0.13 * brace, 0.28 + 0.19 * brace))
}

function armRestraint(rig: AnimatedHuman, t: number) {
  const attempt = Math.sin(t * Math.PI * 2.2) * 0.075
  rig.arms[0].rotation.set(0.29, -0.1, 0.24 + attempt)
  rig.arms[1].rotation.set(0.26, 0.1, -0.24 - attempt)
  rig.joints!.elbows[0].rotation.x = -0.26 + attempt
  rig.joints!.elbows[1].rotation.x = -0.23 - attempt
  rig.head.rotation.set(-0.17, 0.19 - 0.23 * t, 0.1)
}

export const filmMotion: Partial<Record<Pose357, Motion>> = {
  report(rig, t) {
    arm(rig, 1, v(0.13, 1.48, 0.27))
    rig.head.rotation.y = 0.07 * Math.sin(t * 2.1)
  },
  examine: forehead,
  notice(rig, t) {
    rig.head.rotation.set(0.15 * (1 - e(t, 0.17, 0.58)), -0.12, 0.055)
    rig.figure.rotation.x = -0.06 * e(t, 0.18, 0.57)
  },
  ringDown: lying,
  ringBrace,
  riseToStand,
  injuredStand(rig) {
    balanceBeforeStep(rig, 0)
  },
  laugh(rig, t) {
    balanceBeforeStep(rig, 0)
    rig.torso.rotation.x = 0.075 * Math.sin(t * 52) * e(t, 0.7, 0.83)
    rig.head.rotation.x = -0.14 * e(t, 0.73, 0.86)
  },
  healFace,
  showHand,
  showFoot(rig, t) {
    // The rubber foot finishes forming at 57% and the close-up ends at 66%.
    const plant = e(t, 0.51, 0.61)
    const ankle = rig.joints!.feet[HISOKA_LEFT]
    balanceBeforeStep(rig, 0)
    const anchor = ankle.getWorldPosition(new T.Vector3())
    balanceBeforeStep(rig, plant)
    const parent = rig.figure.parent!
    const offset = parent
      .worldToLocal(anchor)
      .sub(parent.worldToLocal(ankle.getWorldPosition(new T.Vector3())))
    rig.figure.position.x += offset.x
    rig.figure.position.z += offset.z
    const settle = Math.sin(Math.PI * e(t, 0.61, 0.79))
    rig.torso.rotation.z = -0.047 * settle
    rig.torso.rotation.x = 0.033 * settle
    rig.head.rotation.x = 0.21 * (1 - e(t, 0.65, 0.95))
  },
  machiLeave(rig, t) {
    rig.head.rotation.y = 0.98 * e(t, 0.21, 0.38) * (1 - e(t, 0.68, 0.85))
  },
  grapple(rig, t) {
    const grab = e(t, 0.64, 0.93)
    arm(rig, 0, v(-0.24, 1.03 + 0.28 * grab, 0.09 + 0.33 * grab))
    arm(rig, 1, v(0.24, 1.03 + 0.28 * grab, 0.09 + 0.33 * grab))
    rig.figure.rotation.x = 0.14 * grab
  },
  caught: armRestraint,
  struggle: armRestraint,
  phoneWalk(rig, t) {
    arm(rig, 1, rig.head.position.clone().add(v(0.16, -0.085, 0.055)))
    rig.head.rotation.y = 0.06 * Math.sin(t * 9)
  },
  checkPhone(rig, t) {
    arm(rig, 1, v(0.17, 1.25, 0.34))
    rig.head.rotation.x = 0.29 - 0.29 * e(t, 0.55, 0.77)
  },
  carry(rig) {
    arm(rig, HISOKA_RIGHT, v(-0.2, 0.97, 0.29))
  },
  runDrop(rig, t) {
    rig.figure.rotation.x = 0.1 + 0.23 * e(t, 0.12, 0.45)
    arm(rig, 1, v(0.21, 1.14 - 0.32 * e(t, 0.24, 0.5), 0.33))
  },
  catch: defensiveHands,
  recognize(rig, t) {
    defensiveHands(rig, 1)
    rig.head.rotation.x = 0.33 - 0.18 * e(t, 0.4, 0.83)
  },
  gumCrouch(rig, t) {
    gumLoad(rig, t)
    arm(rig, HISOKA_RIGHT, v(-0.24, 1.09, 0.18))
  },
  launch(rig, t) {
    airborne(rig, t)
  },
  strike(rig, t) {
    const extend = e(t, 0.21, 0.43) * (1 - 0.78 * e(t, 0.54, 0.94))
    arm(rig, HISOKA_RIGHT, v(-0.18, 1.01 + 0.29 * extend, 0.14 + 0.56 * extend))
    rig.figure.rotation.x = 0.31 * extend
    rig.figure.rotation.y = -0.34 * extend
  },
  impact(rig, t) {
    defensiveHands(rig, 1 - e(t, 0.42, 0.74))
    rig.figure.rotation.set(-0.61 * e(t, 0.41, 0.99), 0, 0.32 * e(t, 0.43, 1))
    rig.head.rotation.x = -0.6 * e(t, 0.4, 0.68)
  },
  hanging(rig) {
    rig.figure.position.y -= 0.59
    rig.figure.rotation.x = 0.21
    rig.head.rotation.set(0.66, 0, -0.18)
    rig.legs[0].rotation.x = -0.56
    rig.legs[1].rotation.x = -0.49
    rig.knees[0].rotation.x = 0.65
    rig.knees[1].rotation.x = 0.64
  },
}

export function trackPath(cue: Actor357, fraction: number) {
  const start = new T.Vector3(...cue.at)
  const end = new T.Vector3(...(cue.end ?? cue.at))
  const line = new T.CurvePath<T.Vector3>()
  const stops = [start, ...(cue.via ?? []).map((p) => new T.Vector3(...p)), end]
  for (let i = 1; i < stops.length; i++) line.add(new T.LineCurve3(stops[i - 1], stops[i]))
  const total = line.getLength()
  if (!total) return { point: start, total, heading: cue.turn }
  const point = line.getPoint(fraction)!
  const towards = line
    .getPoint(Math.min(1, fraction + 0.013))!
    .sub(line.getPoint(Math.max(0, fraction - 0.013))!)
  return { point, total, heading: Math.atan2(towards.x, towards.z) }
}

export function walkingProgress(cue: Actor357, t: number) {
  if (cue.pose === 'machiLeave') return 0.61 * e(t, 0.08, 0.31) + 0.39 * e(t, 0.76, 0.98)
  const [start, end] = cue.moveBetween ?? [0, 1]
  return e(t, start, end)
}
