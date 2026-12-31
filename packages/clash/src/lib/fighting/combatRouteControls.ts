import { EMPTY_INPUT, type FightInput, type MoveSlot } from './types'

/** Relative directions keep the same route when the fighters exchange sides. */
export function combatRouteInput(slot: MoveSlot, facing: 1 | -1): FightInput {
  return {
    ...EMPTY_INPUT,
    down: slot.startsWith('low') || slot === 'downSpecial',
    right: slot.startsWith('forward') ? facing === 1 : slot.startsWith('back') && facing === -1,
    left: slot.startsWith('forward') ? facing === -1 : slot.startsWith('back') && facing === 1,
  }
}

export function combatRouteAction(slot: MoveSlot) {
  if (slot === 'throw' || slot === 'finisher') return slot
  if (slot.endsWith('Special')) return 'special' as const
  return slot.endsWith('Light') ? ('light' as const) : ('heavy' as const)
}
