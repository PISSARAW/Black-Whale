import { voiceOutputFactor } from './blackVoiceRecovery'
import { isBiscuitTrueForm } from './biscuitForm'
import type { ArcadeFighter } from './types'

export function hatsuDamageFactor(fighter: ArcadeFighter): number {
  const transformed = isBiscuitTrueForm(fighter) ? 1.35 : 1
  const coins = 1 + fighter.hatsuEffects.coinCharges * 0.1
  const completion = completionDamageFactor(fighter)
  return transformed * coins * completion * voiceOutputFactor(fighter)
}

function completionDamageFactor(fighter: ArcadeFighter): number {
  const synthesis = fighter.hatsuEffects.synthesisFrames > 0 ? 1.12 : 1
  return synthesis
}

export function hatsuDefenceFactor(fighter: ArcadeFighter): number {
  const transformed = isBiscuitTrueForm(fighter) ? 0.68 : 1
  const smoked = fighter.hatsuEffects.smokeFrames > 0 ? 1.1 : 1
  const coins = Math.max(0.76, 1 - fighter.hatsuEffects.coinCharges * 0.08)
  const completion = completionDefenceFactor(fighter)
  return transformed * smoked * coins * completion
}

function completionDefenceFactor(fighter: ArcadeFighter): number {
  const curse = fighter.hatsuEffects.gidalCurseFrames > 0 ? 1.25 : 1
  const eyes = fighter.hatsuEffects.eyeWogFrames > 0 ? 1.1 : 1
  const synthesis = fighter.hatsuEffects.synthesisFrames > 0 ? 0.88 : 1
  return curse * eyes * synthesis
}

export function hatsuAvoidsImpact(fighter: ArcadeFighter): boolean {
  return AVOIDANCE_KEYS.some((key) => fighter.hatsuEffects[key] > 0)
}

export function consumeHatsuAvoidance(fighter: ArcadeFighter): ArcadeFighter {
  if (fighter.hatsuEffects.isolationFrames > 0) {
    return {
      ...fighter,
      hatsuEffects: { ...fighter.hatsuEffects, isolationFrames: 0 },
    }
  }
  return consumeStandardAvoidance(fighter)
}

type AvoidanceKey = 'isolationFrames' | 'teleportDodges' | 'wormDodges' | 'kachoGuards'

const AVOIDANCE_KEYS: readonly AvoidanceKey[] = [
  'isolationFrames',
  'teleportDodges',
  'wormDodges',
  'kachoGuards',
]

/** Keys `consumeHatsuAvoidance` spends with their own rule; the rest lose one charge. */
const SPECIAL_AVOIDANCE_KEYS: readonly AvoidanceKey[] = ['isolationFrames']

const STANDARD_AVOIDANCE_KEYS = AVOIDANCE_KEYS.filter(
  (key) => !SPECIAL_AVOIDANCE_KEYS.includes(key),
)

function consumeStandardAvoidance(fighter: ArcadeFighter): ArcadeFighter {
  const key = STANDARD_AVOIDANCE_KEYS.find((candidate) => fighter.hatsuEffects[candidate] > 0)
  if (!key) return fighter
  return {
    ...fighter,
    hatsuEffects: { ...fighter.hatsuEffects, [key]: fighter.hatsuEffects[key] - 1 },
  }
}
