import { theories } from './catalog'
import { registryAt } from './registry'

type Copy = { fr: string; en: string }
type Mystery = { slug: string; question: Copy; intro: Copy; ids: string[] }
const bw = (...ids: number[]) => ids.map((id) => 'bw-' + String(id).padStart(3, '0'))

// The first two visible entries form the suggested comparison. A shared
// question does not by itself imply that two answers contradict one another.
export const mysteries: Mystery[] = [
  {
    slug: 'zhang-lei-coins',
    question: {
      fr: 'Que valent les monnaies de Zhang Lei ?',
      en: 'What are Zhang Lei’s coins worth?',
    },
    intro: {
      fr: 'Coventoba a ramassé une pièce. Melody a reçu la sienne du prince. Leur mode d’acquisition changera-t-il la récompense ou le risque encouru ?',
      en: 'Coventoba picked up a coin. Melody received hers from the prince. Will the way they obtained their coins change the reward or the risk?',
    },
    ids: bw(
      154,
      170,
      155,
      156,
      157,
      158,
      159,
      160,
      161,
      162,
      163,
      164,
      165,
      166,
      167,
      168,
      169,
      171,
      172,
      173,
      174,
      175,
      176,
      177,
      178,
    ),
  },

  {
    slug: 'silent-majority',
    question: { fr: 'Qui contrôle Silent Majority ?', en: 'Who controls Silent Majority?' },
    intro: {
      fr: 'Pendant le cours de Nen, qui peut voir la poupée et qui peut lui donner des ordres ? Distinguer ces deux rôles change la liste des suspects.',
      en: 'Who can see the doll during Nen class, and who can give it orders? Separating those roles changes the list of suspects.',
    },
    ids: ['silent-majority-kurapika', ...bw(5, 1, 2, 3, 4, 6, 7, 8, 9, 138, 76, 77, 78)],
  },
  {
    slug: 'beyond-netero-child',
    question: {
      fr: 'Beyond Netero a-t-il un enfant parmi les princes de Kakin ?',
      en: 'Is one of the Kakin princes Beyond Netero’s child?',
    },
    intro: {
      fr: 'Un lien avec la famille royale suffit-il à prouver une filiation directe ? Examinez ce que chaque piste suppose du plan de Beyond et de la succession.',
      en: 'Would a connection to the royal family prove direct parentage? Examine what each theory assumes about Beyond’s plans for the succession.',
    },
    ids: ['beyond-no-royal-child', ...bw(12, 13, 14, 56, 10, 57, 129, 134, 179)],
  },
  {
    slug: 'real-woble',
    question: { fr: 'Où est la vraie Woble ?', en: 'Where is the real Woble?' },
    intro: {
      fr: 'Pour tester la piste d’un échange, il faut retracer deux parcours. Qui veille sur le bébé confié à Kurapika et où la princesse aurait-elle pu être cachée ?',
      en: 'A baby swap would leave two trails. Who cares for the baby entrusted to Kurapika, and where could the princess have been hidden?',
    },
    ids: bw(16, 64, 15, 14, 65, 122),
  },
  {
    slug: 'fugetsu-curse',
    question: { fr: 'Qui a maudit Fugetsu ?', en: 'Who cursed Fugetsu?' },
    intro: {
      fr: 'À quel moment Fugetsu aurait-elle pu être touchée ? La chronologie de ses déplacements permet de confronter les suspects aux conditions de chaque pouvoir.',
      en: 'When could Fugetsu have been affected? Trace her movements and compare each suspect’s opportunity with the conditions of their ability.',
    },
    ids: bw(33, 34, 35, 36, 37, 38, 59),
  },
  {
    slug: 'black-whale-sinking',
    question: { fr: 'Le Black Whale va-t-il couler ?', en: 'Will the Black Whale sink?' },
    intro: {
      fr: 'Une panne, la perte d’un étage et un naufrage complet auraient des conséquences différentes. Quels passagers pourraient encore quitter le navire dans chaque scénario ?',
      en: 'A breakdown, the loss of one tier and a total shipwreck would have different consequences. Which passengers could still escape in each scenario?',
    },
    ids: bw(42, 44, 30, 43, 81),
  },
  {
    slug: 'kurapika-fate',
    question: {
      fr: 'Kurapika va-t-il mourir sur le Black Whale ?',
      en: 'Will Kurapika die aboard the Black Whale?',
    },
    intro: {
      fr: 'Quel prix Kurapika devra-t-il payer pour protéger Woble ? Comparez les risques liés à Emperor Time et les choix qui pourraient encore changer son destin.',
      en: 'What price will Kurapika pay to protect Woble? Compare the risks of Emperor Time with the choices that might change his fate.',
    },
    ids: bw(23, 83, 82, 22, 137),
  },
  {
    slug: 'succession-war-winner',
    question: {
      fr: 'Qui gagnera la guerre de succession de Kakin ?',
      en: 'Who will win the Kakin Succession War?',
    },
    intro: {
      fr: 'Rester hors d’atteinte suffit-il pour accéder au trône ? La protection des princes et les conditions du rituel pourraient conduire à deux issues très différentes.',
      en: 'Is staying out of reach enough to claim the throne? The princes’ defenses and the rules of the ritual could lead to very different outcomes.',
    },
    ids: bw(71, 68, 45, 62, 73, 84, 91, 184),
  },
  {
    slug: 'beyond-expedition',
    question: {
      fr: 'Sur qui Beyond peut-il compter pour son expédition ?',
      en: 'Who can Beyond count on for his expedition?',
    },
    intro: {
      fr: 'Une place dans l’équipe d’exploration, un appui politique et une aide pour s’évader sont trois rôles différents. Quels indices relient chacun de ces rôles à Beyond ?',
      en: 'Joining the expedition, providing political support and helping someone escape are different roles. What links each of them to Beyond?',
    },
    ids: bw(11, 120, 25, 92, 116, 117, 119, 121, 131),
  },
  {
    slug: 'kurta-massacre',
    question: {
      fr: 'Qui est derrière le massacre des Kurta ?',
      en: 'Who was behind the Kurta massacre?',
    },
    intro: {
      fr: 'Qui a donné les ordres, qui a tué et qui a récupéré les yeux écarlates ? Une piste sur la collection du prince ne répond pas forcément aux trois questions.',
      en: 'Who gave the orders, who carried them out and who acquired the scarlet eyes? A lead about the prince’s collection may answer only one of those questions.',
    },
    ids: bw(18, 123, 97, 133, 135),
  },
  {
    slug: 'tserriednich-future',
    question: {
      fr: 'Comment Tserriednich peut-il échapper à la mort ?',
      en: 'How could Tserriednich escape death?',
    },
    intro: {
      fr: 'Après une vision du futur, qui perçoit encore la scène prévue ? Comparez ce que voit le prince avec ce que les témoins croient avoir vu.',
      en: 'After a vision of the future, who still sees the predicted events? Compare what the prince sees with what the witnesses think happened.',
    },
    ids: bw(63, 132, 79, 91, 109, 136),
  },
  {
    slug: 'chrollo-hisoka',
    question: {
      fr: 'Qui survivra à la traque entre Chrollo et Hisoka ?',
      en: 'Who will survive the hunt between Chrollo and Hisoka?',
    },
    intro: {
      fr: 'À la Tour Céleste, Chrollo avait choisi le terrain. À bord, les alliances et les pièges pourraient décider du sort de toute la Brigade.',
      en: 'Chrollo chose the battlefield at Heavens Arena. On board, alliances and traps could decide the fate of the entire Troupe.',
    },
    ids: bw(48, 80, 24, 27, 87, 93, 95, 99, 100, 104, 105, 130, 180, 181, 182, 183, 187),
  },
]

export function mysteriesAt(chapter: number) {
  const entries = new Map(registryAt(theories, chapter).map((row) => [row.id, row]))
  return mysteries.flatMap(({ slug, question, intro, ids }) => {
    const rows = ids.flatMap((id) => entries.get(id) ?? [])
    if (!rows.length) return []
    return [{ slug, path: '/mysteries/' + slug, question, intro, rows }]
  })
}

export function mysteryLinks(chapter: number, id?: string) {
  return mysteriesAt(chapter)
    .filter((m) => !id || m.rows.some((row) => row.id === id))
    .map(({ path, question, intro, rows }) => ({ path, question, intro, count: rows.length }))
}
