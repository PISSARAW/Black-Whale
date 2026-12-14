import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { propagate, type Node } from './dependencies'
import { historyAt, replay } from './history'
import { registryAt } from './registry'

function node(id: string, score: number, requires: string[] = []): Node {
  return { id, score, requires, verdict: score === 0 ? 'refuted' : 'open' }
}

describe('theory prerequisites', () => {
  it('propagates the lowest bound through a diamond without adding duplicate weight', () => {
    const nodes = [
      node('end', 90, ['left', 'right']),
      node('left', 70, ['root']),
      node('right', 80, ['root']),
    ]
    expect(propagate([...nodes, node('root', 40)]).get('end')?.score).toBe(40)
    expect(propagate([...nodes, node('root', 0)]).get('end')).toEqual({
      score: 0,
      verdict: 'refuted',
    })
    expect(propagate([...nodes, node('root', 90)]).get('end')?.score).toBe(70)
  })
  it('withholds uncertain or conflicting conclusions and never assumes an unknown parent is false', () => {
    for (const verdict of ['unknown', 'conflict'] as const) {
      const scores = propagate([
        node('a', 70, ['b']),
        { id: 'b', verdict, score: null },
        node('c', 0, ['b']),
      ])
      expect(scores.get('a')).toEqual({ verdict, score: null })
      expect(scores.get('c')?.score).toBe(0)
    }
  })
  it('rejects cycles and unavailable prerequisites', () => {
    expect(() => propagate([node('a', 60, ['b']), node('b', 40, ['a'])])).toThrow(/Cyclic/)
    expect(() => propagate([node('a', 60, ['hidden'])])).toThrow(/Unavailable/)
  })
})

describe('chapter replay', () => {
  it('retains the first score and explains the change without disclosing it early', async () => {
    const archive = await replay(theories, [369, 370, 375, 376, 377])
    const [entry] = registryAt(theories, 370, 'OneEyedKing')
    const before = historyAt(archive, entry, 375)
    expect(before.history.map((h) => h.score)).toEqual([60])
    expect(JSON.stringify(before)).not.toContain('Myuhan')
    const after = historyAt(archive, entry, 377)
    expect(after.history.map((h) => [h.chapter, h.delta])).toEqual([
      [376, -10],
      [370, null],
    ])
    expect(after.history[0].added).toMatchObject([{ chapter: 376, effect: 'objection' }])
    expect(() => historyAt(archive, entry, 378)).toThrow(/stale/)
  })
  it('applies prerequisites before search and records revisions without comparing different claims', async () => {
    const rows = structuredClone(theories)
    const source = rows.find((row) => row.id === 'silent-majority-kurapika')!
    source.versions[0].requires = ['beyond-no-royal-child']
    source.versions[0].chapter = 410
    source.versions.push({ ...source.versions[0], chapter: 411, requires: [] })
    const archive = await replay(rows, [410, 411])
    const [entry] = registryAt(rows, 411, 'OneEyedKing')
    const { history } = historyAt(archive, entry, 411)
    expect(history[1]).toMatchObject({
      direct: 50,
      score: 40,
      prerequisites: [{ id: 'beyond-no-royal-child' }],
    })
    expect(history[0]).toMatchObject({ version: 2, score: null, delta: null })
    expect(history[0].removed.length).toBeGreaterThan(0)
  })
  it('refuses to process a retrograde reading order', async () => {
    await expect(replay([], [370, 369])).rejects.toThrow(/order/)
  })
})
