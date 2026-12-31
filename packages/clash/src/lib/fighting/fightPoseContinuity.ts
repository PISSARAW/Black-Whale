import { windUp } from './fightKineticChain'
import {
  addPoses,
  lerpPose,
  pickJoints,
  scalePose,
  type BodyPlan,
  type FightPose,
} from './fightPose'
import { pursuitLoad } from './pursuitMotion'
import { beginPoseTransition, type PoseMemory } from './fightPoseMemory'
import { COMBO_LINK_SECONDS, type AttackFlowFrame } from './fightAttackFlow'
import { linkedStrikePose } from './fightComboTransfer'
import { contactPostureFrom, withContactPosture } from './fightContactPosture'

const LUNGE_JOINTS = [
  'root',
  'leadHip',
  'leadKnee',
  'leadFoot',
  'rearHip',
  'rearKnee',
  'rearFoot',
] as const

interface Momentum {
  pose: PoseMemory
  velocity: FightPose
  outgoing: FightPose
  seconds: number
  token: string
  posture?: FightPose
  settled?: FightPose
}

/** Scene-owned, rather than rig-owned: changing Nen geometry cannot erase the outgoing gesture. */
export function createFightPoseContinuity() {
  const state: Momentum = {
    pose: { key: '', from: {}, since: 0, last: {} },
    velocity: {},
    outgoing: {},
    seconds: 0,
    token: '',
  }
  const draw = (plan: BodyPlan, seconds: number): FightPose => {
    const token = flowToken(plan)
    if (token && token === state.token) return state.pose.last
    const memory = state.pose
    if (!memory.key) {
      memory.key = plan.key
      memory.last = plan.pose
      memory.since = -Infinity
    }
    const restarted =
      plan.attackFlow && memory.attack && plan.attackFlow.frame < memory.attack.frame
    if (plan.key !== memory.key || restarted) {
      if (state.settled) memory.last = state.settled
      state.settled = undefined
      state.outgoing = state.velocity
      beginPoseTransition(memory, plan, seconds)
      state.posture = contactPostureFrom(memory.from, plan)
    }
    memory.attack = plan.attackFlow
    const drawn = drawFlow(state, withContactPosture(plan, state.posture), seconds)
    // A second view rendered at the same instant must not erase the outgoing tangent.
    if (seconds > state.seconds) {
      const dt = Math.min(3, Math.max(0.25, (seconds - state.seconds) * 60))
      state.velocity = difference(drawn, memory.last, dt)
    }
    memory.last = drawn
    state.seconds = seconds
    state.token = token
    return drawn
  }
  return Object.assign(draw, {
    observe: (pose: FightPose) => {
      // Floor/support offsets are constraints, not authored root travel. Feeding
      // them into the next plan applies the same pelvis correction a second time.
      state.settled = { ...state.pose.last, ...pose, root: state.pose.last.root }
    },
  })
}

function flowToken(plan: BodyPlan): string {
  const frame = plan.attackFlow?.frame ?? plan.reactionFrame
  return frame === undefined ? '' : `${plan.key}:${frame}`
}

function drawFlow(state: Momentum, plan: BodyPlan, seconds: number): FightPose {
  const memory = state.pose,
    attack = plan.attackFlow
  if (attack?.contact && attack.frame < attack.startup) {
    const progress = attack.frame / attack.startup
    const pose = drawStartup(state, { ...attack, contact: attack.contact })
    return attack.pursuit
      ? pursuitLoad(pose, attack.pursuit, { progress, native: plan.pose })
      : pose
  }
  if (attack) return followNativeKeys(state, plan.pose, attack)
  if (plan.reactionFrame !== undefined) {
    const enter = 0.72 + 0.28 * Math.min(1, plan.reactionFrame / 2)
    return lerpPose(memory.from, plan.pose, enter)
  }
  if (plan.key === 'landing') return absorbLanding(memory, plan, seconds)
  const blend = memory.link ? Math.max(COMBO_LINK_SECONDS, plan.blend) : plan.blend
  const duration = Math.max(1, blend * 60)
  const progress = Math.min(1, Math.max(0, ((seconds - memory.since) * 60) / duration))
  return hermite({ from: memory.from, to: plan.pose, velocity: state.outgoing, duration, progress })
}

/** Air and special timelines may not have a sampled contact. Preserve their keys
 * after a short hand-off, and never smooth past the start of the active window. */
