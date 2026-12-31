import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { evaluateEntries } from './evidence'
import { fanTheories } from '@black-whale/archive/theories/fans/index'
import { registryAt, validateRegistry } from './registry'

describe('Black Whale fan import', () => {
  it('keeps stable references for all 100 claims, including shared sources', () => {
    const rows = registryAt(fanTheories, 420)
    expect(rows.map((r) => r.id).sort()).toEqual(
      [
        ...Array.from({ length: 16 }, (_, i) => 'bw-' + (138 + i)),
        ...Array.from({ length: 84 }, (_, i) => 'bw-' + String(i + 1).padStart(3, '0')),
      ].sort(),
    )
    const sources = rows.map((r) => r.current.sources[0])
    expect(new Set(sources.map((s) => s.url)).size).toBe(78)
    expect(new Set(sources.map((s) => s.author)).size).toBe(65)
    expect(sources.every((s) => s.originalTitle?.trim())).toBe(true)
    expect(registryAt(theories, 420, 'BW-033')[0].current.sources[0].author).toBe('LeGorosei')
    expect(registryAt(fanTheories, 420, 'Silent Majority')).toHaveLength(12)
    expect(registryAt(theories, 420, 'Forums Mangas France')).toHaveLength(3)
    expect(registryAt(theories, 420, 'ハンターズラボ')).toHaveLength(2)
  })
  it('rejects lookalike domains and non-article links', () => {
    for (const platform of ['note', 'Forums Mangas France']) {
      const row = structuredClone(
        fanTheories.find((t) => t.versions[0].sources[0].platform === platform)!,
      )
      const source = row.versions[0].sources[0]
      const url = new URL(source.url)
      source.url = 'https://' + url.host + '.example.org' + url.pathname
      expect(() => validateRegistry([row])).toThrow()
      source.url = url.origin + '/'
      expect(() => validateRegistry([row])).toThrow()
    }
  })
  it('gates every source and assessment by chapter', async () => {
    const rows = registryAt(fanTheories, 420)
    const result = await evaluateEntries(rows, 420)
    for (const { id, current, assessment } of result) {
      expect(registryAt(theories, current.chapter - 1, id)).toEqual([])
      if (['bw-018', 'bw-019', 'bw-021'].includes(id)) expect(assessment.score).toBeNull()
      else expect(assessment.claims[0].evidence.length, id).toBeGreaterThan(0)
    }
    const at = async (chapter: number, id: string) =>
      (await evaluateEntries(registryAt(theories, chapter, id), chapter))[0].assessment
    expect((await at(404, 'bw-024')).claims[0].evidence).toEqual([])
    expect(await at(405, 'bw-024')).toMatchObject({ verdict: 'refuted', score: 0 })
    expect((await at(410, 'bw-031')).score).toBeNull()
    expect((await at(413, 'bw-031')).score).toBe(60)
    expect((await at(420, 'bw-012')).score).toBeNull()
  })
})
