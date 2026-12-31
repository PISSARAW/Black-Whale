import { physicalCombatProfileFor } from './physicalCombatProfiles'
import type { ArcadeFighter } from './types'

export const SWAY_UPPER_SHIFT = 1.4

/** Horizontal pullback applied to the upper hurtbox during an active Back Sway. */
export function swayUpperShift(fighter: ArcadeFighter): number {
  const shift = SWAY_UPPER_SHIFT * (physicalCombatProfileFor(fighter)?.sway ?? 1)
  return (fighter.swayFrames ?? 0) > 0 ? shift : 0
}
