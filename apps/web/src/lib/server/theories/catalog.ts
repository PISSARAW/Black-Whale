import { internationalTheories } from './fans/international'
import { youtubeTheories } from './fans/youtube'
import { fanTheories } from './fans'
import { validateRegistry, type Theory } from './registry'
import { withRedditPassages } from './redditPassages'
import { withWrittenPassages } from './writtenPassages'
import { withVideoPassages } from './videoPassages'

const entries: Theory[] = [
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
          fr: 'OneEyedKing écarte Kurapika au cours de son raisonnement par élimination. Il privilégie un garde de Luzurus. La fiche teste la piste écartée.',
          en: 'OneEyedKing eliminates Kurapika and favors one of Luzurus’s guards. This entry tests the discarded possibility.',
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
          fr: 'RVANIME doute surtout de la filiation de Tserriednich. Il reste moins catégorique sur les autres princes et examine notamment Luzurus.',
          en: 'RVANIME especially doubts Tserriednich’s paternity. He is less certain about the other princes and considers Luzurus.',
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
]

export const theories = validateRegistry(
  entries.map(withVideoPassages).map(withRedditPassages).map(withWrittenPassages),
)
