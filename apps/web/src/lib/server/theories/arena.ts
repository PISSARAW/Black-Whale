import { theoryPath } from './paths'
import { historyAt, type Archive } from './history'
import type { registryAt } from './registry'
import type { Evidence } from './plausibility'

type Entry = ReturnType<typeof registryAt>[number]
type Copy = { fr: string; en: string }
type Point = { question: Copy; yes: string[]; no: string[] }

// Keys name a specific revision. Only opposite answers to the same proposition conflict.
const points: Point[] = [
  {
    question: {
      fr: 'Beyond a-t-il au moins un enfant parmi les princes ?',
      en: 'Does Beyond have at least one child among the princes?',
    },
    yes: ['bw-012/1', 'bw-013/1'],
    no: ['beyond-no-royal-child/1'],
  },
  {
    question: {
      fr: 'Beyond est-il le père de Tserriednich ?',
      en: 'Is Beyond Tserriednich’s father?',
    },
    yes: ['bw-012/1'],
    no: ['beyond-no-royal-child/1'],
  },
  {
    question: {
      fr: 'La vraie Woble est-elle à bord pendant la traversée ?',
      en: 'Is the real Woble aboard during the voyage?',
    },
    yes: ['bw-016/1'],
    no: ['bw-064/1'],
  },
]

// The two proposals describe different parts of a possible explanation.
const complements: [string, string, Copy][] = [
  [
    'bw-154/1',
    'bw-170/1',
    {
      fr: 'La première piste explique qui la Bête jugerait. La seconde propose un moyen de récompenser ou de punir le porteur en modifiant sa chance.',
      en: 'The first theory identifies whom the beast judges. The second proposes luck as a way to reward or punish the holder.',
    },
  ],
  [
    'bw-066/1',
    'bw-067/1',
    {
      fr: 'La production du remède et les conditions de son partage.',
      en: 'How the remedy is produced and how it is shared.',
    },
  ],
  [
    'bw-027/1',
    'bw-080/1',
    {
      fr: 'La survie de la Brigade et le sacrifice envisagé pour la protéger.',
      en: 'The Troupe’s survival and the sacrifice proposed to protect it.',
    },
  ],
  [
    'bw-028/1',
    'bw-052/1',
    {
      fr: 'La modification de Contagion et sa transmission aux générations suivantes.',
      en: 'Changing Contagion and passing changes to later generations.',
    },
  ],
  [
    'bw-015/1',
    'bw-016/1',
    {
      fr: 'L’identité du bébé de substitution et le lieu où serait cachée Woble.',
      en: 'The substitute baby’s identity and Woble’s proposed hiding place.',
    },
  ],
  [
    'bw-030/1',
    'bw-042/1',
    {
      fr: 'Le naufrage et le rôle possible de Borksen dans son déclenchement.',
      en: 'The shipwreck and Borksen’s possible role in causing it.',
    },
  ],
  [
    'bw-040/1',
    'bw-041/1',
    {
      fr: 'Le mécanisme de transformation et son application possible à Theta.',
      en: 'The transformation mechanism and its possible application to Theta.',
    },
  ],
  [
    'bw-002/1',
    'bw-006/1',
    {
      fr: 'Le commanditaire présumé et le mode de contrôle à distance.',
      en: 'The suspected commissioner and the remote-control mechanism.',
    },
  ],
  [
    'bw-014/1',
    'bw-056/1',
    {
      fr: 'La place de la famille d’Oito dans le plan et sa possible filiation.',
      en: 'The role of Oito’s family in the plan and her possible parentage.',
    },
  ],
]

function answer(point: Point, key: string) {
  if (point.yes.includes(key)) return true
  if (point.no.includes(key)) return false
  return null
}

function describe(entry: Entry) {
  return {
    id: entry.id,
    title: entry.current.title,
    topic: entry.current.topic?.en,
    key: entry.id + '/' + (entry.previous.length + 1),
    actors: new Set(entry.current.hypotheses.flatMap((h) => h.actors)),
    requires: entry.current.requires ?? [],
  }
}
type Card = ReturnType<typeof describe>

