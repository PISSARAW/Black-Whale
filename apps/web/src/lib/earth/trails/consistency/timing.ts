import { disjoint } from './places'
import type { Observation } from './observations'
import type { Reason } from './review'
export function timing(a: Observation, b: Observation): Reason | undefined {
  const first = a.time,
    last = b.time
  if (!first || !last) return
  if (first.start > last.end) return first.stated && last.stated ? 'reversed' : 'estimated'
  if (!disjoint(a.stop.id, b.stop.id)) return
  if (first.start === first.end && last.start === last.end && first.start === last.start)
    return first.stated && last.stated ? 'simultaneous' : 'estimated'
}
