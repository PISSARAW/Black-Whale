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
    const guided = key === 'arc-greed'
    const team = boys || key === 'biscuit' || guided
    if ((boys || guided) && site === 67)
      return [{ ...entry, sourceChapter: key === 'killua' ? 128 : 127 }]
    if ((boys || guided) && site === 68) return [{ ...entry, sourceChapter: 129 }]
    return [entry]
  })
}
