import { lake } from './guide.server'
import { coastSector } from './coasts'
import { destination } from './landing'
import { waters } from './waters'
import { pap } from './pap'
import { brion } from './brion'
import { hellbell } from './hellbell'
import { unlocated } from './unknown'
import { frontier } from './wild'
import type { Atlas } from '../types'
export function expeditions(a: Atlas) {
  if (!a.outer) return []
  const land = destination(a)
  return [
    ...lake(a),
    ...coastSector(a),
    ...land,
    ...(land.length ? waters(a.fr) : []),
    pap(a.fr),
    ...brion(a.fr),
    hellbell(a.fr),
    ...unlocated(a.fr),
    frontier(a.fr),
  ]
}
