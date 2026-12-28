import { follow } from './cast.server'
import type { Story, Beat } from './resolve.server'
const reference: Beat['reference'] = ['Sui Ishida · One-shot', 'Sui Ishida · Récit court']
export const past: Story = {
  work: 'hisoka-past',
  title: ['Hisoka’s Past · Sui Ishida', 'Le passé d’Hisoka · Sui Ishida'],
  beats: [
    {
      site: 175,
      reference,
      note: [
        'Moritonio discovers the young Hisoka in Glam Gas Land. The street is unidentified.',
        'Moritonio découvre le jeune Hisoka à Glam Gas Land. La rue reste inconnue.',
      ],
    },
    {
      site: 176,
      reference,
      note: [
        'Hisoka performs with Moritonio’s troupe at the Bar Jack Princess.',
        'Hisoka se produit avec la troupe de Moritonio au Bar Jack Princess.',
      ],
    },
    {
      site: 177,
      reference,
      note: [
        'The troupe performs at the Royal Glam. The subsequent confrontation has no separate pin.',
        'La troupe se produit au Royal Glam. La confrontation qui suit n’a pas de repère distinct.',
      ],
    },
  ],
}

export const circus = [
  follow(past, 'hisoka', ['Hisoka', 'Hisoka'], past.beats),
  follow(
    past,
    'moritonio',
    ['Moritonio', 'Moritonio'],
    past.beats.map((b, i) =>
      i === 0
        ? {
            ...b,
            note: [
              'The ringmaster meets Hisoka before the hotel performances.',
              'Le directeur du cirque rencontre Hisoka avant les spectacles dans les hôtels.',
            ],
          }
        : b,
    ),
  ),
]
