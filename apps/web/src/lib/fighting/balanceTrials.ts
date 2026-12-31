import { probeGroundedExchange } from './exchangeProbe'
import type { FighterId } from '@black-whale/clash/types'

export const pressureSlots = ['standingLight', 'lowLight'] as const
export function balancePairs(ids: readonly FighterId[]) {
  return ids.flatMap((first, index) => ids.slice(index + 1).map((second) => ({ first, second })))
}
export function trial(
  fighter: FighterId,
  defender: FighterId,
  slot: (typeof pressureSlots)[number],
) {
  const result = probeGroundedExchange({
    fighter,
    defender,
    slot,
    position: 'right',
    stopAtGuard: true,
    frames: 180,
  })
  return { fighter, defender, slot, ...result }
}
export type Trial = ReturnType<typeof trial>
