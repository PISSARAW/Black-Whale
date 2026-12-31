import { canAct } from './fightActorState'
import type { FightSide, FightState } from './types'

export function dolphinLenderReady(state: FightState, side: FightSide): boolean {
  const caster = state[side]
  const chain = caster.kurapika
  if (!chain) return false
  const held = chain.held
  return Boolean(
    held?.loaded &&
    !held.used &&
    !caster.dolphinLoan &&
    !chain.dolphinLoans?.length &&
    chain!.emperorTime &&
    canAct(caster) &&
    !caster.attack,
  )
}
