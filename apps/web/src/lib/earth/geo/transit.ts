import type { Track } from './profile'
import { km } from './sphere'
import type { inspect } from './constraints'
export const speeds = { foot: 5, road: 60, boat: 35, air: 650 }
export type Mode = keyof typeof speeds
export type Rules = {
  mode: Mode
  speed: number
  radius: number
  avoid: boolean
  closed: boolean
  ceiling: number
}
export type Survey = Track & ReturnType<ReturnType<typeof inspect>>
function obstruction(t: Survey, r: Rules) {
  if (r.closed && t.crossings) return 'border'
  if (r.avoid && t.risks.length) return 'risk'
  if (r.mode === 'air' || r.mode === 'road') return
  return terrainBarrier(t, r)
}
function terrainBarrier(t: Survey, r: Rules) {
  if (!t.known) return 'unknown'
  if (r.mode === 'boat') return t.land > 1e-8 ? 'land' : undefined
  if (t.water > 1e-8) return 'water'
  if (t.peak > r.ceiling) return 'height'
}
export function estimate(t: Survey, r: Rules) {
  const distance = km(t.degrees, r.radius)
  const blocked = obstruction(t, r)
  const effort = r.mode === 'foot' ? 1 + t.peak * 0.5 + t.climb * 0.2 : 1
  const hours = (distance * effort) / r.speed
  const valid = Number.isFinite(hours) && r.speed > 0 && r.radius > 0
  return { ...t, blocked, distance, hours: valid && !blocked ? hours : undefined } as const
}
