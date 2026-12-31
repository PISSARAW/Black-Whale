import { BATTLE_MOVES } from './battleCantabileTypes'
import type { ArcadeFighter } from './types'
import type { AttackFrameData } from './frameData'

export function halkenburgArrowUtility(fighter: ArcadeFighter): boolean {
  return fighter.attack?.kind === 'special' && fighter.attack.hatsuSource === 'halkenburg'
}

export function benjaminRangedData(data: AttackFrameData, fighter: ArcadeFighter): AttackFrameData {
  if (fighter.id !== 'benjamin' || fighter.attack?.kind !== 'ranged') return data
  return { ...data, active: 13, recovery: 22, cancelEnd: data.startup + 13 + 22 }
}

export function battleUtilityAttack(fighter: ArcadeFighter): boolean {
  return fighter.attack?.hatsuSource === 'bonolenov' && fighter.attack.moveId !== BATTLE_MOVES.spear
}
