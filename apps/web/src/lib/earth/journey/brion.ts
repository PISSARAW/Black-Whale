import { sites } from './sites'
import type { Sector } from './guide.server'
export function brion(fr: boolean): Sector[] {
  return [
    {
      id: 'wood',
      scene: 'wood',
      chapter: 344,
      at: sites.wood,
      name: fr ? 'Forêt du nord' : 'Northern forest',
      note: fr
        ? 'Repère de l’expédition au nord du lac, avant la cité antique.'
        : 'A landmark on the expedition north of the lake, before the ancient city.',
    },
    {
      id: 'brion',
      scene: 'maze',
      chapter: 344,
      at: sites.brion,
      name: fr ? 'Brion · cité labyrinthique' : 'Brion · labyrinth city',
      note: fr
        ? 'Environ 400 km au nord du repère forestier. La distance ne suffit pas à calibrer le globe. Brion garde la cité.'
        : 'Around 400 km north of the forest landmark. This distance cannot calibrate the globe. Brion guards the city.',
    },
  ]
}
export function labyrinth() {
  return Array.from({ length: 7 }, (_, i) => {
    const a = 10 + i * 8,
      b = 160 - a
    return 'M' + (a + 14) + ' ' + a + ' H' + b + ' V' + b + ' H' + a + ' V' + a
  })
}
