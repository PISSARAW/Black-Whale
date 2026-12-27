import { speedApplies } from './transits'
import type { Leg } from './land'
export type Window = { from: number; to: number }
export function conflict(
  leg: Leg,
  times: { depart: Window; arrive: Window },
  bounds?: { minimumKm: number; maximumKph: number },
) {
  const { depart, arrive } = times
  if (![depart.from, depart.to, arrive.from, arrive.to].every(Number.isFinite)) return 'unknown'
  if (depart.from > depart.to || arrive.from > arrive.to) return 'invalid'
  const hours = arrive.to - depart.from
  if (hours < 0) return 'reversed'
  if (!bounds || !speedApplies(leg)) return 'unknown'
  if (!(bounds.maximumKph > 0 && bounds.minimumKm >= 0)) return 'unknown'
  return hours * bounds.maximumKph < bounds.minimumKm ? 'unreachable' : 'possible'
}