function followNativeKeys(state: Momentum, pose: FightPose, attack: AttackFlowFrame) {
  const frames = Math.min(4, attack.startup)
  if (!state.pose.chained || attack.frame >= frames) return pose
  if (attack.frame === 0) return state.pose.from
  const p = attack.frame / frames
  return hermite({
    from: state.pose.from,
    to: pose,
    velocity: state.outgoing,
    duration: frames,
    progress: p,
  })
}

function drawStartup(state: Momentum, attack: AttackFlowFrame & { contact: FightPose }): FightPose {
  const input = {
    from: state.pose.from,
    contact: attack.contact,
    velocity: state.outgoing,
    load: state.pose.bridge ?? {},
    transfer: attack.transfer,
    frames: attack.startup,
    progress: attack.frame / attack.startup,
    loadAt: attack.loadAt,
  }
  if (state.pose.chained) return linkedStrikePose(input)
  const pose = windUp(physicalComboCurve(input), attack.transfer, input.progress)
  if (!attack.lunge) return pose
  // The legs begin their drive early while the upper body keeps its own preparation beat.
  const legs = windUp(
    physicalComboCurve({ ...input, loadAt: 0.16 }),
    attack.transfer,
    input.progress,
  )
  return { ...pose, ...pickJoints(legs, LUNGE_JOINTS) }
}

interface Curve {
  from: FightPose
  contact: FightPose
  velocity: FightPose
  load: FightPose
  frames: number
  progress: number
  loadAt?: number
}

/** Preserve the outgoing tangent and the exact contact; anticipation has zero endpoint derivative. */
export function physicalComboCurve(curve: Curve): FightPose {
  const p = Math.min(1, Math.max(0, curve.progress))
  if (curve.frames > 4) return loadedStrike(curve, p)
  const body = hermite({
    from: curve.from,
    to: curve.contact,
    velocity: curve.velocity,
    duration: curve.frames,
    progress: p,
  })
  const anticipation = 16 * p * p * (1 - p) ** 2 * Math.min(0.65, curve.frames / 16)
  return addPoses(body, scalePose(curve.load, anticipation))
}

function loadedStrike(curve: Curve, progress: number): FightPose {
  const load = addPoses(lerpPose(curve.from, curve.contact, 0.18), scalePose(curve.load, 0.85))
  const loadAt = curve.loadAt ?? 0.55
  if (progress < loadAt)
    return hermite({
      from: curve.from,
      to: load,
      velocity: curve.velocity,
      duration: curve.frames * loadAt,
      progress: progress / loadAt,
    })
  return hermite({
    from: load,
    to: curve.contact,
    velocity: {},
    duration: curve.frames * (1 - loadAt),
    progress: (progress - loadAt) / (1 - loadAt),
  })
}

function hermite(input: {
  from: FightPose
  to: FightPose
  velocity: FightPose
  duration: number
  progress: number
  loadAt?: number
}): FightPose {
  const { from, to, velocity, duration, progress: p } = input
  if (p >= 1) return to
  const result = lerpPose(from, to, p * p * (3 - 2 * p))
  const tangent = p * (1 - p) ** 2 * Math.min(6, duration)
  return addPoses(result, scalePose(velocity, tangent))
}

function difference(next: FightPose, prior: FightPose, dt: number): FightPose {
  const result: FightPose = {}
  for (const joint of Object.keys(next) as Array<keyof FightPose>) {
    const a = next[joint]!,
      b = prior[joint] ?? [0, 0, 0]
    const cap = joint === 'root' ? 0.025 : 0.3
    result[joint] = a.map((value, axis) =>
      Math.max(-cap, Math.min(cap, (value - b[axis]) / dt)),
    ) as [number, number, number]
  }
  return result
}

// On touchdown the legs take the load before the upper body catches up.
// Leaving the full jump pose on the first planted frame makes the avatar pop.
function absorbLanding(memory: PoseMemory, plan: BodyPlan, seconds: number): FightPose {
  const elapsed = Math.max(0, (seconds - memory.since) * 60)
  if (elapsed >= 2) return plan.pose
  const legs = lerpPose(memory.from, plan.pose, Math.min(1, 0.75 + elapsed * 0.25))
  const upper = lerpPose(memory.from, plan.pose, 1 - 0.65 * (1 - elapsed / 2) ** 2)
  return { ...upper, ...pickJoints(legs, [...LUNGE_JOINTS, 'pelvis']) }
}
