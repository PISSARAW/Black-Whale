import type { Phase } from './scenePositions'

// Identified at the procession (406–407). The group at the gate is inferred
// from continuity. Neither the priests nor the supporters in 1009 inherit it.
export const pallbearers = [
  'anesuto',
  'deruboro',
  'furichosefu',
  'gihoruto',
  'guerimori',
  'kontasutin',
  'kobihi',
  'naikeru',
  'reuen',
  'nikoraurusu',
  'shedule',
  'yuhirai',
]
export const symbiosisPhases: Record<string, Phase[]> = {
  '383.6': [
    {
      people: ['prince-fugetsu'],
      place: 'tier-1-royal-residential-sector',
      kind: 'deduction',
      detail:
        'Fugetsu rejoint une chambre avec Without You. Le numéro de la suite reste indéterminé. Le corps de Kacho est resté dans le canot.',
    },
  ],
  '413.0': [
    {
      before: true,
      clockRange: [12 * 3600, 13 * 3600 + 45 * 60],
      people: pallbearers,
      moving: pallbearers,
      place: 'black-whale-1',
      kind: 'sighting',
      detail:
        'Les douze gardes montent avec le cercueil par l’escalier du N3 au N2 (ch. 407). Le pointage de 13 h concerne les amis de Borksen.',
    },
    {
      before: true,
      clockRange: [12 * 3600, 13 * 3600 + 45 * 60],
      people: pallbearers,
      place: 'tier-1',
      kind: 'deduction',
      detail:
        'Devant la porte du roi, dix prêtres reprennent le cercueil. La continuité du groupe des gardes est déduite. Aucune entrée dans la rotonde n’est montrée pour eux.',
    },
  ],
}
