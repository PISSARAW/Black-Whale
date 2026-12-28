import type { Step } from '../types'
export function aboard(s: Step) {
  return s.kind === 'stop' && ['he-115', 'he-116', 'he-117'].includes(s.id)
}
