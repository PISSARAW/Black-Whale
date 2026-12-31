import { combatPattern, type Footwork, type GuardLine } from './combatPatterns'
import { fighterMovementBible } from './fighterMovementBible'
import {
  addPoses,
  lerpPose,
  pickJoints,
  scalePose,
  UPPER_JOINTS,
  type FightPose,
} from './fightPose'
import { stepPosition } from './contactStep'
import type { PhaseFrames } from './keyPoseTimeline'
import type { ArcadeFighter } from './types'

type Arm = [lift: number, bend: number, width: number]
function arms([front, elbow, open]: Arm, [back, fold, tuck]: Arm, turn: number): FightPose {
  return {
    chest: [0.08, turn, 0.045],
    leadShoulder: [-front, 0.07, open],
    leadElbow: [-elbow, -0.12, 0.06],
    rearShoulder: [-back, 0.16, -tuck],
    rearElbow: [-fold, 0.22, -0.05],
    leadWrist: [-0.06, 0.13, 1.14],
    rearWrist: [0.12, 0.08, -1.23],
  }
}

const LINES: Record<GuardLine, FightPose> = {
  reach: arms([1.76, 0.64, 0.17], [0.83, 2.1, 0.32], -0.46),
  shell: arms([1.12, 1.96, 0.24], [1.02, 2.14, 0.23], -0.19),
  draw: arms([1.38, 1.16, 0.34], [0.18, 1.62, 0.47], -0.62),
  palm: arms([1.48, 1.12, 0.16], [0.68, 1.7, 0.19], -0.34),
  blade: arms([0.85, 0.5, 0.28], [0.88, 1.82, 0.32], -0.57),
  loose: arms([1.02, 1.34, 0.38], [0.33, 1.05, 0.36], -0.36),
  cross: arms([0.68, 1.89, 0.07], [1.24, 0.81, 0.36], -0.16),
  box: arms([1.32, 1.57, 0.23], [0.86, 2.22, 0.25], -0.48),
}

const LOAD: Record<Footwork, FightPose> = {
  press: {
    body: [0.13, 0, 0],
    chest: [0, 0.27, 0.07],
    rearHip: [0.2, 0, 0],
    rearShoulder: [0.27, 0, -0.21],
  },
  plant: {
    pelvis: [0, -0.14, 0],
    chest: [0.08, 0.31, 0],
    leadElbow: [-0.38, 0, 0],
    rearKnee: [0.17, 0, 0],
  },
  slip: {
    body: [-0.1, 0.12, -0.07],
    chest: [0, -0.24, -0.13],
    head: [0.1, 0.1, 0],
    rearElbow: [-0.34, 0, 0],
  },
  spring: {
    body: [0.12, 0, 0],
    chest: [-0.15, 0.22, 0],
    leadHip: [-0.3, 0, 0],
    leadKnee: [0.37, 0, 0],
    rearKnee: [0.27, 0, 0],
  },
  check: {
    chest: [0, -0.33, 0.06],
    leadShoulder: [-0.28, 0, 0.14],
    leadElbow: [0.31, 0, 0],
    rearHip: [-0.13, 0, 0],
  },
}

function activeLine(fighter: ArcadeFighter) {
  if (fighter.pose !== 'idle' && fighter.pose !== 'walk') return false
  if (fighter.crouching || fighter.blocking || fighter.motion?.dash) return false
  // Keep the authored book grip and relaxed arms when no technique is in progress.
  if (fighter.id === 'chrollo') return false
  return !['phinks', 'franklin', 'halkenburg', 'padaille'].includes(fighter.id)
}

export function combatGuard(fighter: ArcadeFighter, stance: FightPose, seconds: number): FightPose {
  const pattern = combatPattern(fighter.id)
  if (!pattern || !activeLine(fighter)) return stance
  const style = fighterMovementBible(fighter.id)
  const low = style.centre === 'low'
  const lean = low ? 0.16 : style.centre === 'back' ? -0.035 : 0.085
  const beat = seconds * Math.PI * 2 * (0.37 + 3.4 / pattern.beat)
  const bounce = 0.5 - 0.5 * Math.cos(beat)
  const weight = style.step === 'skip' ? 0.15 : style.step === 'glide' ? 0.035 : 0.075
  const dip = bounce * weight
  const target: FightPose = {
    ...stance,
    ...LINES[pattern.guard],
    chest: [lean, LINES[pattern.guard].chest![1], 0.045],
    head: [-lean * 0.72, 0.12, 0.02],
  }
  const posed = lerpPose(stance, target, fighter.pose === 'walk' ? 0.42 : 0.82)
  const shift = Math.sin(beat) * 0.32 * style.exaggeration
  return addPoses(posed, scalePose(pickJoints(LOAD[pattern.footwork], UPPER_JOINTS), shift), {
    leadShoulder: [-dip, 0, 0],
    rearElbow: [Math.sin(beat * 0.5) * 0.08, 0, 0],
  })
}

// The anticipation releases before the first active frame. The rig's native
// contact keys, hand anchors, weapon reach and hit boxes stay synchronized.
export function strokeWeight(
  fighter: ArcadeFighter,
  frame: number,
  frames: PhaseFrames,
): FightPose {
  const attack = fighter.attack
  const style = combatPattern(fighter.id)
  if (!style || !attack || fighter.y > 0 || attack.variant !== 'standing') return {}
  if (attack.kind !== 'light' && attack.kind !== 'heavy') return {}
  const force = attack.kind === 'heavy' ? 1 : 0.56
  if (frame < frames.startup) {
    const t = frame / frames.startup
    const load = Math.sin(Math.PI * t ** (style.beat / 7))
    return scalePose(LOAD[style.footwork], load * force)
  }
  const progress = (frame - frames.startup - frames.active) / frames.recovery
  return attack.confirmedHit ? returnStep(style.footwork, progress, force) : {}
}

function returnStep(footwork: Footwork, t: number, force: number): FightPose {
  if (t <= 0 || t >= 1) return {}
  const roll = Math.sin(Math.PI * t) * force
  const travel = stepPosition(footwork, t) * roll
  return {
    body: [travel * 0.1, 0, 0],
    leadHip: [-travel * 0.26, 0, 0],
    leadKnee: [roll * 0.14, 0, 0],
    rearHip: [travel * 0.21, 0, 0],
    rearKnee: [roll * 0.12, 0, 0],
    chest: [0, -travel * 0.18, 0],
  }
}
