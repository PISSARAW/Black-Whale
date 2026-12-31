import { voluntaryNenAvailable } from './nenAccess'
import { chrolloHasActivePage } from './chrolloBook'
import { hatsuSourceFor } from './hatsuAvailability'
import type { AttackFrameData } from './frameData'
import type { ArcadeFighter, AttackKind } from './types'

export const CYCLOTRON_PUNCH = 'phinks:finisher'

/** Step-in of a combo release (phinksComboRelease.ts): covers the carry of the blow it cancels. */
export const CYCLOTRON_COMBO_LUNGE = 4

export function cyclotronNenActive(fighter: ArcadeFighter): boolean {
  return voluntaryNenAvailable(fighter, { requireReserve: true }) && cyclotronOwned(fighter)
}

function cyclotronOwned(fighter: ArcadeFighter): boolean {
  if (fighter.kurapika?.held?.used && fighter.kurapika.held.source === 'phinks') return true
  if (fighter.id === 'chrollo') return chrolloHasActivePage(fighter, 'phinks')
  return hatsuSourceFor(fighter) === 'phinks'
}

/** While winding, only ordinary blows and the release may start; never a throw or a technique. */
export function cyclotronAllowsAttack(
  fighter: ArcadeFighter,
  kind: AttackKind,
  attack?: { variant?: string; moveId?: string },
): boolean {
  if (!fighter.cyclotronWindup || attack?.moveId === CYCLOTRON_PUNCH) return true
  return (kind === 'light' || kind === 'heavy') && attack?.variant !== 'throw'
}

export function cyclotronBusy(fighter: ArcadeFighter): boolean {
  return Boolean(
    fighter.cyclotronWindup ||
    fighter.hatsuEffects.cyclotronTurns ||
    fighter.attack?.cyclotronTurns,
  )
}

/** Only this attack's captured charge changes this fist's frame data. Never a global buff. */
export function cyclotronAttackData(
  data: AttackFrameData,
  fighter: ArcadeFighter,
): AttackFrameData {
  const turns = fighter.attack?.cyclotronTurns ?? 0
  if (turns <= 0 || fighter.attack?.kind !== 'special' || !cyclotronNenActive(fighter)) return data
  return {
    ...data,
    startup: 14,
    active: 5,
    recovery: 24,
    damage: Math.round(18 * (1 + turns * 0.25)),
    hitstun: 25,
    blockstun: 14,
    hitstop: 8,
    knockback: 5,
    lunge: fighter.attack?.accel ? CYCLOTRON_COMBO_LUNGE : 0,
    targetZone: 'torso',
    auraZone: 'hands',
    cancelEnd: 0,
    box: { left: 0, right: 12, bottom: 3, top: 11 },
  }
}
