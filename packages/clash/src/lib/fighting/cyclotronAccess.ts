import { hatsuSourceFor } from './hatsuAvailability'
import { CHROLLO_SECONDARY } from './chrolloBook'
import { CYCLOTRON_ROTATION_AURA, cyclotronPunchReady } from './phinksCyclotron'
import { CYCLOTRON_PUNCH, cyclotronNenActive } from './cyclotronRules'
import { cyclotronComboRelease } from './phinksComboRelease'
import type { ArcadeFighter } from './types'

export function cyclotronIntent(fighter: ArcadeFighter, moveId?: string): 'wind' | 'punch' | null {
  if (hatsuSourceFor(fighter, moveId) !== 'phinks') return null
  if (fighter.id === 'chrollo')
    return moveId === CHROLLO_SECONDARY || fighter.hatsuEffects.cyclotronTurns > 0
      ? 'punch'
      : 'wind'
  return moveId === CYCLOTRON_PUNCH ? 'punch' : 'wind'
}

/** Readiness must bypass the generic 40-aura cast: full turns already paid their own cost. */
export function cyclotronMoveResources(fighter: ArcadeFighter, moveId: string): boolean | null {
  const intent = cyclotronIntent(fighter, moveId)
  if (!intent) return null
  if (intent === 'punch') return cyclotronPunchReady(fighter) || cyclotronComboRelease(fighter)
  return (
    cyclotronNenActive(fighter) &&
    (Boolean(fighter.cyclotronWindup) || fighter.aura >= CYCLOTRON_ROTATION_AURA)
  )
}
