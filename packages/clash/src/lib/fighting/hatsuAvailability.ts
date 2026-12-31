import { illumiBodyFree } from './illumiState'
import { voluntaryNenAvailable } from './nenAccess'
import { predatorNenLocked } from './predatorSeal'
import { isErigeronAction } from './billSupport'
import { chainAbilitySealed } from './chainOwnership'
import type { ArcadeFighter, FighterId } from './types'
import { hatsuTraits } from './hatsu/traits'

/** Legacy fallback only; identified moves and copied pages pay their actual tuned cost. */
export const FIGHT_HATSU_AURA_COST = 40

export function canUseFightHatsu(fighter: ArcadeFighter): boolean {
  if (!illumiBodyFree(fighter)) return false
  if (predatorNenLocked(fighter)) return false
  if (isErigeronAction(fighter, 'special', `${fighter.id}:neutralSpecial`)) return false
  return fighter.aura >= FIGHT_HATSU_AURA_COST && voluntaryNenAvailable(fighter)
}

/**
 * `null` when no Hatsu acts: a martial-only fighter, or one whose ability is held
 * in Chrollo's book. Their techniques remain Ren-charged strikes.
 */
export function hatsuSourceFor(fighter: ArcadeFighter, moveId?: string): FighterId | null {
  if (fighter.halkForeignMind || fighter.halkSoulSleep) return null
  if (predatorNenLocked(fighter)) return null
  if (chainAbilitySealed(fighter, moveId)) return null
  const hatsu = hatsuTraits(fighter.id)
  if (hatsu.martialOnly || fighter.hatsuEffects.hatsuStolen > 0) return null
  return hatsu.sourceFor ? hatsu.sourceFor(fighter, moveId) : fighter.id
}
