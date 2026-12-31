import type { EditionLook } from './editionLookTypes'

export const ovaGoreinuWardrobe = {
  goreinu: {
    source: 'https://www.animecharactersdatabase.com/characters.php?id=122857',
    common: {},
    ova: {
      hair: 0x282e29,
      hairStyle: 'spiked',
      skin: 0xd7a28a,
      clothing: 'civilian',
      jacket: 0x322033,
      shirt: 0x322033,
      trousers: 0xc3c3cf,
      accent: 0xd4e0df,
    },
    notes: [
      'Haut rayé sans manches et pantalon uni.',
      'Cheveux noirs courts, gilet prune sombre à col montant et passepoil blanc bleuté, pantalon gris clair.',
      'Gilet violet sombre à liserés clairs et col relevé.',
    ],
  },
} satisfies Record<string, EditionLook>
