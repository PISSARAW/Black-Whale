import { describe, expect, it } from 'vitest'
import type { EvidenceNode } from '../src/contracts.js'
import { buildEvidenceGraph } from '../src/provenance.js'

function fact(id: string, attributes: Partial<EvidenceNode> = {}): EvidenceNode {
  return {
    id,
    sourceIds: ['panel-1'],
    dependencyIds: [],
    assumptions: [],
    revealedAtChapter: 390,
    ...attributes,
  }
}

function derived(id: string, dependencyIds: string[] = []) {
  return fact(id, { dependencyIds, sourceIds: [], assumptions: ['same-body'] })
}

describe('evidence graph', () => {
  const nodes = [
    derived('position', ['body', 'appearance', 'body']),
    derived('body', ['sighting']),
    derived('appearance', ['sighting']),
    fact('sighting'),
    fact('witness'),
    fact('independent', { sourceIds: ['panel-2'] }),
  ]

  it('normalizes source IDs before indexing, deduplication and withdrawal', () => {
    const graph = buildEvidenceGraph(
      [fact('a', { sourceIds: [' panel-2 ', 'panel-2', ' panel-1'] }), derived('b', ['a'])],
      390,
    )
    expect(graph.explain('b')?.sourceIds).toEqual(['panel-1', 'panel-2'])
    expect(graph.invalidatedBy({ sourceIds: ['panel-1'] })).toEqual(['a', 'b'])
    expect(graph.invalidatedBy({ sourceIds: [' panel-2  '] })).toEqual(['a', 'b'])
    expect(() => buildEvidenceGraph([fact('a', { sourceIds: [' '] })], 390)).toThrow(
      'Invalid source',
    )
  })

  it('explains a diamond once, regardless of input order', () => {
    const graph = buildEvidenceGraph(nodes, 390)
    expect(graph.explain('position')).toEqual({
      evidenceIds: ['appearance', 'body', 'position', 'sighting'],
      sourceIds: ['panel-1'],
      assumptions: ['same-body'],
    })
    expect(graph.explain('position')).toEqual(
      buildEvidenceGraph([...nodes].reverse(), 390).explain('position'),
    )
  })

  it('withdraws all direct uses of a source and their consequences, without changing the graph', () => {
    const graph = buildEvidenceGraph(nodes, 390)
    expect(graph.invalidatedBy({ sourceIds: ['panel-1'] })).toEqual([
      'appearance',
      'body',
      'position',
      'sighting',
      'witness',
    ])
    expect(graph.invalidatedBy({ evidenceIds: ['body'] })).toEqual(['body', 'position'])
    expect(graph.explain('body')).toBeDefined()
  })

  it('ignores future nodes before validation, traversal and invalidation', () => {
    const later = fact('later', { revealedAtChapter: 391, dependencyIds: ['later'] })
    const graph = buildEvidenceGraph([...nodes, later], 390)
    expect(graph.explain('later')).toBeUndefined()
    expect(graph.invalidatedBy({ evidenceIds: ['later'] })).toEqual([])
    expect(graph.invalidatedBy({ sourceIds: ['panel-1'] })).not.toContain('later')
    expect(() => buildEvidenceGraph([...nodes, later], 391)).toThrow('Circular')
  })

  it('rejects missing and hidden dependencies without revealing their ids', () => {
    const claim = derived('position', ['hidden'])
    const later = fact('hidden', { revealedAtChapter: 391 })
    for (const input of [[claim], [claim, later]]) {
      expect(() => buildEvidenceGraph(input, 390)).toThrow(/^Unavailable evidence dependency$/)
    }
    expect(buildEvidenceGraph([claim, later], 391).explain('position')).toBeDefined()
  })

  it('rejects cycles, ambiguous keys, unsupported leaves and malformed limits', () => {
    const cycle = [derived('a', ['b']), derived('b', ['a'])]
    expect(() => buildEvidenceGraph(cycle, 390)).toThrow('Circular')
    expect(() => buildEvidenceGraph([fact('a'), fact('a')], 390)).toThrow('duplicate')
    expect(() => buildEvidenceGraph([derived('a')], 390)).toThrow('Unsourced')
    expect(() => buildEvidenceGraph(nodes, NaN)).toThrow(RangeError)
  })

  it('isolates the graph from subsequent edits to evidence arrays', () => {
    const sourceIds = ['panel-1']
    const graph = buildEvidenceGraph([fact('a', { sourceIds })], 390)
    sourceIds.push('panel-2')
    expect(graph.explain('a')?.sourceIds).toEqual(['panel-1'])
  })
})
