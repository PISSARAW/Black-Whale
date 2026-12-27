import { hash, noise } from '../nature/field'
import type { Sector } from './guide.server'
export function frontier(fr: boolean): Sector {
  return {
    id: 'wild',
    chapter: 344,
    scene: 'wild',
    name: fr ? 'Terres inexplorées' : 'Unexplored lands',
    note: fr
      ? 'Simulation libre de crêtes, forêts et zones humides. Aucune donnée du manga ne décrit cette parcelle.'
      : 'Generated ridges, forests and wetlands. This parcel is not described in the manga.',
  }
}
export function ecology(seed: number) {
  return Array.from({ length: 450 }, (_, i) => {
    const x = i % 30,
      y = Math.floor(i / 30),
      h = noise(seed + x / 7, y / 5),
      wet = noise(x / 6, y / 6 + seed + 8)
    const color = h > 0.72 ? '#928873' : wet > 0.67 ? '#247077' : wet < 0.32 ? '#958052' : '#32694d'
    return { x: x * 10, y: y * 11, color, r: 1 + 3 * hash(seed, i) }
  })
}
