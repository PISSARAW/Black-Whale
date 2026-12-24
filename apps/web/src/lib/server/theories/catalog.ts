import { succWarCentralTheories } from './fans/succWarCentral'
import { coinTheories } from './coins'
import { internationalTheories } from './fans/international'
import { youtubeTheories } from './fans/youtube'
import { fanTheories } from './fans'
import { validateRegistry } from './registry'

export const theories = validateRegistry([
  {
    id: 'silent-majority-kurapika',
    versions: [
      {
        chapter: 370,
        title: {
          fr: 'Et si Kurapika contrôlait Silent Majority ?',
          en: 'Could Kurapika control Silent Majority?',
        },
        summary: {
          fr: 'OneEyedKing envisage que le professeur de Nen soit lui-même à l’origine des attaques pendant le cours.',
          en: 'OneEyedKing considers whether the Nen instructor himself is behind the attacks during class.',
        },
        sources: [
          {
            platform: 'YouTube',
            author: 'OneEyedKing',
            published: '2018-01-18',
            url: 'https://www.youtube.com/watch?v=YmuXNuEB_dM',
          },
        ],
        hypotheses: [
          {
            id: 'operator',
            actors: ['kurapika', 'loberry'],
            claim: {
              fr: 'Kurapika dirige la poupée qui apparaît auprès de Loberry.',
              en: 'Kurapika controls the doll that appears near Loberry.',
            },
            test: {
              fr: 'Identifier qui donne ses ordres à la poupée lors de cette scène.',
              en: 'Identify who gives the doll orders in that scene.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'beyond-no-royal-child',
    versions: [
      {
        chapter: 410,
        title: {
          fr: 'Beyond a-t-il vraiment un enfant parmi les princes ?',
          en: 'Does Beyond really have a child among the princes?',
        },
        summary: {
          fr: 'RVANIME conteste la filiation supposée de Tserriednich et étend cette objection à tous les candidats à la succession.',
          en: 'RVANIME questions Tserriednich’s presumed parentage and extends that objection to every succession candidate.',
        },
        sources: [
          {
            platform: 'YouTube',
            author: 'RVANIME',
            published: '2025-09-26',
            url: 'https://www.youtube.com/watch?v=1pEg1dy9aAA',
          },
        ],
        hypotheses: [
          {
            id: 'fourth-prince',
            actors: ['beyond-netero', 'prince-tserriednich'],
            claim: {
              fr: 'Beyond n’est pas le père biologique de Tserriednich.',
              en: 'Beyond is not Tserriednich’s biological father.',
            },
            test: {
              fr: 'Vérifier la filiation du quatrième prince à partir d’une révélation explicite.',
              en: 'Look for explicit confirmation of the fourth prince’s parentage.',
            },
          },
          {
            id: 'all-princes',
            actors: ['beyond-netero'],
            claim: {
              fr: 'Aucun des quatorze princes n’est un enfant biologique de Beyond.',
              en: 'None of the fourteen princes is Beyond’s biological child.',
            },
            test: {
              fr: 'Une seule filiation confirmée suffirait à réfuter cette proposition.',
              en: 'One confirmed biological child among the princes would disprove this claim.',
            },
          },
        ],
      },
    ],
  },
  ...fanTheories,
  ...youtubeTheories,
  ...internationalTheories,
  ...coinTheories,
  ...succWarCentralTheories,
])
