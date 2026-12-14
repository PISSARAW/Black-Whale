import type { EvidenceNode } from './contracts.js'

export interface EvidenceTrace {
  /** All supporting nodes, including the requested conclusion. */
  readonly evidenceIds: readonly string[]
  readonly sourceIds: readonly string[]
  readonly assumptions: readonly string[]
}

export interface EvidenceWithdrawal {
  readonly evidenceIds?: readonly string[]
  readonly sourceIds?: readonly string[]
}

export interface EvidenceGraph {
  explain(id: string): EvidenceTrace | undefined
  /** Withdraw these nodes and recompute their conclusions from surviving evidence. */
  invalidatedBy(withdrawal: EvidenceWithdrawal): readonly string[]
}

type Links = Map<string, string[]>

function link(index: Links, from: string, to: string) {
  const edges = index.get(from)
  if (edges) edges.push(to)
  else index.set(from, [to])
}

function unique(values: readonly string[]) {
  return [...new Set(values)].sort()
}

function validateNode(node: EvidenceNode, duplicate: boolean) {
  if (!node.id.trim() || duplicate) throw new Error('Invalid or duplicate evidence id')
  if (!node.dependencyIds.length && !node.sourceIds.length) throw new Error('Unsourced evidence')
  if (node.sourceIds.some((id) => !id.trim())) throw new Error('Invalid source id')
}

function visibleNodes(nodes: readonly EvidenceNode[], limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Invalid chapter limit')
  const visible = new Map<string, EvidenceNode>()
  for (const node of nodes) {
    if (!Number.isSafeInteger(node.revealedAtChapter) || node.revealedAtChapter < 0) continue
    if (node.revealedAtChapter > limit) continue
    validateNode(node, visible.has(node.id))
    visible.set(node.id, {
      id: node.id,
      revealedAtChapter: node.revealedAtChapter,
      dependencyIds: unique(node.dependencyIds),
      sourceIds: unique(node.sourceIds.map((id) => id.trim())),
      assumptions: unique(node.assumptions),
    })
  }
  return visible
}

// Kahn's algorithm avoids recursion on long chains of derived claims.
function checkDependencies(nodes: ReadonlyMap<string, EvidenceNode>, dependents: Links) {
  const pending = new Map<string, number>()
  const ready: string[] = []
  for (const node of nodes.values()) {
    if (node.dependencyIds.some((id) => !nodes.has(id))) {
      // A dangling reference and a hidden dependency must be indistinguishable.
      throw new Error('Unavailable evidence dependency')
    }
    pending.set(node.id, node.dependencyIds.length)
    if (!node.dependencyIds.length) ready.push(node.id)
  }
  for (const id of ready) {
    for (const child of dependents.get(id) ?? []) {
      const remaining = (pending.get(child) ?? 0) - 1
      pending.set(child, remaining)
      if (!remaining) ready.push(child)
    }
  }
  if (ready.length !== nodes.size) throw new Error('Circular evidence dependency')
}

function trace(nodes: ReadonlyMap<string, EvidenceNode>, id: string): EvidenceTrace | undefined {
  if (!nodes.has(id)) return undefined
  const visited = new Set([id])
  const sources = new Set<string>()
  const assumptions = new Set<string>()
  for (const key of visited) {
    const node = nodes.get(key)
    if (!node) continue
    for (const parent of node.dependencyIds) visited.add(parent)
    for (const source of node.sourceIds) sources.add(source)
    for (const assumption of node.assumptions) assumptions.add(assumption)
  }
  return {
    evidenceIds: [...visited].sort(),
    sourceIds: [...sources].sort(),
    assumptions: [...assumptions].sort(),
  }
}

/** A node's reveal chapter must cover its direct sources and assumptions. */
export function buildEvidenceGraph(
  nodes: readonly EvidenceNode[],
  revealedThroughChapter: number,
): EvidenceGraph {
  const visible = visibleNodes(nodes, revealedThroughChapter)
  const dependents: Links = new Map()
  const usages: Links = new Map()
  for (const node of visible.values()) {
    for (const id of node.dependencyIds) link(dependents, id, node.id)
    for (const id of node.sourceIds) link(usages, id, node.id)
  }
  checkDependencies(visible, dependents)

  return {
    explain: (id) => trace(visible, id),
    invalidatedBy({ sourceIds = [], evidenceIds = [] }) {
      const affected = new Set(evidenceIds.filter((id) => visible.has(id)))
      for (const source of sourceIds) {
        for (const id of usages.get(source.trim()) ?? []) affected.add(id)
      }
      for (const id of affected) {
        for (const child of dependents.get(id) ?? []) affected.add(child)
      }
      return [...affected].sort()
    },
  }
}
