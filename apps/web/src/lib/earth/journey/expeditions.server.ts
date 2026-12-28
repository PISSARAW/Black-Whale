import { corridors } from './corridors'
import { sail } from './sail'
import { lake } from './guide.server'
import { coastSector } from './coasts'
import { destination } from './landing'
import { waters, limit } from './waters'
import { pap } from './pap'
import { brion } from './brion'
import { hellbell } from './hellbell'
import { unlocated } from './unknown'
import { frontier } from './wild'
import type { Atlas } from '../types'
export function expeditions(a: Atlas) {
  if (!a.outer) return []
  const land = destination(a)
  const route = corridors(a)[0]
  return [
    ...lake(a),
    ...coastSector(a),
    ...land,
    ...(route ? waters(a.fr, sail(route, limit)) : []),
    pap(a.fr),
    ...brion(a.fr),
    hellbell(a.fr),
    ...unlocated(a.fr),
    frontier(a.fr),
  ]
}
