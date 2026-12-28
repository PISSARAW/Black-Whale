import { passengers } from '../../../../../../packages/canon-compiler/src/geography/atlas/voyage'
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
          id: 'passenger-chart',
          at: passengers,
          chapter: 359,
          scene: 'landing',
          name: a.fr ? 'Carte des passagers' : 'Passenger chart',
          note: a.fr
            ? 'Autre lecture de la même île, à environ 32 100 km est et 5 100 km nord du centre humain. Le trajet utilise la carte des explorateurs.'
            : 'Alternate reading of the same island, about 32,100 km east and 5,100 km north of the human centre. The route follows the explorers’ chart.',
        },
        {
          id: 'landing',
          at,
          chapter: 359,
          scene: 'landing',
          name: a.fr
            ? 'Nouveau Continent · carte des explorateurs'
            : 'New Continent · explorers’ chart',
          note: a.fr
            ? 'Destination civile distincte du Continent caché. Le point de débarquement sur la côte ouest est un choix de simulation. Le tracé violet contourne ensuite l’île par le sud vers le relais hypothétique de Nov.'
            : 'The civilian destination is separate from the Dark Continent. The west-coast landing is a simulation choice. The purple line continues south around the island towards Knov’s hypothetical relay.',
        },
      ]
    : []
}
