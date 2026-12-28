import { project } from '../chronology'
import type { Step, Trail } from '../types'
export function aboard(s: Step) {
  return s.kind === 'stop' && ['he-115', 'he-116', 'he-117'].includes(s.id)
}

export function beforeVoyage(path: Trail) {
  if (path.category !== 'person' || path.work) return
  const ordered = project(path, 'story').stops
  const i = ordered.findIndex(aboard)
  if (i < 0) return
  const prior = ordered.slice(0, i)
  return {
    first: ordered[i]!,
    last: prior.filter((s) => s.kind === 'stop').at(-1),
    memories: prior.filter((s) => s.kind === 'memory'),
  }
}
