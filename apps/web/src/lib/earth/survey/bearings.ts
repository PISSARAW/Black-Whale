import type { XY } from '../types'
import type { Relation } from './records.server'
// Image north points towards lower y. No metric bound follows from "near".
export function matches(link: Relation, at: XY, target: XY) {
  switch (link) {
    case 'northOf':
      return at[1] < target[1]
    case 'southOf':
      return at[1] > target[1]
    case 'eastOf':
      return at[0] > target[0]
    default:
      return undefined
  }
}
