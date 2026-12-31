import { archive } from '../audit/archive.server'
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
    archive(104, 'ch-346-kurapika-exposes-the-risk-of-a-zodiac-mole', {
      en: 'The Zodiacs divide their duties. The headquarters marker is contextual.',
      fr: 'Les Zodiaques se partagent les missions. Le siège sert de repère.',
      kind: 'context',
    }),
    archive(8, 'ch-349-the-fourteen-princes-enter-the-succession-contest', {
      en: 'Kakin holds the succession ritual. Its exact venue is unspecified.',
      fr: 'Kakin organise le rituel de succession. Son lieu exact reste inconnu.',
      kind: 'context',
    }),
    archive(104, 'ch-350-kurapika-recruits-guards-for-the-younger-princes', {
      en: 'Kurapika recruits guards. Their separate journeys remain unknown.',
      fr: 'Kurapika recrute les gardes. Leurs itinéraires individuels restent inconnus.',
      kind: 'context',
    }),
    guide(
      event(point(44, 357, 'context'), 'ch-357-hisoka-resurrects-and-changes-the-hunt'),
      'The duel ends here. The subsequent killings are not located at this pin.',
      'Le duel se termine ici. Les meurtres suivants ne sont pas attribués à cette tour.',
    ),
    guide(
      event(
        { ...point(114, 359), sourceChapter: 358 },
        'ch-358-the-eve-festival-closes-and-the-ship-is-opened',
      ),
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
