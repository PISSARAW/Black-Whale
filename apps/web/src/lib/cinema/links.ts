import { MORENA_MODE_CHAPTER, TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import type { Film } from './catalog'

function destination(path: string, chapter: number, labels: [string, string]) {
  return { path, chapter, en: labels[0], fr: labels[1] }
}

const duel = destination('/events/ch-351-hisoka-and-chrollo-begin-their-death-match', 351, [
  'The duel begins',
  'Le début du duel',
])
const stage = destination('/events/ch-396-the-future-spiders-perform-in-meteor-city', 396, [
  'The future Spiders on stage',
  'Les futures Araignées sur scène',
])
const departure = destination('/events/ch-359-ship-departs', 359, [
  'The ship sets sail',
  'Le départ du navire',
])
const banquet = destination('/events/ch-359-the-inaugural-banquet-gathers-the-royal-family', 359, [
  'The royal banquet',
  'Le banquet royal',
])
const negotiation = destination(
  '/events/ch-407-morena-begins-her-negotiation-game-with-borksen',
  407,
  ['Borksen’s negotiation', 'La négociation de Borksen'],
)
const clash = destination(TOUR_MODE_PATHS.clash, 0, [
  'Play Black Whale Clash',
  'Jouer à Black Whale Clash',
])
const morena = destination(TOUR_MODE_PATHS.morena, MORENA_MODE_CHAPTER, [
  'Negotiate with Morena',
  'Négocier avec Morena',
])
const tour = destination(TOUR_MODE_PATHS.free, 0, ['Explore the ship', 'Visiter le navire'])
const nen = destination('/abilities', 0, ['Nen abilities', 'Pouvoirs de Nen'])
const gum = destination('/abilities/bungee-gum', 39, ['Bungee Gum', 'Bungee Gum'])
const fish = destination('/abilities/indoor-fish', 97, ['Indoor Fish', 'Indoor Fish'])
const troupe = destination(
  '/theories/bw-130-the-troupe-may-have-intervened-in-chrollo-s-duel',
  410,
  ['Theory · Did the Troupe intervene?', 'Théorie · La Brigade est-elle intervenue ?'],
)
const strategy = destination(
  '/theories/bw-098-morena-s-strategy-could-kill-the-fourth-prince',
  407,
  ['Theory · Morena’s strategy', 'Théorie · La stratégie de Morena'],
)

const related: Record<string, ReturnType<typeof destination>[]> = {
  lukso: [destination('/cinema/lukso-promise', 0, ['The Promise', 'La promesse']), nen],
  'lukso-promise': [destination('/cinema/lukso', 0, ['Watch LUKSO', 'Voir LUKSO'])],
  'day-one': [departure, banquet, tour],
  'day-one-kurapika': [departure, tour],
  'silent-majority-theories': [
    destination('/theories/arena', 420, ['Theory Arena', 'Arène des théories']),
    destination('/abilities/silent-majority', 386, [
      'Silent Majority · Nen',
      'Silent Majority · Nen',
    ]),
  ],
  'kaiser-melody': [
    destination('/abilities/melody-enchanting-music', 77, [
      'Melody’s music',
      'La musique de Senritsu',
    ]),
  ],
  'hisoka-vs-chrollo': [
    duel,
    gum,
    destination('/abilities/order-stamp', 352, ['Order Stamp', 'Order Stamp']),
    troupe,
    clash,
  ],
  'meteor-city': [
    stage,
    destination('/theories/bw-135-sarasa-s-death-and-the-kurta-massacre-may-lead', 420, [
      'Theory · Sarasa and the Kurta',
      'Théorie · Sarasa et les Kuruta',
    ]),
  ],
  'power-cleaners': [stage],
  'black-whale-opening': [departure, banquet, tour],
  'the-crossing': [departure, tour],
  'silent-majority': [
    destination('/events/ch-369-silent-majority-possesses-loberry', 369, [
      'Loberry’s possession',
      'La possession de Loberry',
    ]),
    destination('/abilities/silent-majority', 386, [
      'Silent Majority · Nen',
      'Silent Majority · Nen',
    ]),
    destination('/theories/silent-majority-kurapika', 370, [
      'Theory · Silent Majority and Kurapika',
      'Théorie · Silent Majority et Kurapika',
    ]),
  ],
  'morenas-game': [
    negotiation,
    destination('/abilities/contagion', 375, ['Contagion', 'Contagion']),
    strategy,
    morena,
  ],
  'beyond-neroes-children': [
    destination('/events/ch-401-longhi-offers-kurapika-a-binding-alliance', 401, [
      'Longhi’s offer',
      'La proposition de Longhi',
    ]),
    destination('/theories/beyond-no-royal-child', 410, [
      'Theory · Beyond and the royal family',
      'Théorie · Beyond et la famille royale',
    ]),
  ],
  'melodys-concert': [
    destination('/abilities/melody-enchanting-music', 77, [
      'Melody’s music',
      'La musique de Senritsu',
    ]),
    destination('/events/ch-383-kacho-and-fugetsu-attempt-to-escape', 383, [
      'Kacho and Fugetsu’s escape attempt',
      'La tentative de fuite de Kacho et Fugetsu',
    ]),
  ],
  'greed-island': [
    destination('/greed-island', 0, ['Explore Greed Island', 'Explorer Greed Island']),
  ],
  'laplace-devil': [
    destination('/abilities/parallel-future', 393, ['Parallel Future', 'Futur parallèle']),
    tour,
  ],
  'kakin-princes': [banquet, tour],
  'hisoka-chrollo-2d': [duel, clash],
  'nightmare-feast': [
    fish,
    destination('/abilities/sun-and-moon', 351, ['Sun and Moon', 'Sun and Moon']),
    clash,
  ],
  franklin: [clash],
  'hisoka-chrollo-short': [duel, gum, troupe],
  'morena-and-me': [strategy, negotiation],
  'chrollo-teleportation': [
    destination('/abilities/chrollo-teleportation', 357, ['Teleportation', 'Téléportation']),
    clash,
  ],
  'morena-lovely-ghostwriter': [
    destination('/abilities/lovely-ghostwriter', 143, ['Lovely Ghostwriter', 'Lovely Ghostwriter']),
    morena,
  ],
  'bungee-gum': [gum, duel],
  'dowsing-chain': [
    destination('/abilities/dowsing-chain', 76, ['Dowsing Chain', 'Chaîne de divination']),
  ],
  zetsu: [nen, tour],
  'indoor-fish': [fish],
  'nen-basics': [nen],
  'live-reconstruction': [
    departure,
    destination(TOUR_MODE_PATHS.reconstruction, 0, [
      'Live reconstruction',
      'Reconstitution en direct',
    ]),
  ],
}

export function connections(film: Film, limit?: number | null) {
  return (related[film.slug] ?? []).filter((item) => limit == null || item.chapter <= limit)
}
