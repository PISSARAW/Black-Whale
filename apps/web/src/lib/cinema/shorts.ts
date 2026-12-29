// Reviewed on the channel's Shorts tab. Use the end of the covered arc as a conservative cap.
export const selection = [
  [
    'khOpK6429B0',
    'greed-island',
    0,
    'Greed Island · Card duels and Clash',
    'Greed Island · Duels de cartes et Clash',
  ],
  ['DZXB2rSB4_Y', 'meteor-city', 397, 'Before the Phantom Troupe', 'Avant la Brigade fantôme'],
  [
    'FKVhHJUAe54',
    'power-cleaners',
    397,
    'Mighty Sweepin’ Power Cleaners',
    'Mighty Sweepin’ Power Cleaners',
  ],
  [
    'x__jjaJnpuI',
    'hisoka-vs-chrollo',
    357,
    'Hisoka vs Chrollo · Main event',
    'Hisoka contre Chrollo · Le grand duel',
  ],
  ['alw6-R3T9eI', 'morenas-game', 410, 'Morena · One card left', 'Morena · Une dernière carte'],
  [
    'P_GSI-AO1vk',
    'hisoka-chrollo-short',
    357,
    'Two hundred puppets. One target.',
    'Deux cents pantins. Une cible.',
  ],
  [
    'SPaczyNDEqs',
    'hisoka-chrollo-2d',
    351,
    'Hisoka vs Chrollo · Chapter 351',
    'Hisoka contre Chrollo · Chapitre 351',
  ],
  [
    'D9cLIIqv_vU',
    'laplace-devil',
    420,
    'Laplace Devil · Three Nen attacks',
    'Démon de Laplace · Trois attaques de Nen',
  ],
  ['v1gVAQ6W2Po', 'black-whale-opening', 420, 'Black Whale · Opening', 'Black Whale · Générique'],
  [
    'HxmMse1BroE',
    'melodys-concert',
    420,
    'Melody’s concert with the Clash cast',
    'Le concert de Melody avec les personnages de Clash',
  ],
] as const

const seconds: Record<string, number> = {
  khOpK6429B0: 59,
  DZXB2rSB4_Y: 61,
  FKVhHJUAe54: 66,
  x__jjaJnpuI: 100,
  'alw6-R3T9eI': 90,
  'P_GSI-AO1vk': 41,
  SPaczyNDEqs: 25,
  D9cLIIqv_vU: 25,
  v1gVAQ6W2Po: 120,
  HxmMse1BroE: 173,
}

export function visibleShorts(limit: number | null) {
  return selection
    .filter(([, , chapter]) => limit === null || chapter <= limit)
    .map(([id, slug, , en, fr]) => ({
      id,
      slug,
      seconds: seconds[id],
      poster: '/cinema-media/shorts/' + id + '.jpg',
      en,
      fr,
      url: 'https://www.youtube.com/shorts/' + id,
    }))
}
