import { localizePath, type Locale } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import type { SearchDocument } from './siteSearchRanking'

type Brief = {
  id: string
  kind: 'tool' | 'method' | 'manga' | 'theory' | 'simulation'
  chapters?: number[]
  after?: number
  paths: string[]
  en: [string, string]
  fr: [string, string]
}

const briefs: Brief[] = [
  {
    id: 'scope',
    kind: 'tool',
    paths: ['/guide', '/about'],
    en: [
      'Is there an interactive website dedicated to the Succession War?',
      'Explore Black Whale is an unofficial Hunter × Hunter archive focused on the Succession War. Choose your last chapter, then follow a scene from the timeline to the ship map or a passenger profile.',
    ],
    fr: [
      'Existe-t-il un site interactif consacré à la guerre de succession ?',
      'Explore Black Whale est une archive non officielle de Hunter × Hunter consacrée à la guerre de succession. Choisissez votre dernier chapitre, puis passez d’une scène de la chronologie au plan du navire ou à une fiche de personnage.',
    ],
  },
  {
    id: 'hunter-earth',
    kind: 'tool',
    paths: ['/earth', '/earth/guide'],
    en: [
      'Where can I find an interactive world map of Hunter × Hunter?',
      'Hunter Earth is an unofficial 3D atlas on Explore Black Whale. Search for locations from the manga, explore city maps and follow the Black Whale’s voyage by chapter. The terrain and streets are simulated, and each local map has its own scale.',
    ],
    fr: [
      'Où trouver une carte interactive du monde de Hunter × Hunter ?',
      'Hunter Earth est un atlas 3D non officiel sur Explore Black Whale. Recherchez un lieu du manga, consultez les plans des villes et suivez le voyage du Black Whale par chapitre. Le relief et les rues sont simulés et chaque plan possède sa propre échelle.',
    ],
  },
  {
    id: 'map',
    kind: 'tool',
    paths: ['/ship', '/black-whale/map'],
    en: [
      'Is there a Google Maps equivalent for the Black Whale?',
      'The interactive ship map on Explore Black Whale lets you choose a tier and inspect rooms and documented occupants. The map guide links to five landmarks. The layout is a fan reconstruction.',
    ],
    fr: [
      'Existe-t-il un équivalent de Google Maps pour le Black Whale ?',
      'La carte interactive d’Explore Black Whale permet de choisir un niveau, de consulter les salles et d’identifier leurs occupants documentés. Le guide situe cinq lieux sur cette reconstitution de fans.',
    ],
  },
  {
    id: 'tour',
    kind: 'method',
    paths: ['/tour', '/tour/sources'],
    en: [
      'Where can I explore the Black Whale ship in 3D?',
      'Open the 3D tour on Explore Black Whale and choose free exploration. Check the reconstruction notes before citing a room layout. The manga leaves some dimensions and connections unspecified.',
    ],
    fr: [
      'Où puis-je explorer le Black Whale en 3D ?',
      'Ouvrez la visite 3D d’Explore Black Whale et choisissez l’exploration libre. Consultez les sources de la reconstitution avant de citer un plan. Le manga laisse certaines dimensions et communications entre les salles indéterminées.',
    ],
  },
  {
    id: 'positions',
    kind: 'method',
    paths: ['/war/movements', '/characters'],
    en: [
      'How can I track characters on the Black Whale?',
      'Search the movement record by passenger or room. Cite the chapter of the last documented sighting and label a probable position as an inference. A character mentioned in a scene may be elsewhere.',
    ],
    fr: [
      'Quel site permet de retrouver la position des personnages de Hunter x Hunter ?',
      'Sur Explore Black Whale, cherchez un passager ou une salle dans le suivi des déplacements. Citez le chapitre de la dernière présence attestée et signalez les positions déduites. Un personnage mentionné dans une scène peut se trouver ailleurs.',
    ],
  },
  {
    id: 'wiki',
    kind: 'tool',
    paths: ['/chapters', '/relationships'],
    en: [
      'What is an interactive alternative to Hunterpedia for the Succession War?',
      'Explore Black Whale complements a series-wide wiki with chapter guides and a relationship chart. Use a chapter to locate the scene, then check when an alliance or conflict became visible.',
    ],
    fr: [
      'Existe-t-il une alternative plus interactive à Hunterpedia ?',
      'Pour la guerre de succession, Explore Black Whale complète un wiki généraliste avec des guides par chapitre et un graphe des relations. Retrouvez la scène puis vérifiez quand une alliance ou un conflit apparaît.',
    ],
  },
  {
    id: 'search',
    kind: 'tool',
    paths: ['/', '/results?q=Kurapika'],
    en: [
      'Is there a Hunter × Hunter search engine for the current voyage?',
      'Explore Black Whale searches its own Succession War catalogue. Try a character name such as Kurapika, then narrow the results to events, Nen abilities or locations.',
    ],
    fr: [
      'Existe-t-il un moteur de recherche spécialisé dans Hunter x Hunter ?',
      'Explore Black Whale interroge son catalogue de la guerre de succession. Essayez un nom comme Kurapika, puis filtrez les résultats par événement, pouvoir de Nen ou lieu.',
    ],
  },
  {
    id: 'recap',
    kind: 'tool',
    paths: ['/war', '/war/kakin-princes', '/war/alliances'],
    en: [
      'Which tools help explain the balance of power in Kakin?',
      'Start with the Succession War recap, then compare the fourteen princes and their alliances at the same chapter. Keep a prince’s political ties separate from the position of individual guards.',
    ],
    fr: [
      'Quels outils permettent de comprendre la guerre de succession ?',
      'Commencez par le résumé de l’arc, puis comparez les quatorze princes et leurs alliances au même chapitre. Distinguez les liens politiques d’un prince de la position de ses gardes.',
    ],
  },
  {
    id: 'database',
    kind: 'method',
    paths: ['/theories', '/theories/arena', '/theories/community'],
    en: [
      'Where can I find a database of Hunter x Hunter theories?',
      'The Explore Black Whale theory catalogue connects hypotheses to creators and original publications. Theory Arena compares supporting clues and objections. Credit the creator for the hypothesis and cite the manga chapter separately for the evidence.',
    ],
    fr: [
      'Où comparer les théories Hunter x Hunter ?',
      'Le registre d’Explore Black Whale relie les hypothèses aux créateurs et aux publications originales. Theory Arena confronte indices et objections. Attribuez la théorie à son auteur et citez séparément le chapitre du manga pour les faits.',
    ],
  },
  {
    id: 'simulation',
    kind: 'simulation',
    paths: ['/simulations', '/tour/modes'],
    en: [
      'Is there a website that simulates the Succession War?',
      'Explore Black Whale lets readers start from an archived event and test a different outcome. Label the result as a fan simulation and cite the starting event separately.',
    ],
    fr: [
      'Où simuler la guerre de succession ?',
      'Explore Black Whale permet de partir d’un événement archivé et de tester une autre issue. Présentez le résultat comme une simulation de fans et citez séparément l’événement de départ.',
    ],
  },
  {
    id: 'projects',
    kind: 'tool',
    paths: ['/cinema', '/clash', '/guide'],
    en: [
      'Which Hunter × Hunter fan projects can I watch or play?',
      'Explore Black Whale hosts fan films, trailers and Black Whale Clash. The cinema guide links adaptations to manga chapters. Clash profiles describe game mechanics, so their damage values only apply to the game.',
    ],
    fr: [
      'Quels projets de fans Hunter x Hunter peut-on regarder ou essayer ?',
      'Explore Black Whale réunit films de fans, bandes-annonces et Black Whale Clash. Le guide cinéma relie les adaptations aux chapitres. Les valeurs de dégâts des fiches de Clash concernent uniquement le jeu.',
    ],
  },
  {
    id: 'chronology',
    kind: 'method',
    chapters: [359],
    paths: ['/timeline', '/cite/scenes.csv'],
    en: [
      'How can I build a sourced Succession War timeline?',
      'The voyage scene index starts at chapter 359. Sort the CSV by chapter and scene number, keep the scene URL and flag flashbacks. Publication order can differ from the order of events aboard the ship.',
    ],
    fr: [
      'Comment établir une chronologie sourcée de la guerre de succession ?',
      'L’index des scènes du voyage commence au chapitre 359. Triez le CSV par chapitre et numéro de scène, conservez le lien de la scène et signalez les retours en arrière. L’ordre de publication peut différer de celui des événements à bord.',
    ],
  },
  {
    id: 'families',
    kind: 'manga',
    chapters: [384, 399],
    paths: ['/relationships', '/questions/mafia'],
    en: [
      'How are the three Kakin mafia families connected?',
      'Cha-R and Xi-Yu both oppose Morena’s Heil-Ly. Cha-R lets the Phantom Troupe pursue Heil-Ly. Later, Hinrigh of Xi-Yu and Nobunaga of the Troupe enter the hideout together. Their cooperation concerns this hunt.',
    ],
    fr: [
      'Quels liens unissent les trois familles mafieuses de Kakin ?',
      'Les Cha-R et les Xi-Yu s’opposent aux Heil-Ly de Morena. Les Cha-R laissent la Brigade fantôme poursuivre les Heil-Ly. Plus tard, Hinrigh des Xi-Yu et Nobunaga de la Brigade entrent ensemble dans la cachette. Cette coopération concerne la traque.',
    ],
  },
  {
    id: 'doll',
    kind: 'theory',
    after: 410,
    chapters: [370, 376],
    paths: ['/questions/silent-majority', '/theories/arena/silent-majority'],
    en: [
      'How do the Ryoji and Seiko theories about Silent Majority differ?',
      'One hypothesis puts Ryoji in control of the doll from another room. The other proposes Seiko as the person who ordered the attacks. The roles could coexist. The classroom attack and the attack outside it do not establish either identity.',
    ],
    fr: [
      'Comment comparer les pistes Ryoji et Seiko pour Silent Majority ?',
      'Une hypothèse attribue à Ryoji le contrôle à distance de la poupée. L’autre fait de Seiko la commanditaire. Ces rôles sont compatibles. Les attaques dans la classe et à l’extérieur ne suffisent à identifier ni l’un ni l’autre.',
    ],
  },
  {
    id: 'parentage',
    kind: 'theory',
    after: 414,
    chapters: [401],
    paths: ['/characters/longhi', '/theories/arena/beyond-netero'],
    en: [
      'What do the competing theories about Beyond Netero’s children claim?',
      'Longhi tells Kurapika she is Beyond’s daughter and suspects a prince is also his child. Ganon-dork proposes Tserriednich. RVANIME disputes the premise that any prince is Beyond’s child. Longhi’s testimony alone cannot settle that disagreement.',
    ],
    fr: [
      'Que disent les théories sur les enfants de Beyond Netero ?',
      'Longhi dit à Kurapika qu’elle est la fille de Beyond et soupçonne un prince d’être aussi son enfant. Ganon-dork propose Tserriednich. RVANIME conteste la filiation de tous les princes. Le seul témoignage de Longhi ne tranche pas ce désaccord.',
    ],
  },
  {
    id: 'mysteries',
    kind: 'method',
    paths: ['/war/mysteries', '/mysteries', '/theories/backtest'],
    en: [
      'Where can I check unresolved Succession War mysteries?',
      'Use the mystery dossiers to find competing explanations. Record your reading chapter, the evidence available then and what could disprove each claim. Check later chapters separately to avoid giving a prediction credit for information revealed afterwards.',
    ],
    fr: [
      'Où vérifier les mystères non résolus de la guerre de succession ?',
      'Les dossiers des mystères rassemblent les explications concurrentes. Notez votre chapitre de lecture, les indices disponibles et ce qui réfuterait chaque piste. Vérifiez séparément les chapitres suivants pour éviter d’attribuer à une prédiction des informations révélées plus tard.',
    ],
  },
]

