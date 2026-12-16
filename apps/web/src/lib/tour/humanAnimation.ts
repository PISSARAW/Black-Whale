import type { Euler, Group, Object3D } from 'three'
import type { Apparition } from './apparitions'
import { raiseConcertFlute } from './humanFlutePose'
import { HUMAN_REST_POSES } from './humanRestPoses'
import { rememberHang, stride } from './humanWalk'
import { rememberHumanReach } from './humanReachMemory'
import { setFrameExpression } from './expressions/expressionPlayer'
import type { ExpressionCue } from './expressions/types'

export type HumanPose = NonNullable<Apparition['human']>['pose']

/** Stable joint slots shared by Tour, Clash and projected body clones. */
export interface HumanJointSlots {
  elbows: readonly Object3D[]
  hands: readonly Object3D[]
  knees: readonly Object3D[]
  feet: readonly Object3D[]
}

interface PosedHuman {
  pose: HumanPose
  figure: Group
  head: Object3D
  arms: Group[]
  legs: Group[]
  elbows: Group[]
  knees: Group[]
  keepShoulderAnchors?: boolean
}

export interface AnimatedHuman {
  pose: HumanPose
  figure: Group
  torso: Object3D
  pelvis: Object3D
  head: Object3D
  arms: Group[]
  legs: Group[]
  knees: Group[]
  /** New production figures provide named slots; old fixtures retain the derived fallback. */
  joints?: HumanJointSlots
}

/** A game-specific motion layered on top of the shared body poses. */
export type HumanMotion = (rig: AnimatedHuman) => void

const ANIMATION_RIGS = new WeakMap<Object3D, AnimatedHuman>()

/** Read the authored anatomy without advancing its animation or transition memory. */
export function humanAnimationRig(figure: Object3D): AnimatedHuman | undefined {
  return ANIMATION_RIGS.get(figure)
}

/** Register the independent anatomy of a scene-owned body clone. */
export function registerHumanAnimationRig(rig: AnimatedHuman): void {
  ANIMATION_RIGS.set(rig.figure, rig)
}

/** Resolve the explicit production contract, with compatibility for small test rigs. */
export function humanJointSlots(rig: AnimatedHuman): HumanJointSlots {
  if (rig.joints) return rig.joints
  const elbows = rig.arms.map((arm) => arm.children[1]).filter(Boolean)
  const hands = elbows.map(
    (elbow) => elbow.children.find((child) => child.name.startsWith('hand-')) ?? elbow,
  )
  const feet = rig.knees.map((knee) => knee.children[1]).filter(Boolean)
  return { elbows, hands, knees: rig.knees, feet }
}

export interface HumanAnimationLayer {
  /** Authored facial acting, composed without changing the simulation or body pose. */
  expression?: ExpressionCue
  contact?: import('./humanContact').HumanContact
  presence?: HumanMotion
  motion?: HumanMotion
  /** Final contact constraints run after all pose cross-fades and motion layers. */
  afterMotion?: HumanMotion
  transitionKey?: string
  /** Cross-fade length for this transition; 0 snaps (an attack's first frame). */
  transitionSeconds?: number
  /** Clock that drives the walk cycle instead of wall time, so feet match ground speed. */
  strideClock?: number
}

export interface HumanAnimationFrame {
  seconds: number
  pose: HumanPose
  layer?: HumanAnimationLayer
}

/** Optional authored expression, hair, jewellery or garment motion. */
export interface HumanAnimationChannel {
  beforeFrame?: (frame: HumanAnimationFrame) => void
  afterFrame?: (frame: HumanAnimationFrame) => void
}

export interface HumanAnimationOptions {
  channels?: readonly HumanAnimationChannel[]
}

interface TransformFrame {
  positions: ReturnType<Object3D['position']['clone']>[]
  rotations: Euler[]
}

const TRANSITION_SECONDS = 0.1

function poseClock(pose: HumanPose, seconds: number, layer?: HumanAnimationLayer): number {
  return pose === 'walk' ? (layer?.strideClock ?? seconds) : seconds
}

