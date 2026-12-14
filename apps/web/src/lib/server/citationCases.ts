import type { Locale } from '$lib/i18n/config'
import { questionTopic } from './voyageQuestions'

interface Case {
  slug: string
  cards: string[]
  en: [string, string, string]
  fr: [string, string, string]
}

// Resolve dependencies against the same filtered cards as the public reader.
// A missing source withholds the whole argument, including its heading and URL.
const cases: Case[] = [
  {
    slug: 'suite-1014',
    cards: ['q1', 'q2'],
    en: [
      'How many guards were found on departure day?',
      'Woody is discovered in the bathroom. Four other guards are found in the corridor. Counting the two discoveries gives five people.',
      'The count alone cannot identify the attacker.',
    ],
    fr: [
      'Combien de gardes retrouve-t-on le jour du départ ?',
      'Woody est retrouvé dans la salle de bains. Quatre autres gardes sont découverts dans le couloir. Les deux découvertes concernent donc cinq personnes.',
      'Ce décompte ne permet pas d’identifier le responsable.',
    ],
  },
  {
    slug: 'nen-lessons',
    cards: ['q1', 'q3'],
    en: [
      'What do two raised hands tell us?',
      'Of the sixteen delegates, Furykov and Belerainte declare that they already know Nen. That is one in eight.',
      'This measures what the class admits. It cannot establish how many other students know Nen.',
    ],
    fr: [
      'Que prouvent les deux mains levées ?',
      'Sur seize délégués, Furykov et Belerainte déclarent connaître le Nen, soit une personne sur huit.',
      'Ce rapport mesure les déclarations. Il ne révèle pas combien d’autres élèves maîtrisent le Nen.',
    ],
  },
  {
    slug: 'silent-majority',
    cards: ['q2', 'q4', 'q6'],
    en: [
      'Silent Majority inside and outside the classroom',
      'Loberry sees the doll. Barrigen is drained of blood in class. Myuhan is attacked outside the classroom. Place each witness and victim separately on a timeline.',
      'The two locations alone cannot establish the range of the ability.',
    ],
    fr: [
      'Silent Majority dans la classe et hors de la classe',
      'Loberry voit la poupée. Barrigen perd son sang pendant le cours. Myuhan est attaqué à l’extérieur. Une chronologie doit distinguer le témoin et les deux victimes.',
      'Ces deux lieux ne suffisent pas à établir la portée du pouvoir.',
    ],
  },
  {
    slug: 'twins',
    cards: ['q5', 'q6', 'q8'],
    en: [
      'What happens during the escape?',
      'Melody plays for three minutes. The sisters take the emergency route and Keeney launches their pod. Fugetsu returns through the passage.',
      'Three minutes is the length of the solo. The full escape has no such measured duration here.',
    ],
    fr: [
      'Comment reconstituer la fuite des deux sœurs ?',
      'Melody joue pendant trois minutes. Les sœurs empruntent la voie de secours et Keeney lance leur capsule. Fugetsu revient par le passage.',
      'Les trois minutes mesurent le solo. La durée totale de la fuite reste indéterminée.',
    ],
  },
  {
    slug: 'theta',
    cards: ['q4', 'q5', 'q8', 'q9'],
    en: [
      'One shot from two points of view',
      'Compare Theta’s Zetsu exercise with the fourth prince’s ten seconds of foresight. The second account revisits the same shot.',
      'Salkov enters afterwards. His testimony cannot independently establish the instant of the shot.',
    ],
    fr: [
      'Un seul tir, deux points de vue',
      'Rapprochez l’exercice de Zetsu de Theta des dix secondes de précognition du quatrième prince. Le second récit revient sur le même tir.',
      'Salkov entre après le tir. Il ne peut pas témoigner directement du moment où Theta fait feu.',
    ],
  },
  {
    slug: 'heil-ly',
    cards: ['q2', 'q5', 'q6'],
    en: [
      'How to map the threshold of room 3101',
      'Draw the corridor, the threshold and the destination separately. Tassi is transferred. Hinrigh later carries a transmitter across while Phinks and Ken’i stay outside.',
      'A transfer connects two places without establishing that they share a wall.',
    ],
    fr: [
      'Comment cartographier le seuil de la 3101 ?',
      'Distinguez le couloir, le seuil et la destination. Tassi est transféré. Plus tard, Hinrigh franchit le seuil avec un émetteur tandis que Phinks et Ken’i restent dehors.',
      'Un transfert relie deux lieux sans prouver qu’ils partagent un mur.',
    ],
  },
  {
    slug: 'royal-family',
    cards: ['q1', 'q2'],
    en: [
      'Two different pieces of lineage evidence',
      'Longhi describes her own relationship to Beyond. Kacho’s letter names Unma as Halkenburg’s mother. Keep these statements separate in a family tree.',
      'The letter alone does not identify the royal child Longhi is looking for.',
    ],
    fr: [
      'Deux indices de filiation distincts',
      'Longhi révèle son propre lien avec Beyond. La lettre de Kacho désigne Unma comme mère de Halkenburg. Dans un arbre généalogique, ces informations occupent deux branches distinctes.',
      'La lettre seule ne permet pas d’identifier l’enfant royal recherché par Longhi.',
    ],
  },
  {
    slug: 'halkenburg',
    cards: ['q3', 'q5', 'q7'],
    en: [
      'Whose movements are we tracking?',
      'The case of Shikaku and the later transfer to Balsamilco show why a timeline needs separate columns for the visible body and its occupant.',
      'Seeing a familiar face is insufficient evidence of the speaker’s identity.',
    ],
    fr: [
      'De qui suit-on les déplacements ?',
      'Le cas de Shikaku puis le transfert dans le corps de Balsamilco expliquent l’intérêt de deux colonnes dans une chronologie. L’une identifie le corps visible, l’autre son occupant.',
      'Un visage familier ne suffit pas pour identifier la personne qui parle.',
    ],
  },
  {
    slug: 'hisoka',
    cards: ['q5', 'q6', 'q7'],
    en: [
      'How to date the Hisoka reveal',
      'Keep the earlier encounter under the description “a man resembling Hisoka”. The casino scene later distinguishes Hisoka from Bonolenov in disguise.',
      'A retrospective identification should carry the chapter of the reveal, even when discussing an earlier scene.',
    ],
    fr: [
      'Comment dater la révélation sur Hisoka ?',
      'Conservez la mention « un homme qui ressemble à Hisoka » pour la rencontre initiale. La scène du casino permet ensuite de distinguer Hisoka de Bonolenov déguisé.',
      'Une identification rétrospective doit porter la date de la révélation, même pour commenter une scène antérieure.',
    ],
  },
  {
    slug: 'morena',
    cards: ['q4', 'q7', 'q8', 'q9'],
    en: [
      'Morena’s game in three steps',
      'The negotiation opens with the cards. The kiss gives Borksen a response card and meets a condition of Contagion. Her Yes brings her into the Heil-Ly at level zero.',
      'Fulfilling one condition does not by itself establish that Borksen has joined.',
    ],
    fr: [
      'Le jeu de Morena en trois temps',
      'La négociation commence avec les cartes. Le baiser donne à Borksen une carte de réponse et remplit une condition de Contagion. Son « oui » la fait entrer chez les Heil-Ly au niveau zéro.',
      'Remplir une condition ne suffit pas à établir que Borksen a rejoint le groupe.',
    ],
  },
]

export function citationCases(locale: Locale, limit?: number) {
  return cases.flatMap((item) => {
    const topic = questionTopic(item.slug, locale, limit)
    if (!topic) return []
    const sources = topic.cards.filter((card) => item.cards.includes(card.id))
    if (sources.length !== item.cards.length) return []
    const [title, analysis, caution] = item[locale]
    const chapters = [...new Set(sources.flatMap((card) => card.chapters))].sort((a, b) => a - b)
    return [
      {
        id: item.slug,
        title,
        analysis,
        caution,
        chapters,
        links: sources.map((card) => ({ href: topic.path + '#' + card.id, label: card.question })),
      },
    ]
  })
}