function relation(a: Card, b: Card) {
  const answers = points
    .map((point) => ({
      question: point.question,
      a: answer(point, a.key),
      b: answer(point, b.key),
    }))
    .filter((row) => row.a !== null && row.b !== null)
  const complement = complements.find(
    ([x, y]) => (x === a.key && y === b.key) || (x === b.key && y === a.key),
  )?.[2]
  const actors = [...a.actors].filter((actor) => b.actors.has(actor))
  const requiredBy = a.requires.includes(b.id) ? 'a' : b.requires.includes(a.id) ? 'b' : null
  const rank = priority({
    answers,
    complement,
    actors,
    requiredBy,
    sameTopic: !!a.topic && a.topic === b.topic,
  })
  return { answers, complement, actors, requiredBy, rank }
}

function priority(row: {
  answers: { a: boolean | null; b: boolean | null }[]
  complement?: Copy
  actors: string[]
  requiredBy: string | null
  sameTopic: boolean
}) {
  if (row.answers.some((p) => p.a !== p.b)) return 0
  if (row.requiredBy) return 1
  if (row.complement) return 2
  if (row.answers.length) return 3
  if (row.actors.length) return 4
  return row.sameTopic ? 5 : 6
}

function compareEvidence(a: Evidence[], b: Evidence[]) {
  const scenes = new Map<string, { chapter: number; href: string; a: Evidence[]; b: Evidence[] }>()
  for (const side of ['a', 'b'] as const) {
    for (const item of side === 'a' ? a : b) {
      if (!scenes.has(item.eventId))
        scenes.set(item.eventId, { chapter: item.chapter, href: item.href, a: [], b: [] })
      const rows = scenes.get(item.eventId)![side]
      if (!rows.some((r) => r.reason.en === item.reason.en && r.effect === item.effect))
        rows.push(item)
    }
  }
  return [...scenes.values()].sort((x, y) => x.chapter - y.chapter)
}

type Selection = { chapter: number; left: string | null; right: string | null }
export function arena(entries: Entry[], archive: Archive, selection: Selection) {
  const cards = entries.map(describe)
  const choices = entries.map(({ id, current }) => ({
    id,
    title: current.title,
    author: current.sources[0].author,
  }))
  const left =
    cards.find((c) => c.id === selection.left) ??
    cards.find((c) => c.id === 'beyond-no-royal-child') ??
    cards[0]
  if (cards.length < 2) return { choices, match: null }
  const neighbours = cards
    .filter((c) => c.id !== left.id)
    .map((card) => ({ card, link: relation(left, card) }))
    .sort((a, b) => a.link.rank - b.link.rank || b.link.actors.length - a.link.actors.length)
  const selected = neighbours.find((n) => n.card.id === selection.right) ?? neighbours[0]
  const sides = [left, selected.card].map((card) => {
    const row = historyAt(
      archive,
      entries.find((e) => e.id === card.id)!,
      selection.chapter,
    )
    return {
      id: row.id,
      path: theoryPath(row.id),
      current: row.current,
      assessment: row.assessment,
      history: row.history.map(({ chapter, score, delta, version }) => ({
        chapter,
        score,
        delta,
        version,
      })),
      version: row.previous.length + 1,
    }
  })
  const evidence = sides.map((side) => side.assessment.claims.flatMap((claim) => claim.evidence))
  const links = neighbours
    .filter((n) => n.link.rank < 6)
    .map(({ card, link }) => ({
      id: card.id,
      title: card.title,
      rank: link.rank,
      requiredBy: link.requiredBy,
    }))
  return {
    choices,
    match: {
      sides,
      links,
      relation: selected.link,
      scenes: compareEvidence(evidence[0], evidence[1]),
    },
  }
}

// Do not infer support from a shared character or a shared topic.
export function consequences(entries: Entry[], id: string) {
  const cards = entries.map(describe)
  const premise = cards.find((card) => card.id === id)
  if (!premise) return []
  return cards.flatMap((card) => {
    if (card.id === id) return []
    const link = relation(premise, card)
    if (link.rank > 3) return []
    return [
      {
        id: card.id,
        title: card.title,
        path: theoryPath(card.id),
        kind: impact(link),
        reason:
          link.answers.find((p) => p.a !== p.b)?.question ??
          link.complement ??
          link.answers[0]?.question,
      },
    ]
  })
}
function impact(
  link: ReturnType<typeof relation>,
): 'excluded' | 'required' | 'enabled' | 'compatible' | 'shared' {
  if (link.rank === 0) return 'excluded'
  if (link.requiredBy === 'a') return 'required'
  if (link.requiredBy === 'b') return 'enabled'
  return link.complement ? 'compatible' : 'shared'
}
