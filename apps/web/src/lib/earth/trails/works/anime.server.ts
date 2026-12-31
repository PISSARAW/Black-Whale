import { follow } from './cast.server'
import type { Beat, Story } from './resolve.server'
function episode(n: number, site: number, note: Beat['note']): Beat {
  return { site, note, reference: ['1999 · Episode ' + n, '1999 · Épisode ' + n] }
}
export const shipwreck: Story = {
  work: 'anime-1999',
  title: ['Shipwreck Island · 1999', 'Île aux épaves · 1999'],
  beats: [
    episode(18, 171, [
      'The applicants reach the island between exam stages.',
      'Les candidats atteignent l’île entre deux épreuves.',
    ]),
    episode(18, 172, [
      'An old battleship serves as their hotel.',
      'Un ancien cuirassé leur sert d’hôtel.',
    ]),
    episode(19, 171, [
      'The stranded applicants learn the island will be submerged.',
      'Les candidats abandonnés sur l’île apprennent qu’elle sera submergée.',
    ]),
    episode(20, 172, [
      'The group frees the battleship before the next wave.',
      'Le groupe dégage le cuirassé avant la vague suivante.',
    ]),
    episode(21, 30, [
      'The fourth phase begins on Zevil Island.',
      'La quatrième épreuve commence sur l’île de Zevil.',
    ]),
  ],
}
const arrival = shipwreck.beats.slice(0, 2)
export const applicants = [
  follow(shipwreck, {
    character: 'gon',
    name: ['Gon', 'Gon'],
    beats: [
      ...arrival,
      episode(20, 171, [
        'Gon helps Leorio underwater off the island. Hisoka then saves Gon.',
        'Gon aide Léolio sous l’eau près de l’île. Hisoka sauve ensuite Gon.',
      ]),
      episode(21, 30, [
        'Gon trains with his fishing rod to take Hisoka’s badge.',
        'Gon s’entraîne à la canne à pêche pour prendre le badge d’Hisoka.',
      ]),
    ],
  }),
  follow(shipwreck, {
    character: 'kurapika',
    name: ['Kurapika', 'Kurapika'],
    beats: [
      ...arrival,
      episode(19, 171, [
        'Kurapika and Hanzo lead the remaining applicants.',
        'Kurapika et Hanzo dirigent les candidats restés sur l’île.',
      ]),
      episode(20, 172, [
        'Kurapika loses consciousness during the escape.',
        'Kurapika perd connaissance pendant la fuite.',
      ]),
    ],
  }),
]
