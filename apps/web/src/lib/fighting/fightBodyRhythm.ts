import { combatGuard } from './combatPosture'
import { fighterMovementBible } from './fighterMovementBible'
import { addPoses, scalePose, type FightPose } from './fightPose'
import type { ArcadeFighter } from './types'

const pitch = { upright: 0, back: -0.07, low: 0.095, forward: 0.065 }
const lift = { high: -0.16, mid: -0.045, low: 0.09, extended: -0.1 }
const beat = { fluid: 0.82, measured: 0.68, explosive: 1.32, heavy: 0.56, staccato: 1.55 }
const roll = { glide: 0.018, box: 0.07, creep: 0.052, march: 0.038, skip: 0.085 }
const release = { elastic: 0.85, crisp: 0.69, deliberate: 1.28 }

/** Public health only. Never expose a hidden aura reserve through breathing. */
function strain(fighter: ArcadeFighter) {
  return Math.max(0, 1 - fighter.health / Math.max(1, fighter.maxHealth)) ** 2
}
export function readyRhythm(fighter: ArcadeFighter, standing: FightPose, seconds: number) {
  const style = fighterMovementBible(fighter.id)
  if (!style) return standing
  const effort = strain(fighter)
  const breath = Math.sin(seconds * Math.PI * beat[style.tempo] * (1 + effort * 0.65))
  const settle = effort * (0.1 + 0.045 * breath) * style.weight
  const lean = pitch[style.centre] * style.commitment
  return addPoses(combatGuard(fighter, standing, seconds), {
    chest: [lean + settle, 0, style.exaggeration * breath * 0.015],
    head: [-lean * 0.7 + settle * 0.38, 0, 0],
    rearShoulder: [settle * 0.9, 0, 0],
    leadShoulder: [settle * 0.6, 0, 0],
  })
}

export function personalGuard(fighter: ArcadeFighter): FightPose {
  const style = fighterMovementBible(fighter.id)
  const height = lift[style.guard] * style.exaggeration
  return {
    leadShoulder: [height, 0, 0],
    rearShoulder: [height * 0.72, 0, 0],
    leadElbow: [style.guard === 'extended' ? 0.18 : -0.06 * style.weight, 0, 0],
    chest: [0, 0.07 * style.commitment, 0],
  }
}

export function strideRhythm(fighter: ArcadeFighter, phase: number): FightPose {
  const style = fighterMovementBible(fighter.id)
  const swing = roll[style.step] * style.locomotion * (1 - strain(fighter) * 0.4)
  const weight = Math.sin(phase) + 0.22 * Math.sin(2 * phase) * beat[style.tempo]
  return scalePose(
    {
      pelvis: [0, 0.55, 0],
      chest: [0, -0.75, 0.42],
      leadShoulder: [1, 0, 0],
      rearShoulder: [-1, 0, 0],
    },
    swing * weight,
  )
}

/** Re-time the middle of recovery only, keeping both endpoints exact. */
export function personalRecovery(fighter: ArcadeFighter, t: number) {
  const style = fighterMovementBible(fighter.id)
  const u = Math.max(0, Math.min(1, t))
  const delay = release[style.recovery] * (1 + 0.3 * strain(fighter))
  return u ** delay
}
