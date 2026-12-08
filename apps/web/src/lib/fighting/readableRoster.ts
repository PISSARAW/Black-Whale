import { FIGHTING_ROSTER } from './roster'
import type { FighterId } from './types'

export function readableRoster(ids: readonly FighterId[] | null | undefined) {
  return ids == null ? FIGHTING_ROSTER : FIGHTING_ROSTER.filter(({ id }) => ids.includes(id))
}

export function readableFighter(
  ids: readonly FighterId[] | null | undefined,
  preferred: FighterId,
): FighterId {
  if (ids == null || ids.includes(preferred)) return preferred
  return ids[0] ?? preferred
}
