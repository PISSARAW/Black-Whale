import type { EditionLook } from './editionLookTypes'

export const animeFallbackWardrobe = {
  'isaac-de-l-alliance-de-nickes': {
    source: 'https://hunterxhunter.fandom.com/wiki/Isaac/Image_Gallery',
    common: {
      face: 'narrow',
      faceFeatures: { eyes: 'narrow', nose: 1.4, jaw: 0.102 },
      hairStyle: 'swept',
      signatures: ['moustache'],
    },
    anime: {
      clothing: 'combat',
      skin: 0xe7d6ba,
      hair: 0x7d7c72,
      jacket: 0x20485f,
      shirt: 0xd5e1b4,
      accent: 0xc3d0d5,
    },
    notes: [
      '',
      '',
      'Cheveux gris balayés sur le côté, fine moustache et gilet bleu pétrole à bordure claire sur un haut vert pâle.',
    ],
  },
  sabazushi: {
    source: 'https://ameblo.jp/iikagennnishite/entry-12121191597.html',
    common: {
      face: 'square',
      faceFeatures: { eyes: 'heavy', brow: 1.35 },
      hairStyle: 'short',
      signatures: ['moustache'],
    },
    anime: {
      clothing: 'uniform',
      hair: 0x332a24,
      jacket: 0x3e4a39,
      shirt: 0x3e4a39,
      trousers: 0x393e34,
      accent: 0x773b3a,
    },
    notes: ['', '', 'Béret bordeaux, haut vert militaire et moustache épaisse.'],
  },
} satisfies Record<string, EditionLook>
