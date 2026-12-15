import type { Locale } from '$lib/i18n/config'
import type { SearchDocument } from './siteSearchRanking'

type Fact = {
  id: string
  aliases?: string[]
  people: string[]
  chapters: number[]
  ability?: { id: string; after: number }
  en: [string, string]
  fr: [string, string]
}

// Separate later disclosures so a new clue never replaces an earlier, readable answer.
const facts: Fact[] = [
  {
    id: 'contagion',
    aliases: ["How does Morena's Contagion work?", 'Contagion Morena HxH'],
    people: ['morena-prudo'],
    chapters: [378],
    ability: { id: 'contagion', after: 375 },
    en: [
      'How does Morena Prudo’s Contagion work?',
      'Morena can infect up to 22 people through her saliva. Recruits gain levels by killing. At level 20 they develop a Nen ability. At level 100 they can start their own group.',
    ],
    fr: [
      'Comment fonctionne Contagion, le pouvoir de Morena Prudo ?',
      'Morena peut infecter jusqu’à 22 personnes par sa salive. Les recrues montent de niveau en tuant. Au niveau 20, elles développent un pouvoir de Nen. Au niveau 100, elles peuvent créer leur propre groupe.',
    ],
  },
  {
    id: 'parallel-future',
    people: ['prince-tserriednich'],
    chapters: [385, 387],
    ability: { id: 'parallel-future', after: 393 },
    en: [
      'What is Tserriednich’s Nen ability?',
      'With his eyes closed and Zetsu active, Tserriednich sees the next ten seconds. He can act differently while people around him still perceive the predicted events. This explains what Theta saw when she fired.',
    ],
    fr: [
      'Quel est le pouvoir de Nen de Tserriednich ?',
      'Les yeux fermés, en Zetsu, Tserriednich voit les dix prochaines secondes. Il peut agir autrement tandis que son entourage perçoit encore la scène prévue. C’est ce qui explique ce que Theta a vu en tirant.',
    ],
  },
  {
    id: 'benjamin-baton',
    people: ['prince-benjamin'],
    chapters: [361],
    ability: { id: 'benjamin-baton', after: 361 },
    en: [
      'How does Benjamin Baton work?',
      'Benjamin inherits a Nen ability when its owner dies. The user must have graduated from Kakin’s Royal Military Academy, served in Benjamin’s private army and sworn loyalty to him.',
    ],
    fr: [
      'Comment fonctionne Benjamin Baton ?',
      'Benjamin hérite du pouvoir de Nen de son détenteur à sa mort. Celui-ci doit être diplômé de l’Académie militaire royale de Kakin, avoir intégré l’armée privée de Benjamin et lui avoir juré fidélité.',
    ],
  },
  {
    id: 'momoze',
    people: ['prince-momoze', 'tuffdy'],
    chapters: [368, 372],
    en: [
      'Who killed Prince Momoze?',
      'Tuffdy killed Momoze after her Guardian Spirit Beast exhausted her aura. Hanzo later identified him and obtained his confession.',
    ],
    fr: [
      'Qui a tué Momoze ?',
      'Tuffdy a tué Momoze après que sa bête de Nen a épuisé son aura. Hanzo a ensuite identifié le coupable et obtenu ses aveux.',
    ],
  },
  {
    id: 'twins',
    people: ['prince-kacho', 'prince-fugetsu'],
    chapters: [383],
    ability: { id: 'without-you', after: 383 },
    en: [
      'What happened to Kacho and Fugetsu?',
      'Kacho died during the twins’ escape attempt. Her Guardian Spirit Beast, Without You, took her form and returned to the Black Whale to protect Fugetsu.',
    ],
    fr: [
      'Que sont devenues Kacho et Fugetsu ?',
      'Kacho est morte pendant la tentative de fuite des jumelles. Sa bête de Nen, Without You, a pris son apparence et a rejoint Fugetsu à bord du Black Whale pour la protéger.',
    ],
  },
  {
    id: 'longhi',
    aliases: ['Who are Beyond Netero’s children?', 'Qui sont les enfants de Beyond Netero ?'],
    people: ['beyond-netero', 'longhi'],
    chapters: [401],
    en: [
      'Who are Beyond Netero’s children according to Longhi?',
      'Longhi tells Kurapika that she is Beyond’s daughter. She suspects that one of Kakin’s princes is also his child. Her testimony does not identify a prince.',
    ],
    fr: [
      'Qui sont les enfants de Beyond Netero selon Longhi ?',
      'Longhi dit à Kurapika qu’elle est la fille de Beyond. Elle soupçonne aussi l’un des princes de Kakin d’être son enfant, sans pouvoir l’identifier.',
    ],
  },
  {
    id: 'furykov',
    people: ['beyond-netero', 'furykov'],
    chapters: [415],
    en: [
      'What connects Furykov to Beyond Netero?',
      'The archive identifies Furykov as one of Beyond’s children. His birthmark leads him to confront Beyond about the sacrificial curse.',
    ],
    fr: [
      'Quel lien unit Furykov à Beyond Netero ?',
      'L’archive identifie Furykov comme l’un des enfants de Beyond. Sa marque de naissance le pousse à interroger Beyond sur la malédiction sacrificielle.',
    ],
  },
  {
    id: 'room-1014',
    aliases: ['Which floor is Kurapika on in chapter 366?'],
    people: ['kurapika', 'prince-woble'],
    chapters: [366],
    en: [
      'Where is Kurapika protecting Woble in chapter 366?',
      'Kurapika returns with Queen Oito and the baby to room 1014 on Tier 1 after meeting Zhang Lei. Babimyna has replaced Vincent among the guards.',
    ],
    fr: [
      'Où Kurapika protège-t-il Woble au chapitre 366 ?',
      'Après sa rencontre avec Zhang Lei, Kurapika regagne la chambre 1014 du premier pont avec la reine Oito et le bébé. Babimyna a remplacé Vincent parmi les gardes.',
    ],
  },
]
export function characterAnswers(locale: Locale, limit?: number, person?: string) {
  const cap = limit ?? Infinity
  return facts
    .filter((f) => Math.max(...f.chapters) <= cap && (!person || f.people.includes(person)))
    .map((f) => ({
      id: f.id,
      person: f.people[0],
      question: f[locale][0],
      answer: f[locale][1],
      chapters: f.chapters,
      ability: f.ability && f.ability.after <= cap ? f.ability.id : null,
    }))
}

export function characterAnswerDocuments(): SearchDocument[] {
  return facts.map((f) => ({
    id: 'question:characters:' + f.id,
    kind: 'page',
    aliases: f.aliases,
    chapter: Math.max(...f.chapters),
    title: f.en[0],
    titleEn: f.en[0],
    titleFr: f.fr[0],
    href: '/characters#answer-' + f.id,
    text: f.en[0] + ' ' + f.fr[0],
    excerpt: f.en[1],
    excerptFr: f.fr[1],
    category: 'none',
    dated: true,
  }))
}
