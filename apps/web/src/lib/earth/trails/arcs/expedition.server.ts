import { arc, guide, point, event } from '../define.server'
export const arc227 = arc(
  'arc-expedition',
  ['Dark Continent Expedition', 'Expédition vers le Continent caché'],
  [
    guide(
      point(111, 341, 'context'),
      'Begin with the agency responsible for travel permits.',
      'Commence par l’agence chargée des autorisations de voyage.',
    ),
    guide(
      point(112, 341, 'context'),
      'The basement gives context to the risks of previous expeditions.',
      'Le sous-sol permet de comprendre les risques des expéditions précédentes.',
    ),
    guide(
      point(109, 344, 'context'),
      'Zoom out to see the human world inside Lake Mobius.',
      'Prends du recul pour situer le monde humain dans le lac Möbius.',
    ),
    guide(
      event(point(8, 346, 'context'), 'ch-340-kakin-announces-the-dark-continent-expedition'),
      'Return to Kakin for the political origin of the voyage.',
      'Reviens à Kakin pour comprendre l’origine politique du voyage.',
    ),
    guide(
      point(114, 359, 'stop'),
      'Locate the departure harbour. Its position on the coast is illustrative.',
      'Repère le port de départ. Sa position sur la côte est illustrative.',
    ),
    guide(
      event(point(115, 359, 'stop'), 'ch-359-ship-departs'),
      'Open the departure scene to start the ship’s clock.',
      'Ouvre la scène du départ pour retrouver la référence horaire de la traversée.',
    ),
    guide(
      point(120, 359, 'planned'),
      'This is the public destination of the crossing. It is separate from the Dark Continent.',
      'C’est la destination annoncée aux passagers. Le Continent caché se trouve au-delà.',
    ),
    guide(
      point(119, 359, 'planned'),
      'Look for the proposed support island for the onward expedition.',
      'Repère l’îlot relais envisagé pour la suite de l’expédition.',
    ),
    guide(
      point(121, 359, 'planned'),
      'Consider the access conditions at the gate. Its location is unknown.',
      'Examine les conditions d’accès à la porte. Sa position est inconnue.',
    ),
    guide(
      point(110, 359, 'planned'),
      'Finish at the expedition’s objective. Arrival is not established.',
      'Termine sur l’objectif de l’expédition. L’arrivée reste à établir.',
    ),
  ],
)
