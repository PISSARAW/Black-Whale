import { chrolloCopiedMove } from './chrolloBook'
import type { ArcadeFighter } from './types'
import type { HisokaTechnique } from './hisokaTechnique'

/** Skill Hunter replays the attachment, never an unrelated Hisoka move. */
export function hisokaTechnique(fighter: ArcadeFighter, moveId?: string): HisokaTechnique | null {
  if (fighter.id === 'chrollo')
    return nativeHisokaTechnique(chrolloCopiedMove(fighter, moveId) ?? '')
  return fighter.id === 'hisoka' ? nativeHisokaTechnique(moveId) : null
}

function nativeHisokaTechnique(moveId?: string): HisokaTechnique | null {
  switch (moveId) {
    case undefined:
    case 'hisoka:neutralSpecial':
      return 'attach'
    case 'hisoka:forwardSpecial':
      return 'recall'
    case 'hisoka:backSpecial':
      return 'rebound'
    case 'hisoka:downSpecial':
      return 'texture'
    case 'hisoka:finisher':
      return 'finish'
    default:
      return null
  }
}

export function hisokaUtilityMove(fighter: ArcadeFighter): boolean {
  if (fighter.attack?.kind !== 'special') return false
  const technique = hisokaTechnique(fighter, fighter.attack.moveId)
  return technique === 'recall' || technique === 'rebound' || technique === 'texture'
}
