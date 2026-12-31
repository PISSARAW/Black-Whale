import type { PreparedEntity } from './preparationTypes'
import type { FightState } from './types'

export function replaceDocument(state: FightState, entry: PreparedEntity): FightState {
  return {
    ...state,
    battlefield: {
      ...state.battlefield!,
      entities: state.battlefield!.entities.map((current) =>
        current.id === entry.id ? entry : current,
      ),
    },
  }
}
