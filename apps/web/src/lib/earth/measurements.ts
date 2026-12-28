import { coolingC } from './nature/thermal'
import {
  distanceKm,
  planet,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { Atlas } from './types'
export function airship(km: number) {
  return {
    required: km / 72,
    scenarios: [41.7, 63.6, 65].map((speed) => ({ speed, reach: speed * 72 })),
  }
}
const pairs = [
  ['he-031', 'he-036'],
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
      return [{ target, km, flight: pair.includes('he-031') ? airship(km) : null }]
    })
}

export function dimensions(id: string | undefined, cap: number | null, fr: boolean) {
  const tr = (en: string, french: string) => (fr ? french : en)
  if (id === 'he-115' && (cap === null || cap >= 398)) return '1 500 × 800 × 800 m'
  if (id === 'he-036')
    return (
      tr('Elevation', 'Altitude') +
      ' · 3 722 m · ' +
      tr('Model cooling', 'Refroidissement simulé') +
      ' ≈ −' +
      Math.round(coolingC(3722)) +
      ' °C'
    )
  const metres = id === 'he-108' ? 1784 : id === 'he-044' ? 991 : 0
  if (!metres) return ''
  const horizon = Math.round(planet.horizonKm(metres / 1000))
  return (
    tr('Height', 'Hauteur') +
    ' · ' +
    metres +
    ' m · ' +
    tr('Model horizon above level ground', 'Horizon simulé sur terrain plat') +
    ' ≈ ' +
    horizon +
    ' km'
  )
}
