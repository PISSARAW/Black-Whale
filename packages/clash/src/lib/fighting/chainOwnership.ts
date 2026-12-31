import { chainAbilityGroup } from './chainAbilityGroup'
import { outsideDuelAbility } from './outsideDuelAbility'
import type { ArcadeFighter } from './types'
import type { KurapikaState } from './kurapika'

export function createKurapika(): KurapikaState {
  return {
    emperorTime: false,
    lifespanFrames: 0,
    continuousFrames: 0,
    blackoutFrames: 0,
    held: null,
  }
}

export function chainAbilitySealed(fighter: ArcadeFighter, moveId?: string): boolean {
  const selected = moveId ?? `${fighter.id}:neutralSpecial`
  if (borrowedChainChannel(fighter, selected)) return false
  if (
    fighter.skillHunterStolen?.some(
      (entry) => chainAbilityGroup(entry.moveId) === chainAbilityGroup(selected),
    )
  )
    return true
  const stolen = fighter.stolenChainAbility
  if (!stolen) return false
  if (outsideDuelAbility(stolen.moveId)) return selected === stolen.moveId
  if (!/:(neutralSpecial|forwardSpecial|downSpecial|backSpecial|finisher)$/.test(selected))
    return false
  return chainAbilityGroup(stolen.moveId) === chainAbilityGroup(selected)
}

function borrowedChainChannel(fighter: ArcadeFighter, selected: string): boolean {
  const held = fighter.kurapika?.held
  return Boolean(
    fighter.dolphinExecution &&
    held &&
    chainAbilityGroup(held.moveId) === chainAbilityGroup(selected),
  )
}
