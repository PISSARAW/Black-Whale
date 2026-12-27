import type { Atlas, XY } from '../types'
import type { Sector } from './guide.server'
// Select arcs of the surveyed drawing, never close the edge of the outer window.
export function shoreline(a: Atlas) {
  return a.patches.find((p) => p.band === 'ocean')?.ring ?? []
}
export function coastSector(a: Atlas): Sector[] {
  const shore = shoreline(a)
  if (!shore.length) return []
  const north = shore.reduce((best, p) => (p[1] < best[1] ? p : best))
  return [
    {
      id: 'coast',
      at: north,
      chapter: 344,
      scene: 'coast',
      name: a.fr ? 'Rives du Continent caché' : 'Dark Continent shores',
      note: a.fr
        ? 'Le trait suit le schéma du lac. Les terres au-delà des rives restent inconnues.'
        : 'The stroke traces the lake diagram. The land beyond these shores is unknown.',
    },
  ]
}
export function inside([x, y]: XY, ring: readonly XY[]) {
  let yes = false
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1]!,
      [c, d] = ring[i]!
    if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b)) yes = !yes
  }
  return yes
}
