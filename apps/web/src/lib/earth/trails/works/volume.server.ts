import { follow } from './cast.server'
import type { Beat, Story } from './resolve.server'
const first: Beat['reference'] = ['Volume 0 · Part 1', 'Volume 0 · Partie 1']
const second: Beat['reference'] = ['Volume 0 · Part 2', 'Volume 0 · Partie 2']
export const volume: Story = {
  work: 'volume-zero',
  title: ['Kurapika’s Memories · Volume 0', 'Souvenirs de Kurapika · Volume 0'],
  beats: [
    {
      site: 64,
      visit: { venue: 'he-064', stay: 'home' },
      reference: first,
      note: [
        'Kurapika grows up in the hidden Kurta village.',
        'Kurapika grandit dans le village isolé des Kurta.',
      ],
    },
    {
      site: 131,
      reference: first,
      note: [
        'Kurapika challenges the elder’s restriction on travel.',
        'Kurapika conteste l’interdiction de quitter le village auprès du doyen.',
      ],
    },
    {
      site: 63,
      reference: first,
      kind: 'memory',
      period: { beforeJourney: true },
      note: [
        'Kurapika and Pairo remember helping Sheila in the forest. The exact clearing is unknown.',
        'Kurapika et Pairo se souviennent d’avoir aidé Sheila dans la forêt. La clairière reste inconnue.',
      ],
    },
    {
      site: 63,
      reference: first,
      note: [
        'The boys ride through Lukso for the final test.',
        'Les garçons traversent Lukso à dos de Piko pour la dernière épreuve.',
      ],
    },
    {
      site: 65,
      reference: second,
      note: [
        'Kurapika and Pairo shop in Nancha, where a staged confrontation tests Kurapika.',
        'Kurapika et Pairo font leurs courses à Nancha. Une provocation organisée met Kurapika à l’épreuve.',
      ],
    },
    {
      site: 64,
      visit: { venue: 'he-064', stay: 'homecoming' },
      reference: second,
      note: [
        'The boys return to the village. Kurapika obtains permission to leave.',
        'Les garçons rentrent au village. Kurapika obtient la permission de partir.',
      ],
    },
    {
      site: 64,
      reference: second,
      kind: 'context',
      note: [
        'The report comes six weeks after Kurapika leaves. It does not place him at the massacre.',
        'Le récit du massacre intervient six semaines après le départ de Kurapika. Rien ne le situe alors au village.',
      ],
    },
  ],
}

export const childhood = [
  follow(volume, {
    character: 'kurapika',
    name: ['Kurapika', 'Kurapika'],
    beats: volume.beats.filter((b) => b.kind !== 'context'),
  }),
  follow(volume, {
    character: 'pairo',
    name: ['Pairo', 'Pairo'],
    beats: volume.beats.filter((b) => b.site !== 131 && b.kind !== 'context'),
  }),
]
