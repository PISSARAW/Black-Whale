import { scene } from './scene.server'
import { point } from '../define.server'
import type { Entry } from '../types'

// Keep the atlas unlocks independent of the order in which the team travelled.
export function fieldwork(): Entry[] {
  return [
    { ...point(82, 188), sourceChapter: 187 },
    {
      ...scene(
        132,
        188,
        'Balsa is the regional search area.',
        'Balsa est la région des recherches.',
      ),
      kind: 'context',
    },
    scene(
      89,
      189,
      'The team passes the NGL checkpoint.',
      'Le groupe franchit le poste-frontière de NGL.',
    ),
    { ...point(84, 190), sourceChapter: 189 },
  ]
}
