import { plan, lookupQuestion, excluded, type QueryPlan } from './queries'
import { specific } from './relations'
import type { Claim } from './review'
import { foldSearch, searchWords } from '@black-whale/archive/search/text'
export type Category =
  'object' | 'question' | 'person' | 'group' | 'place' | 'scene' | 'ability' | 'fact'
export type RecordNode = {
  id: string
  name: string
  kind: Category
  chapter?: number
  href?: string
  via?: string
  answer?: string
  aliases?: string[]
  group?: string
}
export type Status =
  | 'unaware'
  | 'post'
  | 'secret'
  | 'disputed'
  | 'correction'
  | 'observed'
  | 'reported'
  | 'inferred'
  | 'index'
export type Edge = {
  claim?: Claim
  relation?: string
  a: string
  b: string
  label: string
  chapter?: number
  status: Status
  href?: string
}
export type Atlas = { nodes: RecordNode[]; edges: Edge[] }
export type Hop = { node: RecordNode; edge: Edge; also?: Edge }
export type Filter =
  | 'review'
  | 'unaware'
  | 'guard'
  | 'ally'
  | 'enemy'
  | 'betrayal'
  | 'all'
  | Category
  | 'hidden'
  | 'official'
  | 'uncertain'
  | 'leader'
  | 'confirmed'
