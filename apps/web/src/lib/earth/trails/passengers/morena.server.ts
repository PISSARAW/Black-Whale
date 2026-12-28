import { archive } from '../audit/archive.server'
import { earlier, trip } from '../define.server'
export const morena = trip(
  'morena',
  ['Morena', 'Morena'],
  [
    archive(
      115,
      'ch-378-morena-unleashes-contagion',
      'Morena directs the Heil-Ly on the ship.',
      'Morena dirige les Heil-Ly à bord.',
    ),
    archive(
      115,
      'ch-407-morena-begins-her-negotiation-game-with-borksen',
      'Morena starts the negotiation game with Borksen.',
      'Morena commence le jeu de négociation avec Borksen.',
    ),
    earlier(
      archive(
        8,
        'ch-408-morena-reveals-her-goal-and-origins',
        'Morena recounts her childhood in Kakin. The village is unidentified.',
        'Morena raconte son enfance à Kakin. Le village reste inconnu.',
      ),
    ),
  ],
)
