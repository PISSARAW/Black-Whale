import type { EditionLook } from './editionLookTypes'

const story = (episode: string) => `https://www.ntv.co.jp/hunterhunter/story/${episode}.html`
const manga = (chapter: number) => `https://hunterxhunter.fandom.com/wiki/Chapter_${chapter}`
const frame = (image: string) => `https://i.imgur.com/${image}.jpeg`
const troupe = (name: string) =>
  `https://www.ntv.co.jp/hunterhunter/character/images/genei_${name}.jpg`
const zepile2011 = 'https://www.ntv.co.jp/hunterhunter/character/images/other_zepail.gif'

export const ovaBrigadeWardrobe: Record<string, EditionLook> = {
  shalnark: {
    source: story('066'),
    sources: [manga(134), frame('deFCJto'), story('066')],
    common: {},
    ova: {
      hair: 0x8e7c56,
      jacket: 0x9f4f59,
      trousers: 0xb5b3aa,
      shirt: 0xd7d8cb,
      accent: 0x797566,
    },
    notes: [
      'Le dessin montre la coupe ronde et le haut sans manches.',
      'OAV 76, pendant la filature. Gilet rouge sourd, col crème et pantalon gris clair.',
      'Épisode 66. Gilet et pantalon lavande, bordures turquoise.',
    ],
  },
  'shizuku-murasaki': {
    source: troupe('shizu'),
    sources: [manga(134), frame('oah29dR'), troupe('shizu')],
    common: {},
    ova: {
      hair: 0x272633,
      jacket: 0x272632,
      trousers: 0x69768e,
      shirt: 0x292a37,
      accent: 0xb7a276,
    },
    notes: [
      'Carré court, lunettes rondes et haut couvrant.',
      'OAV 76. Col roulé noir, jean bleu grisé et lunettes rondes.',
      'Cheveux noir bleuté, haut noir et jean bleu.',
    ],
  },
  kortopi: {
    source: troupe('col'),
    sources: [
      manga(134),
      'https://images.wikia.com/hunterxhunter/images/3/3d/Shalnark_Shizuku_Kortopi_EP76_99_1.png',
      troupe('col'),
    ],
    common: {},
    ova: {
      frame: 'child',
      height: 0.93,
      skin: 0xe7d5c6,
      hairStyle: 'shaved',
      hair: 0xa5b3be,
      clothing: 'civilian',
      jacket: 0xd5d9de,
      shirt: 0xd5d9de,
      trousers: 0x4c4238,
      accent: 0x554539,
    },
    notes: [
      'Les cheveux couvrent presque tout le visage.',
      'OAV 76, à Rubicuta. Mèches gris argenté rabattues devant le visage, robe-manteau blanc grisé et bottes hautes brun foncé.',
      'Longues mèches gris bleuté et robe bleu pétrole.',
    ],
  },
  'machi-komacine': {
    source: troupe('machi'),
    sources: [manga(170), frame('Fe5mOGC'), troupe('machi')],
    common: {},
    ova: { hair: 0x56506d, jacket: 0xc3abc1, shirt: 0xdac6d5 },
    notes: [
      'Chapitre 170. Queue haute, haut croisé et taille ceinturée.',
      'OAV 72. Cheveux violet foncé et haut rose mauve dans le repaire.',
      'Cheveux roses, haut croisé lilas, short sombre et ceinture pourpre.',
    ],
  },
  'kalluto-zoldyck': {
    source: story('072'),
    sources: [manga(170), frame('b3kViH0'), story('072')],
    common: {},
    ova: {
      hairStyle: 'bob',
      hair: 0x141a22,
      jacket: 0x29466c,
      trousers: 0x203452,
      shirt: 0xe9d9cf,
      accent: 0xbc7e8d,
    },
    notes: [
      'Chapitre 170. Kimono sombre à manches larges et cheveux qui encadrent le visage.',
      'OAV 87. Kimono bleu nuit, obi rose et panneau jaune à fleurs blanches.',
      'Épisode 72. Carré noir à frange droite, kimono sombre et regard rose.',
    ],
  },
  zepile: {
    source: zepile2011,
    sources: [manga(124), frame('Mp9WQCg'), zepile2011],
    common: {
      hairStyle: 'military',
      signatures: [],
      expression: 'severe',
      face: 'square',
      faceFeatures: { eyes: 'heavy', cheek: 0.159, jaw: 0.112, brow: 0.84, nose: 1.17 },
    },
    ova: {
      skin: 0xd3aa8a,
      hair: 0x69232d,
      jacket: 0xc6636d,
      trousers: 0x353c3e,
      shirt: 0xeee9e2,
      accent: 0x1e4b46,
    },
    anime: { hair: 0x68442d, skin: 0xcc9673, shirt: 0xd0dadd, jacket: 0xb2b9bc },
    notes: [
      'Chapitre 124. Cheveux courts, sourcils épais et col ouvert.',
      'OAV 72. Cheveux ras et veste rose corail sur une chemise blanche ouverte.',
      'La fiche Nippon TV montre les cheveux bruns, les sourcils épais et un large col clair.',
    ],
  },
  kurapika: {
    source: story('060'),
    sources: [manga(124), frame('jJRa9lw'), story('060')],
    common: {},
    ova: {
      hair: 0xc89b34,
      jacket: 0x8ea99c,
      shirt: 0x293044,
      accent: 0xbb91c0,
    },
    notes: [
      'Chapitre 124. Kurapika quitte Yorknew avec Melody.',
      'OAV 71. Pendant sa convalescence, il porte un haut sombre et un col lilas sous une couverture verte.',
      'Les repères de l’anime reprennent sa silhouette et sa tenue de Yorknew.',
    ],
  },
  'commissaire-priseur': {
    source: story('059'),
    sources: [manga(121), frame('j9TH8Jy'), story('059')],
    common: {
      build: 'slim',
      face: 'narrow',
      hairStyle: 'bun',
      clothing: 'gown',
      jacket: 0x211c24,
      trousers: 0x211c24,
      shirt: 0x241c28,
    },
    ova: {
      hair: 0x904537,
      jacket: 0x1b171e,
      shirt: 0x6a2f58,
      accent: 0x438666,
    },
    anime: { hair: 0x684274, accent: 0x46805a },
    notes: [
      'Chapitre 121. Robe longue et coiffure à chignons.',
      'OAV 71. La commissaire porte trois chignons roux, une robe noire à pans magenta et un pendentif vert.',
      'Épisode 59. Robe noire, chevelure violette et bijou vert.',
    ],
  },
}
