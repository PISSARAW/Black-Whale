import { distanceKm } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { Atlas } from './types'
const pairs = [
  ['he-001', 'he-002'],
  ['he-001', 'he-083'],
  ['he-002', 'he-083'],
  ['he-047', 'he-044'],
]
export function baselines(atlas: Atlas, id?: string) {
  const from = atlas.pins.find((p) => p.id === id)
  if (!from) return []
  return pairs
    .filter((pair) => pair.includes(from.id))
    .flatMap((pair) => {
      const target = atlas.pins.find((p) => p.id !== from.id && pair.includes(p.id))
      if (!target) return []
      const km = distanceKm(from.at, target.at, atlas.outer)
      return [{ target, km }]
    })
}
