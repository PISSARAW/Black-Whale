import { isBiscuitTrueForm } from './biscuitForm'
import type { ArcadeFighter } from './types'

/** Monotonic duel tuning: shorter attached strands hold more; detached strands weaken. */
export function machiThreadStrength(target: ArcadeFighter): number {
  const thread = target.machiThread
  if (!thread) return 0
  return (16 / Math.max(1, thread.length ?? 16)) * (thread.attached === false ? 0.1 : 1)
}

export function machiMaterialHolds(owner: ArcadeFighter, target: ArcadeFighter): boolean {
  const thread = target.machiThread
  if (!thread || thread.attached === false) return false
  const length = thread.length ?? 16
  const resistance = isBiscuitTrueForm(target) ? 4 : 1
  return (
    Math.hypot(owner.x - target.x, owner.y - target.y) <= length &&
    machiThreadStrength(target) >= resistance
  )
}
