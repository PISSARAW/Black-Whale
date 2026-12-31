import { account } from './reviewed.server'

// Chapter 65, family recollections. The harbour and the house are not implied.
export const islandHistory = [
  account(
    { id: 'ging-leaves', chapter: 65, speaker: 'Mito', text: 'Ging left Whale Island.' },
    {
      actor: 'ging',
      site: 14,
      note: [
        'Mito remembers Ging leaving the island to become a Hunter.',
        'Mito se souvient du départ de Ging pour devenir Hunter.',
      ],
    },
  ),
  account(
    {
      id: 'ging-returns',
      chapter: 65,
      speaker: 'Grandmother',
      text: 'Ging returned to Whale Island.',
    },
    {
      actor: 'ging',
      site: 14,
      note: [
        'Mito’s grandmother remembers Ging coming back with baby Gon.',
        'La grand-mère de Mito se souvient du retour de Ging avec Gon bébé.',
      ],
    },
  ),
]
