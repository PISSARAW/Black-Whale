import type { Step, Trail } from './types'
import { project } from './chronology'

// Count only episodes visible in this edition, even in a filtered replay.
export function visits(path: Trail, current: Step) {
  const venue = current.visit?.venue
  if (!venue) return []
  const stays = new Map<string, Step[]>()
  for (const stop of project(path, 'story').stops) {
    if (stop.visit?.venue !== venue || stop.kind === 'planned' || stop.kind === 'context') continue
    const key = stop.visit.stay
    const group = stays.get(key) ?? []
    group.push(stop)
    stays.set(key, group)
  }
  return [...stays.values()]
}
