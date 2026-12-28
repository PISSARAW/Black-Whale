import { december } from './december'
import { unlinked } from './unlinked'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { theoryPath } from '../paths'
import { atomicHypothesesAt } from '../atomicHypotheses'
import { readingAt, type ReviewedHypothesis } from '../hypothesisReviews'
import type { AssessedHypothesis } from '../feasibility/world'
import type { AtomicHypothesis } from '../atoms/model'
import type { Reference, Verdict } from '../readings/model'
import type { Comparison, Relation } from './model'
import { lineage } from './lineage'
import { investigations } from './investigations'
import { succession } from './succession'
import { rivals } from './rivals'
import { voyage } from './voyage'
import { outcomes } from './outcomes'

export const comparisons: readonly Comparison[] = [
  ...lineage,
  ...investigations,
  ...succession,
  ...rivals,
  ...voyage,
  ...outcomes,
  ...december,
]

type Node = {
  id: string
  theory: string
  claim: AtomicHypothesis['claim']
  path: string
  chapters: Reference[]
  verdict: Verdict
}
type Link = Omit<Node, 'chapters'> & {
  kind: Relation | 'neededBy'
  reason: AtomicHypothesis['claim']
  common: Reference[]
}
export type ConnectedHypothesis = AssessedHypothesis & {
  links: Link[]
  distinction?: AtomicHypothesis['claim']
}

function visibleNodes(chapter: number) {
  const nodes = new Map<string, Node>()
  for (const entry of registryAt(theories, chapter)) {
    for (const point of atomicHypothesesAt(entry, chapter)) {
      const review = readingAt(point.id, chapter)
      if (review)
        nodes.set(point.id, {
          id: point.id,
          theory: entry.id,
          path: theoryPath(entry.id),
          claim: point.claim,
          chapters: review.chapters,
          verdict: review.verdict,
        })
    }
  }
  return nodes
}

// Shared chapters show possible reuse of evidence. They never create or score a link.
function buildGraph(chapter: number) {
  const nodes = visibleNodes(chapter)
  const graph = new Map<string, Link[]>()
  for (const [left, kind, right, fr, en] of comparisons) {
    const a = nodes.get(left)
    const b = nodes.get(right)
    if (!a || !b) continue
    const reason = { fr, en }
    const common = a.chapters.filter((n) => b.chapters.includes(n))
    function connect(id: string, target: Node, direction: Link['kind']) {
      const { theory, path, claim, verdict } = target
      const links = graph.get(id) ?? []
      links.push({ id: target.id, theory, path, claim, verdict, common, kind: direction, reason })
      graph.set(id, links)
    }
    connect(left, b, kind)
    connect(right, a, kind === 'requires' ? 'neededBy' : kind)
  }
  return graph
}

// Keep one reading limit in memory. Never serialize the whole graph to the browser.
let cache: { chapter: number; graph: Map<string, Link[]> } | undefined
export function crosscheck<T extends ReviewedHypothesis>(
  points: T[],
  chapter: number,
): (T & Pick<ConnectedHypothesis, 'links' | 'distinction'>)[] {
  if (!points.length || !Number.isSafeInteger(chapter) || chapter < 359) return []
  if (cache?.chapter !== chapter) cache = { chapter, graph: buildGraph(chapter) }
  const { graph } = cache
  return points
    .filter((p) => p.since <= chapter)
    .map((p) => ({
      ...p,
      links: graph.get(p.id) ?? [],
      distinction: chapter === 420 && !graph.has(p.id) ? unlinked[p.id] : undefined,
    }))
}