export const uncertain = (s: Status) => ['disputed', 'inferred', 'reported'].includes(s)
export function matches(hop: Hop, filter: Filter) {
  const precise = specific(hop, filter)
  if (precise !== undefined) return precise
  const status = hop.edge.status
  if (filter === 'official') return status === 'post'
  if (filter === 'hidden') return ['secret', 'disputed', 'correction'].includes(status)
  if (filter === 'uncertain') return uncertain(status) || status === 'correction'
  if (filter === 'confirmed') return ['observed', 'post', 'correction', 'secret'].includes(status)
  if (filter === 'leader')
    return (
      hop.node.kind === 'person' &&
      /^(chef$|leader$|roi de|king of|présidente|chair|succession|kakin succession)/i.test(
        hop.edge.label,
      )
    )
  return filter === 'all' || hop.node.kind === filter
}
export function indexGraph(data: Atlas) {
  const nodes = new Map(data.nodes.map((n) => [n.id, n]))
  const links = new Map<string, Hop[]>()
  for (const edge of data.edges) {
    for (const [a, b] of [
      [edge.a, edge.b],
      [edge.b, edge.a],
    ]) {
      const target = nodes.get(b)
      if (!target) continue
      const rows = links.get(a) ?? []
      rows.push({ node: target, edge })
      links.set(a, rows)
    }
  }
  for (const rows of links.values())
    rows.sort((a, b) => (b.edge.chapter ?? 0) - (a.edge.chapter ?? 0))
  const index = data.nodes.map((node) => ({
    node,
    terms: [node.name, ...(node.aliases ?? [])].map(foldSearch),
  }))
  return { nodes, links, index }
}
export type Graph = ReturnType<typeof indexGraph>
// Traversing an event means shared evidence, not a personal alliance.
export function route(
  graph: Graph,
  start: string,
  options: { end: string; strict: boolean; from?: number; until?: number; omit?: string },
) {
  const seen = new Set([start])
  const queue = [{ id: start, path: [] as Hop[] }]
  for (const row of queue) {
    if (row.id === options.end) return row.path
    for (const hop of graph.links.get(row.id) ?? []) {
      if (seen.has(hop.node.id)) continue
      if (excluded(hop, options)) continue
      seen.add(hop.node.id)
      queue.push({ id: hop.node.id, path: [...row.path, hop] })
    }
  }
  return null
}
function score(terms: string[], key: string, tokens: string[]) {
  if (terms.includes(key)) return 100
  if (terms.some((t) => t.startsWith(key))) return 80
  if (terms.some((t) => t.includes(key))) return 60
  return tokens.length && tokens.every((k) => terms.some((t) => t.includes(k))) ? 40 : 0
}
export function findNodes(graph: Graph, query: string, kind?: Category) {
  const key = foldSearch(query)
  const tokens = searchWords(query)
  return graph.index
    .filter((e) => !kind || e.node.kind === kind)
    .map((e) => ({ node: e.node, score: score(e.terms, key, tokens) }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((e) => e.node)
}
const intents: [RegExp, Filter][] = [
  [
    /\b(ignor\w*|ne (sait|conna[it]+|savent|savait) (?:elle |il |ils |elles )?pas|n a pas appris|(?:does not|doesn t|didn t|did not) (?:\w+ ){0,4}know|not know|unaware)\b/,
    'unaware',
  ],
  [/\b(contradictions?|rectifi\w*|dementis?|corrections?|revisions?|incoherences?)\b/, 'review'],
  [/\b(trahi\w*|traitre\w*|betray\w*)\b/, 'betrayal'],
  [/\b(alliee?s?|alliances?|ally|allies)\b/, 'ally'],
  [/\b(ennemi\w*|adversaire\w*|conflits?|opponents?|enemy|enemies)\b/, 'enemy'],
  [/\b(gardes?|protegee?s?|protects|protected|guards?)\b/, 'guard'],
  [/\b(objets?|objects?|reliques?|relics?)\b/, 'object'],
  [/\b(chef|dirige|leader|heads|leads|patron)\b/, 'leader'],
  [/\b(sait|savent|appris|connait|ignorent|knows|know|knew|learned|temoignages?)\b/, 'fact'],
  [/\b(nen|capacites?|techniques?|pouvoirs?|uses|utilise|ability|abilities|powers?)\b/, 'ability'],
  [/\b(soupcons?|doutes?|contradictions?|uncertain|disputed|suspects?)\b/, 'uncertain'],
  [/\b(secret\w*|espion\w*|trahi\w*|traitre\w*|infiltr\w*|hidden|mole|spy)\b/, 'hidden'],
  [/\b(ou|lieux?|chambres?|where|rooms?|places?|deplacements?)\b/, 'place'],
  [/\b(membres?|members?|travaille|protege|protects|guards?|gardes?|allies?)\b/, 'person'],
  [/\b(factions?|appartient|camp|belongs|groups?)\b/, 'group'],
  [/\b(quand|when|evenements?|events?|scenes?|what happened)\b/, 'scene'],
]
function mentions(graph: Graph, key: string) {
  const found: { start: number; end: number; node: RecordNode }[] = []
  for (const { node, terms } of graph.index) {
    if (['scene', 'fact', 'question'].includes(node.kind)) continue
    const names = [...terms]
    const first = terms[0].replace(/^prince /, '').split(' ')[0]
    if (node.kind === 'person' && first.length >= 4) names.push(first)
    for (const name of names) {
      const start = (' ' + key + ' ').indexOf(' ' + name + ' ')
      if (start >= 0 && name.length > 2) found.push({ start, end: start + name.length, node })
    }
  }
  const picks: typeof found = []
  for (const f of found.sort((a, b) => b.end - b.start - (a.end - a.start))) {
    if (!picks.some((p) => f.start < p.end && f.end > p.start)) picks.push(f)
  }
  return picks.sort((a, b) => a.start - b.start).map((p) => p.node)
}
function intent(key: string) {
  return intents.find(([rx]) => rx.test(key))?.[1] ?? 'all'
}
function household(node: RecordNode, filter: Filter) {
  return (
    node.kind === 'person' &&
    node.group &&
    ['leader', 'person', 'guard'].includes(filter) &&
    node.id.slice(2) === node.group
  )
}
export function interpret(graph: Graph, query: string): QueryPlan {
  const key = foldSearch(query)
  const exact = lookupQuestion(graph, key)
  if (exact) return { focus: exact.id, filter: 'all' }
  const filter = intent(key)
  const names = mentions(graph, key)
  const node = names[0] ?? findNodes(graph, query)[0]
  if (!node) return { filter }
  const q = plan(key, names.length ? names : [node], filter)
  if (q.end) return q
  if (node.kind === 'ability' && filter === 'ability') q.filter = 'person'
  if (household(node, filter)) q.focus = 'f:' + node.group
  if (filter === 'unaware') q.negative = false
  return q
}
