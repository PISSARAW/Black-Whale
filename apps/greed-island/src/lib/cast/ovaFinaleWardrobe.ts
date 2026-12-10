import type { EditionLook } from './editionLookTypes'

const wiki = 'https://hunterxhunter.fandom.com/wiki/'
const episodeUrl =
  'https://archive.org/download/hunter-x-hunter-ova-greed-island-77/Hunter%20x%20Hunter%20-%20Ova%20Greed%20Island%20Final%20-%2092.mp4'
const finale = (seconds: number) => `${episodeUrl}#t=${seconds}`
const astaTeam = 'https://images.wikia.com/hunterxhunter/images/d/d6/Asta_team_HXH_99_EP83.png'
const boxing = 'https://images.wikia.com/hunterxhunter/images/6/63/Yabibi_Montreux_EP83_99_2.png'

export const ovaFinaleWardrobe = {
  asta: {
    source: astaTeam,
    common: {},
    ova: {
      hair: 0x99805b,
      jacket: 0x772432,
      shirt: 0x772432,
      trousers: 0xb9b2b4,
      accent: 0x877785,
    },
    notes: [
      '',
      'À Soufrabi, débardeur rouge sombre et pantalon gris clair, cheveux courts brun doré.',
      '',
    ],
  },
  amana: {
    source: astaTeam,
    common: {},
    ova: { hairStyle: 'bob', hair: 0x432d2c, jacket: 0xa9798a, shirt: 0xa9798a, accent: 0x987283 },
    notes: ['', 'À Soufrabi, robe rose poudré sans manches et carré brun à mèche de côté.', ''],
  },
  manheim: {
    source: astaTeam,
    common: {},
    ova: {
      hair: 0x372b25,
      jacket: 0x9ca795,
      shirt: 0x9ca795,
      trousers: 0x383c46,
      accent: 0x5d6758,
    },
    notes: ['', 'T-shirt vert sauge, casquette olive portée de côté et pantalon sombre.', ''],
  },
  montreux: {
    source: boxing,
    common: {},
    ova: {
      hair: 0xd8b773,
      skin: 0xe7d2b5,
      jacket: 0x557ca1,
      shirt: 0x557ca1,
      trousers: 0xd4d8d6,
      accent: 0xa52b35,
    },
    notes: [
      '',
      'Sur le ring de Soufrabi, débardeur bleu, pantalon clair et gants de boxe rouges à poignets blancs.',
      '',
    ],
  },
  yabibi: {
    source: boxing,
    common: {},
    ova: { hair: 0xb8bdc7, jacket: 0x6d5943, shirt: 0x6d5943, accent: 0xd6b467 },
    notes: ['', 'Haut brun à capuche jaune ocre et cheveux gris clair sur les côtés.', ''],
  },
  michiro: {
    source: 'https://images.wikia.com/hunterxhunter/images/4/42/Michirou_1999.png',
    common: {},
    ova: {
      hairStyle: 'short',
      hair: 0x24271e,
      skin: 0xe9aa72,
      jacket: 0x4c603e,
      shirt: 0x4c603e,
      accent: 0x62744c,
    },
    notes: [
      '',
      'La capture de l’OAV montre les cheveux noirs courts et le haut à col vert mousse.',
      '',
    ],
  },
  'pnj-du-cat-diner': {
    source: `${wiki}Cat_Diner_NPC`,
    sources: [
      `${wiki}Chapter_129`,
      'https://archive.org/download/hunter-x-hunter-ova-greed-island-77/Hunter%20x%20Hunter%20-%20Ova%20Greed%20Island%20-%2074.mp4#t=955',
      `${wiki}Episode_61_(2011)`,
    ],
    common: {},
    notes: [
      '',
      'Chat rose pâle en veste de cuisinier blanche, avec un emblème vert à deux yeux sur la toque.',
      '',
    ],
  },
  'kirua-zoldyck-killua': {
    source: `${wiki}Killua_Zoldyck/Image_Gallery`,
    sources: [`${wiki}Chapter_127`, finale(330), `${wiki}Killua_Zoldyck/Image_Gallery`],
    common: {},
    ova: {
      jacket: 0xc4afd0,
      shirt: 0x522837,
      trousers: 0x343448,
      accent: 0xd5ccdc,
    },
    notes: [
      '',
      'Dans le dernier OAV, t-shirt lavande sur un sous-pull bordeaux à col montant et pantalon bleu nuit à bandes claires.',
      '',
    ],
  },
  'gashta-bellam': {
    source: `${wiki}Gashta_Bellam#Appearance`,
    sources: [`${wiki}Chapter_183`, finale(255), `${wiki}Gashta_Bellam/Image_Gallery`],
    common: {},
    ova: {
      hair: 0x302b26,
      skin: 0xcaa783,
      clothing: 'combat',
      jacket: 0x604365,
      shirt: 0x604365,
      trousers: 0xd7e0df,
      accent: 0xeee7b5,
    },
    notes: [
      '',
      'Gilet violet sans manches à revers crème dentelé et pantalon gris très clair.',
      '',
    ],
  },
  'zetsk-bellam': {
    source: `${wiki}Zetsk_Bellam#Appearance`,
    sources: [`${wiki}Chapter_183`, finale(255), `${wiki}Zetsk_Bellam/Image_Gallery`],
    common: {},
    ova: {
      hair: 0x443d24,
      skin: 0xd0ad93,
      jacket: 0xd5cdd7,
      shirt: 0xd5cdd7,
      trousers: 0x974859,
      accent: 0x514050,
      signatures: [],
    },
    notes: ['', 'Gilet gris lilas sans manches à revers prune dentelé, pantalon bordeaux.', ''],
  },
} satisfies Record<string, EditionLook>
