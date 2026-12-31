import { senseDeprived } from './saiyuSenses'
import type { ArcadeFighter } from './types'

export function seesCombatBody(viewer: ArcadeFighter): boolean {
  return !senseDeprived(viewer, 'sight') && !viewer.parallelEyesClosed
}