function animatedParts(rig: AnimatedHuman): Object3D[] {
  const joints = humanJointSlots(rig)
  return [
    rig.figure,
    rig.torso,
    rig.pelvis,
    rig.head,
    ...rig.arms,
    ...joints.elbows,
    ...rig.legs,
    ...rig.knees,
    ...joints.feet,
  ]
}

function frameOf(parts: Object3D[]): TransformFrame {
  return {
    positions: parts.map((part) => part.position.clone()),
    rotations: parts.map((part) => part.rotation.clone()),
  }
}

function blendFrame(parts: Object3D[], from: TransformFrame, amount: number): void {
  parts.forEach((part, index) => {
    part.position.lerpVectors(from.positions[index], part.position, amount)
    part.rotation.set(
      from.rotations[index].x + (part.rotation.x - from.rotations[index].x) * amount,
      from.rotations[index].y + (part.rotation.y - from.rotations[index].y) * amount,
      from.rotations[index].z + (part.rotation.z - from.rotations[index].z) * amount,
    )
  })
}

function wipeTable(
  {
    figure,
    head,
    arm,
    elbow,
  }: { figure: Object3D; head: Object3D; arm: Object3D; elbow: Object3D },
  seconds: number,
): void {
  const sweep = Math.sin(seconds * 4.2)
  figure.rotation.x = 0.28
  head.rotation.x = 0.22
  arm.rotation.set(-0.65 + sweep * 0.12, 0, -0.18 + sweep * 0.28)
  elbow.rotation.x = -0.42
}

/**
 * The pose a body is *built* in, as opposed to the one it is animated through.
 *
 * It lives here rather than in the figure builder because it is the same
 * subject as everything else in this file — where the limbs go — and because
 * `humanAnimation` clones its rest transforms straight off the rig this
 * function has just set. The two are one idea read twice: this puts the body
 * in its pose, that returns it there after every frame.
 */
export function poseHuman(rig: PosedHuman): void {
  const { pose, figure, head, arms, legs, elbows, knees } = rig
  arms.forEach(rememberHang)
  const poses: Record<string, () => void> = {
    guard: () => {
      arms.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.position.set(side * 0.22, 1.31, 0.08)
        arm.rotation.set(-0.78, 0, side * -0.64)
        elbows[index].rotation.x = -1.05
      })
      legs[0].rotation.z = -0.08
      legs[1].rotation.z = 0.08
    },
    brace: () => {
      figure.rotation.x = -0.08
      arms.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.position.set(side * 0.2, 1.28, 0.12)
        arm.rotation.set(-1.05, 0, side * -0.42)
        elbows[index].rotation.x = -0.85
      })
      knees.forEach((knee) => (knee.rotation.x = 0.22))
    },
    attack: () => {
      arms[1].position.set(0.18, 1.3, 0.15)
      arms[1].rotation.set(-1.35, 0, -0.08)
      elbows[1].rotation.x = -0.35
    },
    listen: () => {
      arms[1].rotation.set(0, 0, -2.15)
    },
    search: () => {
      figure.rotation.x = -0.12
      head.rotation.x = 0.22
      knees.forEach((knee) => (knee.rotation.x = 0.18))
    },
    held: () => {
      figure.rotation.z = -0.24
      figure.position.x = 0.12
    },
    fallen: () => {
      figure.rotation.z = 1.3
      figure.position.y = 0.25
      arms[0].rotation.z = 0.7
      arms[1].rotation.z = -0.9
      elbows[0].rotation.x = -0.55
      knees[1].rotation.x = 0.65
    },
    walk: () => {
      arms[0].rotation.x = -0.32
      arms[1].rotation.x = 0.32
      legs[0].rotation.x = 0.2
      legs[1].rotation.x = -0.2
    },
    bow: () => {
      figure.rotation.x = 0.28
      head.rotation.x = -0.16
    },
  }
  const rest = HUMAN_REST_POSES[pose]
  if (rest) {
    rest(rig)
  } else poses[pose]?.()
}

function applyBodyMotion(rig: AnimatedHuman, layer?: HumanAnimationLayer) {
  const motion = layer?.motion ?? layer?.presence
  motion?.(rig)
}

