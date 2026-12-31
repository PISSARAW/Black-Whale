import { expect, it } from 'vitest'
import { theories } from './catalog'
import { evaluateEntries } from './evidence'
import { youtubeTheories } from '@black-whale/archive/theories/fans/youtube'
import { registryAt } from './registry'

it('indexes each video claim by channel only at its spoiler threshold', async () => {
  const rows = registryAt(youtubeTheories, 420)
  expect(rows).toHaveLength(44)
  const sources = rows.map((row) => row.current.sources[0])
  expect(new Set(sources.map((source) => source.url)).size).toBe(26)
  for (const { id, current } of rows) {
    const [source] = current.sources
    expect(source.platform).toBe('YouTube')
    expect(source.credit?.fr, id).toBeTruthy()
    expect(source.credit?.en, id).toBeTruthy()
    expect(source.originalTitle?.trim()).toBeTruthy()
    expect(registryAt(theories, current.chapter - 1, id)).toEqual([])
    expect(registryAt(theories, current.chapter, source.author).map((row) => row.id)).toContain(id)
    const [result] = await evaluateEntries(
      registryAt(theories, current.chapter, id),
      current.chapter,
    )
    const expected = [{ effect: 'context' }]
    expect.soft(result.assessment.claims[0].evidence, id).toMatchObject(expected)
    expect(result.assessment.score, id).toBeNull()
  }
})

it('resolves channel handles even when the display name differs', () => {
  for (const [handle, id] of Object.entries({
    '@BlackWhale01x': 'bw-093',
    '@nrick21': 'bw-085',
    '@NewWorldReview': 'bw-086',
    '@goustee': 'bw-087',
    '@TheHunterSociety': 'bw-089',
    '@yollix4': 'bw-091',
  })) {
    expect(registryAt(theories, 420, handle).map((row) => row.id)).toContain(id)
  }
})
