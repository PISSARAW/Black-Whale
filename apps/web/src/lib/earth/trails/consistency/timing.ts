import { disjoint } from './places'
import type { Observation } from './observations'
import type { Reason } from './review'
export function timing(a: Observation, b: Observation): Reason | undefined {
  const first = a.time,
    last = b.time
  if (!first || !last) return
  const stated = first.stated && last.stated
  if (first.start > last.end) return stated ? 'reversed' : 'estimated'
  if (!disjoint(a.stop.id, b.stop.id)) return
  if (new Set([first.start, first.end, last.start, last.end]).size === 1)
    return stated ? 'simultaneous' : 'estimated'
}
