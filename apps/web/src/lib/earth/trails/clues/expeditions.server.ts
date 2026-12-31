import { account } from './reviewed.server'

// The recording gives a count but no dates or order for the companions.
const journeys = account(
  {
    id: 'isaac-recording',
    chapter: 341,
    speaker: 'Isaac Netero',
    medium: 'record',
    text: 'I visited the Dark Continent twice.',
  },
  {
    actor: 'netero',
    site: 110,
    note: [
      'Isaac mentions two expeditions in his youth. The route is unknown.',
      'Isaac évoque deux expéditions dans sa jeunesse. Le trajet reste inconnu.',
    ],
  },
)
export const expeditions = Array.from({ length: journeys.clue?.count ?? 1 }, (_, i) => ({
  ...journeys,
  visit: { venue: 'he-110', stay: 'isaac-' + (i + 1) },
}))

export const beyondHistory = account(
  {
    id: 'beyond-reported',
    chapter: 341,
    speaker: 'Isaac Netero',
    medium: 'record',
    text: 'Beyond visited the Dark Continent.',
  },
  {
    actor: 'beyond',
    site: 110,
    note: [
      'In his recording Isaac describes an earlier expedition by Beyond. The landing site is unspecified.',
      'Dans son enregistrement, Isaac raconte une ancienne expédition de Beyond. Le lieu de débarquement reste inconnu.',
    ],
  },
)