export function humanAnimation(
  rig: AnimatedHuman,
  options: HumanAnimationOptions = {},
): (seconds: number, pose?: HumanPose, layer?: HumanAnimationLayer) => void {
  registerHumanAnimationRig(rig)
  const joints = humanJointSlots(rig)
  if (rig.pose === 'flute') raiseConcertFlute(rig.figure)
  const flute = rig.figure.getObjectByName('signature-flute')
  const fluteBasePosition = flute?.position.clone()
  const fluteBaseRotation = flute?.rotation.clone()
  const figureBasePosition = rig.figure.position.clone()
  const figureBaseRotation = rig.figure.rotation.clone()
  const shoulderBasePosition = rig.arms.map((arm) => arm.position.clone())
  const shoulderBase: Euler[] = rig.arms.map((arm) => arm.rotation.clone())
  const elbowBase: Euler[] = joints.elbows.map((elbow) => elbow.rotation.clone())
  const hipBasePosition = rig.legs.map((leg) => leg.position.clone())
  const hipBase: Euler[] = rig.legs.map((leg) => leg.rotation.clone())
  const kneeBase: Euler[] = rig.knees.map((knee) => knee.rotation.clone())
  const feet = joints.feet
  const footBase = feet.map((foot) => foot?.rotation.clone())
  const headBase = rig.head.rotation.clone()
  const torsoBasePosition = rig.torso.position.clone()
  const torsoBaseRotation = rig.torso.rotation.clone()
  const pelvisBaseX = rig.pelvis.position.x
  const parts = animatedParts(rig)
  const channels = options.channels ?? []
  let displayedPose: string = rig.pose
  let transitionFrom: TransformFrame | null = null
  let transitionStarted = 0
  let transitionSeconds = TRANSITION_SECONDS

  const syncTransition = (seconds: number, pose: HumanPose, layer?: HumanAnimationLayer): void => {
    const transitionKey = layer?.transitionKey
    if (!transitionKey) {
      transitionFrom = null
      displayedPose = pose
      return
    }
    if (transitionKey === displayedPose) return
    transitionSeconds = layer?.transitionSeconds ?? TRANSITION_SECONDS
    transitionFrom = transitionSeconds > 0 ? frameOf(parts) : null
    transitionStarted = seconds
    displayedPose = transitionKey
  }

  const animatePose: Record<string, (seconds: number) => void> = {
    flute: (seconds: number) => {
      const phrase = Math.sin(seconds * 1.15)
      const breath = Math.sin(seconds * 3.7)
      rig.figure.rotation.z = figureBaseRotation.z + phrase * 0.022
      rig.figure.rotation.x = figureBaseRotation.x + Math.sin(seconds * 0.58) * 0.009
      rig.head.rotation.set(
        headBase.x + 0.04 + breath * 0.006,
        headBase.y,
        headBase.z - phrase * 0.018,
      )
      rig.arms.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.rotation.x = shoulderBase[index].x + breath * 0.014
        arm.rotation.z = shoulderBase[index].z + side * phrase * 0.018
        joints.elbows[index].rotation.x =
          elbowBase[index].x + side * Math.sin(seconds * 2.1) * 0.012
      })
      if (flute && fluteBasePosition && fluteBaseRotation) {
        flute.position.copy(fluteBasePosition)
        flute.position.y += breath * 0.004
        flute.rotation.copy(fluteBaseRotation)
        flute.rotation.x += breath * 0.008
        for (let index = 0; index < 6; index++) {
          const key = flute.getObjectByName(`signature-flute-key-${index}`)
          if (key)
            key.position.z =
              0.017 - Math.max(0, Math.sin(seconds * (4.2 + index * 0.31) + index)) * 0.004
        }
      }
    },
    bow: (seconds: number) => {
      const settle = Math.sin(seconds * 2.2) * 0.012
      rig.figure.rotation.x = figureBaseRotation.x + settle
      rig.head.rotation.x = headBase.x - settle * 0.5
    },
    walk: (seconds: number) => {
      stride(rig, { seconds, hips: hipBase.map((hip) => hip.x) })
    },
    guard: (seconds: number) => {
      const rise = Math.sin(seconds * 2.4) * 0.035
      rig.arms.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.position.set(side * 0.22, 1.31, 0.08)
        arm.rotation.set(-0.78 + side * rise, 0, side * -0.64)
        joints.elbows[index].rotation.x = -1.05
      })
      rig.legs[0].rotation.z = -0.08
      rig.legs[1].rotation.z = 0.08
    },
    brace: (seconds: number) => {
      rig.figure.rotation.x = -0.08 + Math.sin(seconds * 7) * 0.008
      rig.arms.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.position.set(side * 0.2, 1.28, 0.12)
        arm.rotation.set(-1.05, 0, side * -0.42)
        joints.elbows[index].rotation.x = -0.85
      })
      rig.knees.forEach((knee) => (knee.rotation.x = 0.22))
    },
    listen: (seconds: number) => {
      rig.arms[1].rotation.set(0, 0, -2.15)
      rig.head.rotation.y = headBase.y + Math.sin(seconds * 0.65) * 0.28
    },
    'wipe-table': (seconds: number) =>
      wipeTable(
        { figure: rig.figure, head: rig.head, arm: rig.arms[1], elbow: joints.elbows[1] },
        seconds,
      ),
    search: () => {
      rig.figure.rotation.x = -0.12
      rig.head.rotation.x = 0.22
      rig.knees.forEach((knee) => (knee.rotation.x = 0.18))
    },
    attack: (seconds: number) => {
      rig.arms[1].position.set(0.18, 1.3, 0.15)
      rig.arms[1].rotation.set(-1.35 + Math.sin(seconds * 3.4) * 0.08, 0, -0.08)
      joints.elbows[1].rotation.x = -0.35
    },
    held: (seconds: number) => {
      rig.figure.rotation.z = -0.24
      rig.figure.position.x = 0.12 + Math.sin(seconds * 8) * 0.008
    },
    fallen: () => {
      rig.figure.rotation.z = 1.3
      rig.figure.position.y = 0.25
      rig.arms[0].rotation.z = 0.7
      rig.arms[1].rotation.z = -0.9
      joints.elbows[0].rotation.x = -0.55
      rig.knees[1].rotation.x = 0.65
    },
  }

  return (seconds: number, pose = rig.pose, layer?: HumanAnimationLayer) => {
    setFrameExpression(rig.figure, layer)
    const frame = { seconds, pose, ...(layer ? { layer } : {}) }
    channels.forEach((channel) => channel.beforeFrame?.(frame))
    rig.arms.forEach(rememberHumanReach)
    rig.legs.forEach(rememberHumanReach)
    syncTransition(seconds, pose, layer)
    rig.figure.position.copy(figureBasePosition)
    rig.figure.rotation.copy(figureBaseRotation)
    rig.arms.forEach((arm, index) => {
      arm.position.copy(shoulderBasePosition[index])
      arm.rotation.copy(shoulderBase[index])
      joints.elbows[index].rotation.copy(elbowBase[index])
    })
    rig.legs.forEach((leg, index) => {
      leg.position.copy(hipBasePosition[index])
      leg.rotation.copy(hipBase[index])
      rig.knees[index].rotation.copy(kneeBase[index])
      if (feet[index] && footBase[index]) feet[index].rotation.copy(footBase[index])
    })

    const breath = Math.sin(seconds * 1.7) * 0.008
    // Each take is evaluated at its own time, including renders and timeline seeks.
    rig.torso.position.copy(torsoBasePosition)
    rig.torso.position.y += breath
    rig.torso.rotation.copy(torsoBaseRotation)
    rig.head.rotation.set(headBase.x, headBase.y + Math.sin(seconds * 0.37) * 0.08, headBase.z)
    rig.pelvis.position.x = pelvisBaseX + Math.sin(seconds * 0.8) * 0.012

    animatePose[pose]?.(poseClock(pose, seconds, layer))

    applyBodyMotion(rig, layer)
    if (transitionFrom) {
      const amount = Math.min(1, Math.max(0, (seconds - transitionStarted) / transitionSeconds))
      blendFrame(parts, transitionFrom, amount * amount * (3 - 2 * amount))
      if (amount === 1) transitionFrom = null
    }
    layer?.afterMotion?.(rig)
    channels.forEach((channel) => channel.afterFrame?.(frame))
  }
}
