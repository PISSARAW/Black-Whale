import type { EditionLook } from './editionLookTypes'

const wiki = 'https://hunterxhunter.fandom.com/wiki/'
const reference = (page: string, image: string) =>
  [
    `${wiki}${page}`,
    `${wiki}File:${encodeURIComponent(image.replaceAll(' ', '_'))}`,
    `${wiki}${page}`,
  ] as const

const animeReference = (page: string, image: string) =>
  [
    `${wiki}${page}`,
    `${wiki}${page}`,
    `${wiki}File:${encodeURIComponent(image.replaceAll(' ', '_'))}`,
  ] as const

/** Color values estimated from the cited frames, independently of the scene lighting. */
export const ovaSupportingWardrobe: Record<string, EditionLook> = {
  contarch: {
    source: `${wiki}Contarch#Appearance`,
    sources: reference('Contarch', 'Contarch 1999 Anime.png'),
    common: {},
    ova: { skin: 0xb89270, hair: 0x3f3538, jacket: 0x9ca08d, shirt: 0x3e504b, accent: 0x3e504b },
  },
  cuzco: {
    source: `${wiki}Cuzco#Appearance`,
    sources: reference('Cuzco', 'Kuzuko.png'),
    common: {},
    ova: { hair: 0x332a28, jacket: 0x546a61, shirt: 0x39464a },
    anime: { hair: 0x624838 },
  },
  jispa: {
    source: `${wiki}Jispa#Appearance`,
    sources: reference('Jispa', 'Jispa HXH 99 EP75.png'),
    common: {},
    ova: { hair: 0xe2e1da, jacket: 0x695b75, shirt: 0x695b75 },
  },
  kosofftro: {
    source: `${wiki}Kosofftro#Appearance`,
    sources: reference('Kosofftro', 'Kozufutoro.png'),
    common: {},
    ova: {
      jacket: 0x928483,
      shirt: 0x928483,
      trousers: 0x777073,
      accent: 0x46534f,
      hair: 0x413732,
      skin: 0xab896d,
    },
  },
  mikli: {
    source: `${wiki}Mikli#Appearance`,
    sources: reference('Mikli', 'Mikuri.png'),
    common: {},
    ova: { hairStyle: 'bun', hair: 0x575361, jacket: 0xa2c8bc, shirt: 0xc481a0, accent: 0xc481a0 },
  },
  pisac: {
    source: `${wiki}Pisac#Appearance`,
    sources: reference('Pisac', 'Pisaku.png'),
    common: {},
    ova: {
      hairStyle: 'curly',
      hair: 0x697984,
      skin: 0xbca491,
      jacket: 0x944e5a,
      shirt: 0x944e5a,
      signatures: ['earrings'],
      accent: 0xbca274,
    },
  },
  redwood: {
    source: `${wiki}Redwood#Appearance`,
    sources: reference('Redwood', 'Redwood HXH 99 EP75.png'),
    common: {},
    ova: {
      clothing: 'changshan',
      jacket: 0x585479,
      shirt: 0x585479,
      trousers: 0x4f4f73,
      accent: 0xa9a59a,
    },
  },
  shihael: {
    source: `${wiki}Shihael#Appearance`,
    sources: reference('Shihael', 'Shihael 1999 Anime.png'),
    common: {},
    ova: { hair: 0x322d3a, jacket: 0x665a54, shirt: 0x665a54, skin: 0xba9982 },
  },
  nomdieu: {
    source: `${wiki}Nomdieu#Appearance`,
    sources: reference('Nomdieu', 'Epis 80 (1999) - Nomdieu -12.35-.png'),
    common: {},
    ova: { hair: 0x463538, jacket: 0xb99949, shirt: 0xb99949, skin: 0xb67c48, accent: 0x66502d },
  },
  motaricke: {
    source: `${wiki}Motaricke#Appearance`,
    sources: reference('Motaricke', 'Motarike EP76 99 2.png'),
    common: {},
    ova: { hairStyle: 'bowl', hair: 0x68553d, jacket: 0x936b70, shirt: 0xb8c3b4, skin: 0xc8a284 },
  },
  degiro: {
    source: `${wiki}Degiro#Appearance`,
    sources: reference('Degiro', 'Degiro HXH 99 EP76.png'),
    common: {},
    ova: {
      hairStyle: 'short',
      hair: 0x985e41,
      jacket: 0xaa863d,
      shirt: 0xaa863d,
      accent: 0x634d25,
    },
  },
  arka: {
    source: `${wiki}Arka#Appearance`,
    sources: reference('Arka', 'Arka HXH 99 EP76.png'),
    common: {},
    ova: {
      hairStyle: 'military',
      hair: 0x6e5f67,
      jacket: 0x4b645e,
      shirt: 0xc8c0c6,
      accent: 0xc8c0c6,
    },
  },
  'vendeur-de-cartes-de-sort': {
    source: `${wiki}Spell_Card_Shop_NPC#Appearance`,
    sources: [
      `${wiki}Spell_Card_Shop_NPC`,
      `${wiki}File:Epis_80_(1999)_-_Spell_Card_Shop_NPC_-14.35-.png`,
      `${wiki}File:Epis_65_(2011)_-_Spell_Card_Shop_NPC_-18.18-.png`,
    ],
    common: {},
    ova: {
      hair: 0x844729,
      jacket: 0xcf689e,
      shirt: 0xf1e8e4,
      trousers: 0xcf689e,
      accent: 0xe2c05b,
    },
    notes: [
      'Chapeau à motif de grenouille et robe avec bijou en croix.',
      'Chapeau de grenouille rose, cheveux auburn et robe rose à manches blanches.',
      'Chapeau et robe bleu clair, cheveux blonds et col blanc.',
    ],
  },
  'commercant-de-masadora': {
    source: `${wiki}Masadora_Trade_Shop_NPC#Appearance`,
    sources: animeReference(
      'Masadora_Trade_Shop_NPC',
      'Epis 65 (2011) - Masadora Trade Shop NPC -06.18-.png',
    ),
    common: {},
    anime: {
      hair: 0x8e7950,
      jacket: 0x27323a,
      shirt: 0x903e34,
      accent: 0x903e34,
      skin: 0xd1ad8c,
      signatures: ['moustache'],
    },
  },
  'ivona-kawski': {
    source: `${wiki}Episode_67_(2011)`,
    sources: animeReference('Chapter_151', 'Epis 67 (2011) - Ivona Kawski portrait -07.52-.png'),
    common: {
      build: 'slim',
      face: 'narrow',
      hairStyle: 'ponytail',
      clothing: 'civilian',
      faceFeatures: { nose: 1.48, jaw: 0.073, cheek: 0.139, brow: 0.8 },
      signatures: ['glasses-round'],
    },
    anime: { hair: 0xa38b52, jacket: 0x293737, shirt: 0x697773, skin: 0xd6c09e, accent: 0x6d495e },
    notes: [
      '',
      '',
      'Cheveux blonds attachés, lunettes rondes et épaisse veste sombre à manches grises.',
    ],
  },
  michiro: {
    source: `${wiki}Episode_67_(2011)`,
    sources: animeReference('Chapter_153', 'Michirou (2011).png'),
    common: {
      clothing: 'civilian',
      hairStyle: 'swept',
      faceFeatures: { eyes: 'round', cheek: 0.157, jaw: 0.079, nose: 1.26, brow: 0.78 },
    },
    anime: {
      face: 'narrow',
      expression: 'anxious',
      hair: 0x2d2626,
      jacket: 0x5d364f,
      shirt: 0xa19286,
      skin: 0xaa806c,
      clothing: 'civilian',
    },
  },
  mukanaki: {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Mukanaki',
    common: {
      hairStyle: 'swept',
      hair: 0x252326,
      signatures: ['mutton-chops'],
      clothing: 'civilian',
    },
    notes: [
      'Cheveux noirs coiffés avec soin, favoris épais et bande verticale sur chaque manche.',
      'Cheveux noirs et favoris épais. La teinte des manches reste à confirmer.',
      'Cheveux noirs et favoris épais.',
    ],
  },
  'wong-ho': {
    source: `${wiki}Wong_Ho#Appearance`,
    sources: animeReference('Wong_Ho', 'Wong Ho 2011.png'),
    common: {},
    anime: { hairStyle: 'bowl', hair: 0x332738, jacket: 0x544235, shirt: 0xe0d5be, skin: 0xd3a382 },
  },
  'wong-li': {
    source: `${wiki}Wong_Li#Appearance`,
    sources: animeReference('Wong_Li', 'Wong Li 2011.png'),
    common: {},
    anime: { jacket: 0xc3d0ca, shirt: 0xc3d0ca, hair: 0x232836 },
  },
  manheim: {
    source: `${wiki}Manheim#Appearance`,
    sources: animeReference('Manheim', 'Manheim 2011.png'),
    common: {},
    anime: { jacket: 0xafc25d, shirt: 0x455b52, accent: 0x70374c, hair: 0x332a2f },
  },
  yabibi: {
    source: `${wiki}Yabibi#Appearance`,
    sources: animeReference('Yabibi', 'Yabibi 2011.png'),
    common: {},
    anime: { jacket: 0x8c83c0, shirt: 0x8c83c0, trousers: 0x8c83c0, hair: 0xc5c8bb },
  },
  hanse: {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Hanse',
    sources: animeReference('Hanse', 'Hanse 2011.png'),
    common: {},
    ova: { skin: 0x926048, hair: 0x2c2524 },
    anime: {
      hairStyle: 'military',
      hair: 0xb4a557,
      skin: 0xc7a586,
      jacket: 0xc9d1c5,
      shirt: 0xc9d1c5,
    },
  },
  'zetsk-bellam': {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Zetsk-Bellam',
    common: {},
    ova: { hair: 0x654836 },
    anime: { hair: 0x5f496a },
  },
  'femme-de-la-quete-de-la-plage': {
    source: `${wiki}Plot_of_Beach_NPC#Appearance`,
    sources: reference('Plot_of_Beach_NPC', 'Plot of beach NPC EP86 99.png'),
    common: {},
    ova: { hair: 0x373040, jacket: 0x7d5065, shirt: 0x7d5065, accent: 0x99687b },
  },
  'autres-pirates-de-soufrabi': {
    source: `${wiki}Greed_Island_Convicts`,
    sources: reference('Greed_Island_Convicts', 'Greed Island Convicts Epis 83 1999.png'),
    common: {},
    ova: { jacket: 0x787777, shirt: 0x787777, trousers: 0x4777a3, accent: 0x283a54 },
  },
}
