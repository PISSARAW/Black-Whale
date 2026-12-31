import { follow } from './cast.server'
import type { Story } from './resolve.server'
export const phantom: Story = {
  work: 'phantom-rouge',
  title: ['Phantom Rouge', 'Phantom Rouge'],
  beats: [
    {
      site: 173,
      reference: ['Shanha · Investigation', 'Shanha · Enquête'],
      note: [
        'Gon and Killua follow the lead about Kurapika’s attacker in Shanha.',
        'Gon et Kirua enquêtent à Shanha sur l’agresseur de Kurapika.',
      ],
    },
    {
      site: 64,
      kind: 'memory',
      period: { beforeJourney: true },
      reference: ['Kurapika’s childhood', 'Enfance de Kurapika'],
      note: [
        'The film recalls Pairo and Kurapika in the Kurta village.',
        'Le film revient sur Pairo et Kurapika au village des Kurta.',
      ],
    },
    {
      site: 174,
      reference: ['Clock square', 'Place de l’horloge'],
      note: [
        'Gon and Killua meet Retsu in Totoria. The marker covers the district.',
        'Gon et Kirua rencontrent Retsu à Totoria. Le repère couvre tout le quartier.',
      ],
    },
    {
      site: 174,
      reference: ['Hotel', 'Hôtel'],
      note: [
        'The puppets attack at the hotel. Its precise location is unknown.',
        'Les marionnettes attaquent à l’hôtel. Son emplacement exact reste inconnu.',
      ],
    },
    {
      site: 174,
      reference: ['Mansion', 'Manoir'],
      note: [
        'The confrontation with Omokage takes place on the outskirts of Totoria.',
        'La confrontation avec Omokage a lieu en périphérie de Totoria.',
      ],
    },
  ],
}
const investigation = phantom.beats.filter((b) => b.kind !== 'memory')
export const detectives = [
  follow(phantom, { character: 'gon', name: ['Gon', 'Gon'], beats: investigation }),
  follow(phantom, { character: 'killua', name: ['Killua', 'Kirua'], beats: investigation }),
]
