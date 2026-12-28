import type { Step } from '../types'
export function aboard(s: Step) {
  return s.kind === 'stop' && ['he-115', 'he-116', 'he-117'].includes(s.id)
}
import type { Trail } from '../types'
import { project } from '../chronology'

export function beforeVoyage(path: Trail) {
  if (path.category !== 'person' || path.work) return
  const ordered = project(path, 'story').stops
  const i = ordered.findIndex(aboard)
  if (i < 0) return
  const prior = ordered.slice(0, i)
  return {
    first: ordered[i]!,
    last: prior.filter((s) => s.kind === 'stop' && s.id !== 'he-114').at(-1),
    memories: prior.filter((s) => s.kind === 'memory'),
  }
}
