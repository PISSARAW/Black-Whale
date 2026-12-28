import { scene } from './scene.server'
import type { Entry } from '../types'
export function island(key: string, entries: Entry[]): Entry[] {
  const boys = key === 'gon' || key === 'killua'
  return entries.flatMap((entry): Entry[] => {
    const site = entry.site
    if (boys && site === 51)
      return [
        entry,
        scene(
          48,
          121,
          'Gon and Killua approach Battera at the auction.',
          'Gon et Kirua abordent Battera aux enchères.',
        ),
        scene(
          152,
          126,
          'The selected players gather at Battera’s castle.',
          'Les joueurs sélectionnés rejoignent le château de Battera.',
        ),
      ]
    return [entry]
  })
}
