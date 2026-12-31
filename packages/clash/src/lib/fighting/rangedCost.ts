import { hasBodyguardFirearm } from './bodyguardFirearms'
import { princeSidearmId } from './princeSidearm'
import { moveForSlot } from './moveCatalogue'
import type { FighterId } from './types'

export const RANGED_AURA_COST = 12

export function rangedAuraCost(id: FighterId): number {
  if (hasBodyguardFirearm(id) || princeSidearmId(id)) return 0
  if (id === 'bonolenov') return 55
  if (id === 'machi') return moveForSlot(id, 'forwardSpecial')!.auraCost
  if (['benjamin', 'theta', 'camilla', 'hinrigh', 'musse'].includes(id)) return 0
  return id === 'leorio' ? moveForSlot(id, 'neutralSpecial')!.auraCost : RANGED_AURA_COST
}
