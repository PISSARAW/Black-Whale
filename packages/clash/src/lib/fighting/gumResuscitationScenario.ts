import { recordFightDeath } from './deathRecord'
import { resolveFightOutcome } from './fightOutcome'
import type { FightState } from './types'
export function beginPreparedAsphyxia(state: FightState): FightState {
  if (!state.preparedAsphyxia?.length) return state
  let next: FightState = { ...state, preparedAsphyxia: undefined }
  for (const side of state.preparedAsphyxia) {
    next = recordFightDeath(
      { ...next, [side]: { ...next[side], health: 0, pose: 'ko' } },
      {
        victimSide: side,
        killerSide: null,
        cause: 'asphyxia',
        fatalCondition: true,
      },
    )
  }
  return resolveFightOutcome(next)
}

export { prepareHisokaAsphyxia } from './asphyxiaPreparation'
