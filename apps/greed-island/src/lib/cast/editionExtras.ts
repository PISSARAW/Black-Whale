import type { EditionLook } from './editionLookTypes'

const wiki = 'https://hunterxhunter.fandom.com/wiki/'

/** Details from documented secondary appearances, including manga-only portraits. */
export const extraLooks = {
  'erbier-mano': {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Erbier-Mano',
    common: {
      hairStyle: 'bowl',
      clothing: 'civilian',
      jacket: 0x38353a,
      trousers: 0x3f3d41,
    },
  },
  hagakushi: {
    source: `${wiki}Hagakushi#Appearance`,
    common: {
      build: 'slim',
      shoulders: 1.035,
      face: 'narrow',
      hairStyle: 'ponytail',
      hair: 0x303b50,
      jacket: 0x292a30,
      shirt: 0x292a30,
      trousers: 0x27282d,
      accent: 0x777a7b,
      clothing: 'combat',
    },
    notes: [
      'Portrait d’un combattant masqué, au casque gris, à la queue de cheval et à la ceinture grise.',
      '',
      '',
    ],
  },
  jikono: {
    source: `${wiki}Jikono#Appearance`,
    common: { hair: 0xb9a689, clothing: 'civilian' },
  },
  linn: {
    source: `${wiki}Linn#Appearance`,
    common: {
      face: 'round',
      faceFeatures: { eyes: 'round', cheek: 0.163, jaw: 0.083 },
      hairStyle: 'short',
      clothing: 'civilian',
    },
  },
  luciart: {
    source: `${wiki}Luciart#Appearance`,
    common: { hairStyle: 'short', clothing: 'civilian' },
  },
  pisac: {
    source: `${wiki}Pisac#Appearance`,
    common: {
      build: 'slim', shoulders: 0.88, face: 'narrow',
      faceFeatures: { cheek: 0.152, jaw: 0.058, chin: 0.243, neck: 0.046 },
      hairStyle: 'curly', hair: 0x352a27, skin: 0x815b47, clothing: 'civilian',
      proportions: { hips: 0.87, limbs: 1.04 },
    },
  },
  redwood: {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Redwood',
    common: {
      face: 'round', faceFeatures: { nose: 0.83, jaw: 0.118 },
      hairStyle: 'slicked-back', hair: 0xa59c90, signatures: ['beard-full'],
    },
    ova: { hair: 0x828181 },
    anime: { hair: 0x71533d },
    notes: ['Barbe fournie et cheveux clairs peignés vers l’arrière.', 'Cheveux gris cendré.', 'Cheveux bruns.'],
  },
  shihael: {
    source: `${wiki}Shihael#Appearance`,
    common: {
      face: 'square',
      faceFeatures: { eyes: 'narrow', cheek: 0.173, jaw: 0.104, brow: 1.18 },
      hairStyle: 'wild', hair: 0x35312d, clothing: 'civilian',
    },
    ova: { hair: 0x272524 },
    anime: { hair: 0xcfb384, skin: 0xd4ac89 },
    iris: [0x37302a, 0x272424, 0x745741],
    notes: [
      'Pommettes saillantes, petits yeux et cheveux courts en désordre.',
      'Cheveux sombres et yeux noirs.',
      'Cheveux blonds et yeux bruns.',
    ],
  },
  tokharone: {
    source: `${wiki}Tokharone#Appearance`,
    common: {
      face: 'square',
      faceFeatures: { nose: 1.57, brow: 1.61, cheek: 0.177, jaw: 0.13 },
      hairStyle: 'military', expression: 'severe',
    },
    notes: ['Portrait avec les côtés rasés, le nez bulbeux et une ligne de mâchoire anguleuse.', '', ''],
  },
  'pirate-boxeur': {
    source: `${wiki}Pirate_boxer#Appearance`,
    common: {
      build: 'broad', shoulders: 1.12, face: 'round',
      faceFeatures: { nose: 1.62, brow: 1.58, cheek: 0.164, jaw: 0.117 },
      clothing: 'combat', jacket: 0xd8d1c5, shirt: 0xd8d1c5, trousers: 0x3c3942, accent: 0x27262e,
    },
  },
  'pirate-footballeur': {
    source: `${wiki}Pirate_footballer#Appearance`,
    common: {
      build: 'average', face: 'square',
      faceFeatures: { nose: 1.24, brow: 0.75, chin: 0.255, jaw: 0.126 },
      clothing: 'combat', jacket: 0xd8d1c5, shirt: 0xd8d1c5, trousers: 0x3c3942, accent: 0x27262e,
    },
  },
  'commercant-d-antokiba': {
    source: `${wiki}Antokiba_Trade_Shop_NPC#Appearance`,
    common: {
      build: 'broad', shoulders: 1.32, face: 'round', expression: 'tired',
      faceFeatures: { eyes: 'heavy', nose: 1.6, brow: 1.75, cheek: 0.179, jaw: 0.128 },
      hairStyle: 'spiked', hair: 0x342b28, clothing: 'combat', signatures: ['beard-full'],
      proportions: { torso: 1.05, hips: 1.16 },
    },
  },
  'roi-du-casino': {
    source: `${wiki}Casino_King#Appearance`,
    common: {
      hairStyle: 'pompadour', hair: 0x3b342e, clothing: 'civilian',
      shirt: 0xd4cbc0, jacket: 0xd4cbc0, trousers: 0x423e3e,
    },
  },
  'pnj-du-cat-diner': {
    source: `${wiki}Cat_Diner_NPC#Appearance`,
    common: {
      build: 'broad', shoulders: 1.18, face: 'round',
      faceFeatures: { eyes: 'round', cheek: 0.177, jaw: 0.102 },
      hairStyle: 'short', clothing: 'uniform',
      jacket: 0xe7e1d0, shirt: 0xe7e1d0, trousers: 0xd3cbbd, accent: 0x6a5a51,
    },
    notes: [
      'Chat anthropomorphe en tenue de chef, avec toque marquée et bout de la queue assombri.',
      'Chat anthropomorphe en tenue de chef, avec toque et queue.',
      'Chat anthropomorphe en tenue de chef, avec toque et queue.',
    ],
  },
  'fille-a-la-poussiere-d-or': {
    source: `${wiki}Gold_Dust_Girl#Appearance`,
    common: {
      build: 'slim', height: 0.88, frame: 'child', shoulders: 0.87, face: 'round', expression: 'tired',
      faceFeatures: { eyes: 'heavy', cheek: 0.153, jaw: 0.065, nose: 0.31, mouth: 0.053 },
      hairStyle: 'bun', clothing: 'gown',
    },
  },
  'garde-de-la-fille-a-la-poussiere-d-or': {
    source: `${wiki}Gold_Dust_Girl_Guard#Appearance`,
    common: {
      face: 'square', faceFeatures: { brow: 0.74, chin: 0.253, jaw: 0.118 }, expression: 'severe',
      hairStyle: 'swept', hair: 0x3b322d, clothing: 'suit',
      jacket: 0x39393f, trousers: 0x39393f, shirt: 0xddd5c8, accent: 0x484148,
    },
  },
  'responsable-du-port': {
    source: 'https://daddyjim.com/hunter-x-hunter/character/Harbormaster',
    common: {
      build: 'broad', shoulders: 1.27, face: 'round',
      faceFeatures: { eyes: 'narrow', nose: 1.68, brow: 1.56, cheek: 0.186, jaw: 0.133 },
      hairStyle: 'short', clothing: 'civilian',
      proportions: { hips: 1.2, torso: 1.07 },
    },
  },
  'commercant-de-masadora': {
    source: `${wiki}Masadora_Trade_Shop_NPC#Appearance`,
    common: {
      build: 'broad', shoulders: 1.29, face: 'square', expression: 'tired',
      faceFeatures: { eyes: 'heavy', cheek: 0.17, jaw: 0.132, nose: 1.45, brow: 1.57 },
      hairStyle: 'slicked-back', hair: 0x302a2a,
      clothing: 'combat', signatures: ['moustache'],
      proportions: { hips: 1.13, torso: 1.04 },
    },
  },
  'femme-de-la-quete-de-la-plage': {
    source: `${wiki}Plot_of_Beach_NPC#Appearance`,
    common: {
      build: 'slim', height: 0.93, shoulders: 0.89, face: 'narrow',
      faceFeatures: { eyes: 'doll', cheek: 0.145, jaw: 0.061, mouth: 0.055 },
      hairStyle: 'ponytail', clothing: 'combat',
      proportions: { hips: 0.94, shoulderSlope: 0.048 },
    },
  },
  'vendeur-de-cartes-de-sort': {
    source: `${wiki}Spell_Card_Shop_NPC#Appearance`,
    common: {
      build: 'slim', face: 'round',
      faceFeatures: { eyes: 'doll', cheek: 0.158, jaw: 0.077 },
      hairStyle: 'long', clothing: 'gown',
    },
    anime: { hair: 0xceaf71, jacket: 0x80a8be, shirt: 0x80a8be, trousers: 0x6b93a8, accent: 0x354e6e },
    iris: [0x4b4643, 0x4b4643, 0x628aae],
    notes: [
      'Robe, bijoux et chapeau à motif de grenouille.',
      '',
      'Cheveux blonds et yeux bleus, robe et chapeau bleu clair.',
    ],
  },
} satisfies Record<string, EditionLook>
