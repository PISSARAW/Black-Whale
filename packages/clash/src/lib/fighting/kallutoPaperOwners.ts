import type { DolphinBodyRef } from './dolphinLoanTypes'
import type { PaperDoll } from './kallutoPaperTypes'
import type { ArcadeFighter, FightSide, FightState } from './types'

export function activePaperOwner(state: FightState, side: FightSide): DolphinBodyRef {
  return { owner: side, member: state.teamMatch?.seats[side].active ?? 0 }
}

export function paperDolls(actor: ArcadeFighter): readonly PaperDoll[] {
  const memory = actor.kallutoPaper
  return memory?.dolls ?? (memory?.doll ? [memory.doll] : [])
}
