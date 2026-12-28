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
    if ((boys || guided) && site === 68) entry = { ...entry, sourceChapter: 129 }
    if ((boys || guided) && site === 68)
      return [
        entry,
        scene(
          157,
          134,
          'Gon and Killua sell cards before leaving town.',
          'Gon et Kirua vendent des cartes avant de quitter la ville.',
        ),
        ...(boys
          ? [
              scene(
                71,
                136,
                'Biscuit joins the boys in the canyon.',
                'Biscuit rejoint les garçons dans le canyon.',
              ),
            ]
          : []),
      ]
    if (team && site === 71) return [{ ...entry, sourceChapter: 136 }]
    if (key === 'troupe' && site === 59)
      return [
        entry,
        scene(
          66,
          145,
          'Razor expels the members who entered by sea. The beach is unspecified.',
          'Razor expulse les membres arrivés par la mer. La plage reste inconnue.',
        ),
      ]
    if (team && site === 70) entry = { ...entry, sourceChapter: 140 }
    return [entry]
  })
}