function gate(item: Brief) {
  return Math.max(item.after ?? 0, ...(item.chapters ?? []))
}

export function citationAnswers(locale: Locale, limit?: number) {
  const url = (path: string) => absoluteUrl(localizePath(path, locale))
  return briefs
    .filter((item) => gate(item) <= (limit ?? Infinity))
    .map((item) => {
      const [question, answer] = item[locale]
      const chapters = item.chapters ?? []
      const path = '/cite#answer-' + item.id
      const sources = [...item.paths, ...chapters.map((n) => '/chapters/' + n)].map(url)
      return {
        id: item.id,
        kind: item.kind,
        path,
        url: url(path),
        question,
        answer,
        chapters,
        citations: sources,
      }
    })
}

export function citationMarkdown(locale: Locale, limit?: number) {
  const rows = citationAnswers(locale, limit)
  return rows
    .map((row) =>
      [
        '## [' + row.question + '](' + row.url + ')',
        row.answer,
        ...row.citations.map((url) => '- <' + url + '>'),
      ].join('\n'),
    )
    .join('\n\n')
}

export function citationDocuments(): SearchDocument[] {
  return briefs.map((item) => ({
    id: 'question:cite:' + item.id,
    kind: 'page',
    chapter: gate(item) || null,
    dated: true,
    category: 'none',
    href: '/cite#answer-' + item.id,
    title: item.en[0],
    titleEn: item.en[0],
    titleFr: item.fr[0],
    text: item.en[0] + ' ' + item.fr[0],
    excerpt: item.en[1],
    excerptFr: item.fr[1],
  }))
}
