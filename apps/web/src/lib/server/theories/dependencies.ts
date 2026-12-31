import type { Assessment } from '@black-whale/archive/theories/plausibility'

export interface Node extends Assessment {
  id: string
  requires?: string[]
}

function constrain(base: Assessment, parents: Assessment[]): Assessment {
  if (base.verdict === 'refuted' || parents.some((p) => p.verdict === 'refuted'))
    return { verdict: 'refuted', score: 0 }
  if (base.verdict === 'conflict' || parents.some((p) => p.verdict === 'conflict'))
    return { verdict: 'conflict', score: null }
  if (base.score === null || parents.some((p) => p.score === null))
    return { verdict: 'unknown', score: null }
  const score = Math.min(base.score, ...parents.map((p) => p.score!))
  return { score, verdict: score === 100 ? 'confirmed' : 'open' }
}

/** The graph is resolved before search, using only the revisions visible at this chapter. */
export function propagate(nodes: Node[]) {
  const index = new Map(nodes.map((node) => [node.id, node]))
  const done = new Map<string, Assessment>()
  const visiting = new Set<string>()
  function visit(id: string): Assessment {
    const cached = done.get(id)
    if (cached) return cached
    const node = index.get(id)
    if (!node) throw new Error('Unavailable theory prerequisite: ' + id)
    if (visiting.has(id)) throw new Error('Cyclic theory prerequisite: ' + id)
    visiting.add(id)
    const result = constrain(node, (node.requires ?? []).map(visit))
    visiting.delete(id)
    done.set(id, result)
    return result
  }
  for (const node of nodes) visit(node.id)
  return done
}
