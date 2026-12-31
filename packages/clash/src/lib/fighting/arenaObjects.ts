import { liveEntity } from './preparationWorld'
import type { PreparedEntity } from './preparationTypes'
import type { FightState } from './types'

export function arenaObjects(state: FightState): PreparedEntity[] {
  return (state.battlefield?.entities ?? []).filter((entry) => entry.arena && liveEntity(entry))
}
