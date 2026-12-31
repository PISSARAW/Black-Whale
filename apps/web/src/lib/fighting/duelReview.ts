import type { FightImpact } from '@black-whale/clash/types'
import type { FightReplay } from '@black-whale/clash/fightReplayTypes'

/** Find the closing exchange by elapsed simulation time, including zero-time inputs. */
export function lastExchange(replay: Pick<FightReplay, 'packets'>, seconds = 6) {
  let start = replay.packets.length
  let remaining = seconds
  while (start > 0 && remaining > 0) remaining -= replay.packets[--start][0]
  return start
}
export function pulseStrength(hit: FightImpact) {
  if (hit.avoided || hit.concealed || hit.invulnerable) return 0
  if (hit.parried || hit.blocked) return 0.14
  if (hit.knockdown || hit.critical) return 0.75
  return hit.damage > 0 ? 0.36 : 0
}
export function vibrate(hit: FightImpact) {
  const level = pulseStrength(hit)
  if (!level || document.hidden) return
  try {
    const pad = Array.from(navigator.getGamepads?.() ?? []).find(
      (p) => p?.connected && p.vibrationActuator,
    )
    const duration = Math.round(24 + level * 62)
    if (pad?.vibrationActuator?.playEffect) {
      void pad.vibrationActuator
        .playEffect('dual-rumble', {
          duration,
          weakMagnitude: level,
          strongMagnitude: level * 0.68,
        })
        .catch(() => {})
    } else navigator.vibrate?.(duration)
  } catch {
    /* Rumble is optional. */
  }
}
