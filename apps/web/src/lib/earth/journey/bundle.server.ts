import type { Trail } from '../trails/types'
import { references } from '../bridge/register.server'
import { snapshots } from '../history/snapshot.server'
import type { Atlas } from '../types'
import { local } from './guide.server'
import { expeditions } from './expeditions.server'
import { logbook } from './log.server'
export function bundle(a: Atlas, limit: number | null) {
  const cap = limit === null ? Infinity : Number.isSafeInteger(limit) ? limit : 0
  const places = local(a, cap)
  const records = references(cap, a.fr)
  return {
    places,
    ...(records.length ? { records } : {}),
    ...(places.length ? { history: snapshots(places, cap, a.fr) } : {}),
    sectors: cap >= 344 ? expeditions(a) : [],
    log: logbook(cap),
  }
}
export type Bundle = ReturnType<typeof bundle> & {
  trails?: Trail[]
  start?: { actor: number; step: number }
}
