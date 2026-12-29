import type { Locale } from '$lib/i18n/config'

type Text = [string, string]
interface Case {
  key: string
  question: Text
  evidence: [string, ...Text][]
  hypothesis: Text
}
const files: Case[] = [
  {
    key: 'silent',
    question: ['Who controls Silent Majority?', 'Qui contrôle Silent Majority ?'],
    evidence: [
      [
        'ch-369-silent-majority-possesses-loberry',
        'Loberry can see the doll.',
        'Loberry voit la poupée.',
      ],
      [
        'ch-369-kurapika-asks-who-already-knows-nen',
        'Four Nen users stay silent.',
        'Quatre initiés gardent le silence.',
      ],
      [
        'ch-370-silent-majority-kills-barrigen',
        'Barrigen dies in eleven seconds.',
        'Barrigen meurt en onze secondes.',
      ],
      [
        'ch-376-silent-majority-kills-myuhan',
        'The next attack targets Myuhan away from the class.',
        'Myuhan est frappé aux toilettes.',
      ],
    ],
    hypothesis: [
      'Could the witness also be the user? Seeing the doll alone establishes no control.',
      'Le témoin pourrait-il être l’utilisateur ? Voir la poupée ne prouve pas qu’on la contrôle.',
    ],
  },
  {
    key: 'twins',
    question: ['Did both twins escape?', 'Les deux sœurs ont-elles réussi à fuir ?'],
    evidence: [
      [
        'ch-383-melody-covers-the-twins-escape',
        'Melody begins her solo.',
        'Melody commence son solo.',
      ],
      [
        'ch-383-kacho-and-fugetsu-attempt-to-escape',
        'Kacho and Fugetsu try to leave together.',
        'Kacho et Fugetsu tentent de partir ensemble.',
      ],
      [
        'ch-383-kacho-dies-and-without-you-awakens',
        'Kacho dies. Her guardian takes her appearance.',
        'Kacho meurt. Sa bête gardienne prend son apparence.',
      ],
    ],
    hypothesis: [
      'Does seeing Kacho prove she survived?',
      'Voir Kacho prouve-t-il qu’elle a survécu ?',
    ],
  },
  {
    key: 'lineage',
    question: [
      'Which heir could be related to Beyond?',
      'Quel héritier pourrait être lié à Beyond ?',
    ],
    evidence: [
      [
        'ch-401-longhi-offers-kurapika-a-binding-alliance',
        'Longhi explains her investigation to Kurapika.',
        'Longhi expose son enquête à Kurapika.',
      ],
    ],
    hypothesis: [
      'Longhi suspects Beyond fathered a prince. Her account does not identify one.',
      'Longhi soupçonne Beyond d’être le père d’un prince. Son récit ne permet pas de l’identifier.',
    ],
  },
  {
    key: 'rights',
    question: [
      'Does bodily death end Halkenburg’s claim?',
      'La mort du corps exclut-elle Halkenburg de la succession ?',
    ],
    evidence: [
      [
        'ch-404-halkenburg-takes-balsamilco-s-body',
        'Halkenburg takes over Balsamilco’s body.',
        'Halkenburg prend le corps de Balsamilco.',
      ],
      ['ch-404-halkenburg-s-body-dies', 'His original body dies.', 'Son corps d’origine meurt.'],
      [
        'ch-411-halkenburg-calls-benjamin-from-balsamilco-s-body',
        'Benjamin takes a call from his aide.',
        'Benjamin reçoit un appel de son aide de camp.',
      ],
      [
        'ch-413-halkenburg-s-burial-confirms-his-soul-survives',
        'Nasubi confirms his rights persist while his soul survives.',
        'Nasubi confirme que ses droits persistent tant que son âme survit.',
      ],
    ],
    hypothesis: [
      'Does the contest follow the body or the soul?',
      'La succession dépend-elle du corps ou de l’âme ?',
    ],
  },
]
export function warCases(chapter: number, locale: Locale) {
  const i = locale === 'fr' ? 1 : 0
  return files.flatMap((file) => {
    const evidence = file.evidence
      .map(([id, en, fr]) => ({ id, chapter: Number(id.split('-')[1]), text: i ? fr : en }))
      .filter((item) => item.chapter <= chapter)
    if (!evidence.length) return []
    const resolved = file.key === 'twins' || (file.key === 'rights' && chapter >= 413)
    return [
      {
        key: file.key,
        question: file.question[i],
        hypothesis: file.hypothesis[i],
        resolved,
        evidence,
      },
    ]
  })
}

export const caseEntries = files.map((file) => ({
  id: 'case:' + file.key,
  chapter: Number(file.evidence[0][0].split('-')[1]),
  title: file.question[0],
  titleFr: file.question[1],
  href: '/war?view=cases#' + file.key,
}))
