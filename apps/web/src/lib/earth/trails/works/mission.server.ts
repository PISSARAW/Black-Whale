import { follow } from './cast.server'
import type { Story, Beat } from './resolve.server'
function arena(reference: Beat['reference'], note: Beat['note']): Beat {
  return { site: 44, visit: { venue: 'he-044', stay: 'battle-olympia' }, reference, note }
}
export const mission: Story = {
  work: 'last-mission',
  title: ['The Last Mission', 'The Last Mission'],
  beats: [
    arena(
      ['Battle Olympia', 'Battle Olympia'],
      [
        'Gon and Killua come to Heavens Arena to support Zushi.',
        'Gon et Kirua viennent encourager Zushi à la Tour Céleste.',
      ],
    ),
    arena(
      ['Siege', 'Siège'],
      [
        'The Shadow takes control of the tower before the first bout.',
        'Les Ombres prennent le contrôle de la tour avant le premier combat.',
      ],
    ),
    arena(
      ['Return inside', 'Retour dans la tour'],
      [
        'After falling, Gon and Killua re-enter the building lower down. The floor is unknown.',
        'Après leur chute, Gon et Kirua regagnent la tour plus bas. L’étage reste inconnu.',
      ],
    ),
    arena(
      ['Rooftop', 'Toit'],
      [
        'Gon confronts Jed on the roof. The pin represents the entire tower.',
        'Gon affronte Jed sur le toit. Le repère représente la tour entière.',
      ],
    ),
  ],
}
export const spectators = [
  follow(mission, { character: 'gon', name: ['Gon', 'Gon'], beats: mission.beats }),
  follow(mission, {
    character: 'killua',
    name: ['Killua', 'Kirua'],
    beats: [
      ...mission.beats.slice(0, 3),
      arena(
        ['Rooftop', 'Toit'],
        [
          'Killua joins Gon on the roof and speaks to Rengoku.',
          'Kirua rejoint Gon sur le toit et parle à Rengoku.',
        ],
      ),
    ],
  }),
  follow(mission, {
    character: 'kurapika',
    name: ['Kurapika', 'Kurapika'],
    beats: [
      arena(
        ['Escort', 'Escorte'],
        ['Kurapika accompanies Neon to the tournament.', 'Kurapika accompagne Neon au tournoi.'],
      ),
      arena(
        ['Shura', 'Shura'],
        ['Kurapika faces Shura inside the tower.', 'Kurapika affronte Shura dans la tour.'],
      ),
    ],
  }),
]
