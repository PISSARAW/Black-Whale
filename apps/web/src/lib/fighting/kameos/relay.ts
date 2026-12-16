import { otherSide } from '../frameData'
import type { FightSide, FightState, ArcadeFighter } from '../types'

/** One paid forward attack assist can extend a live grounded string, never restart it. */
export function relayContact(before: FightState, after: FightState, side: FightSide): FightState {
  const slot = before.kameos?.[side]
  if (slot?.call !== 'forward' || slot.fighter.id !== 'morena' || slot.relay) return after
  const rival = otherSide(side)
  const victim = before[rival]
  if (!extendable(victim)) return after
  const struck = after[rival]
  if (struck.hatsuEffects.contagionStacks <= victim.hatsuEffects.contagionStacks) return after
  return {
    ...after,
    [rival]: { ...struck, hitStun: struck.hitStun + 4 },
    kameos: { ...after.kameos, [side]: { ...slot, relay: true } },
  }
}

function extendable(victim: ArcadeFighter) {
  return (
    victim.comboHits > 0 &&
    victim.hitStun > 0 &&
    victim.y === 0 &&
    !victim.knockdownFrames &&
    !victim.blocking
  )
}
