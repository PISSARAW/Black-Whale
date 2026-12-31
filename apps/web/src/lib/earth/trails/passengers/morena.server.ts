import { archive } from '../audit/archive.server'
import { earlier, trip } from '../define.server'
export const morena = trip(
  'morena',
  ['Morena', 'Morena'],
  [
    archive(115, 'ch-378-morena-unleashes-contagion', {
      en: 'Morena directs the Heil-Ly on the ship.',
      fr: 'Morena dirige les Heil-Ly à bord.',
    }),
    archive(115, 'ch-407-morena-begins-her-negotiation-game-with-borksen', {
      en: 'Morena starts the negotiation game with Borksen.',
      fr: 'Morena commence le jeu de négociation avec Borksen.',
    }),
    earlier(
      archive(8, 'ch-408-morena-reveals-her-goal-and-origins', {
        en: 'Morena recounts her childhood in Kakin. The village is unidentified.',
        fr: 'Morena raconte son enfance à Kakin. Le village reste inconnu.',
      }),
    ),
  ],
)
