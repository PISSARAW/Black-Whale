import { applyAuraContext } from '@black-whale/clash/nen'
import { performArsenalCommand } from '@black-whale/clash/retrospectiveArsenal'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
import type { FightPreparation } from '@black-whale/clash/preparationTypes'

export const machiReattachment = 'machi-reattach'
export const relaxArms = { ...EMPTY_INPUT, aura: true, down: true }
export const reattachmentPreparation: FightPreparation = {
  mode: 'scenario',
  resources: [],
  cohorts: [],
  injuries: { opponent: 'severed-forearms' },
}

export function prepareMachiPatient(state: FightState, originalX: number) {
  const consented = performArsenalCommand(state, 'opponent', { action: 'support-consent' })
  const shift = consented.opponent.x - originalX
  const battlefield = consented.battlefield
  return {
    ...consented,
    opponent: applyAuraContext(consented.opponent, relaxArms),
    battlefield: battlefield && {
      ...battlefield,
      entities: battlefield.entities.map((part) =>
        part.detachedForearm ? { ...part, x: part.x + shift } : part,
      ),
    },
  }
}

export function reattachMachiArm(state: FightState) {
  const part = state.battlefield?.entities.find(
    (entity) => entity.present && entity.detachedForearm?.part === 'left-forearm',
  )
  if (!part) return state
  return performArsenalCommand(state, 'player', { action: machiReattachment, target: part.id })
}
