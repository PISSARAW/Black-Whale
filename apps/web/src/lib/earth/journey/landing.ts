import type { Atlas } from '../types'
import type { Sector } from './guide.server'
export function landing(a: Atlas) {
  const island = a.patches.find((p) => p.id === 'he-120')
  return island?.ring.reduce((l, p) => (p[0] < l[0] ? p : l))
}
export function destination(a: Atlas): Sector[] {
  const at = landing(a)
  return at
    ? [
        {
          id: 'landing',
          at,
          chapter: 359,
          scene: 'landing',
          name: a.fr ? 'Nouveau Continent · débarquement' : 'New Continent · landing',
          note: a.fr
            ? 'Destination civile distincte du Continent caché. Le point de débarquement sur la côte ouest est un choix de simulation.'
            : 'The civilian destination is separate from the Dark Continent. The west-coast landing is a simulation choice.',
        },
      ]
    : []
}
