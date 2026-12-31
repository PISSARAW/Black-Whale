import { chainAbilitySealed } from './chainOwnership'
import type { FightSide, FightState } from './types'
import { camillaHatsu } from './hatsu/camilla'
import type { FighterHatsu } from './hatsu/contract'

const deathHooks: Partial<Record<FighterHatsu['id'], FighterHatsu>> = { camilla: camillaHatsu }

/**
 * An attributed attack or effect killed `victimSide`. Returns the state rewritten by the victim's
 * conditional Nen, or `null` when nothing wakes and the KO stands.
 */
export function resolveDeathHatsu(
  state: FightState,
  killerSide: FightSide,
  victimSide: FightSide,
): FightState | null {
  const victim = state[victimSide]
  if (victim.halkForeignMind) return null
  const hatsu = deathHooks[victim.id]
  if (!hatsu) return null
  const deathMoveId = hatsu.stealableOutsideDuel?.id
  if (victim.hatsuEffects.hatsuStolen > 0 || chainAbilitySealed(victim, deathMoveId)) return null
  return hatsu.onDeath?.({ state, victimSide, killerSide }) ?? null
}
