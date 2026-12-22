import { expect, it } from 'vitest'
import { theories } from './catalog'
import { evaluateEntries } from './evidence'
import { youtubeTheories } from './fans/youtube'
import { registryAt } from './registry'

it('indexes each video claim by channel only at its spoiler threshold', async () => {
  const rows = registryAt(youtubeTheories, 420)
  expect(rows).toHaveLength(45)
  const sources = rows.map((row) => row.current.sources[0])
  expect(new Set(sources.map((source) => source.url)).size).toBe(27)
  // Pre-departure scenes and the Meteor City flashback have no shipboard timestamp.
  const outsideTimeline = [
    'bw-095',
    'bw-108',
    'bw-114',
    'bw-115',
    'bw-116',
    'bw-117',
    'bw-118',
    'bw-119',
    'bw-120',
    'bw-121',
    'bw-122',
    'bw-123',
  ]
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
    const expected = outsideTimeline.includes(id) ? [] : [{ effect: 'context' }]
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

it('keeps the Silent Majority investigation separate from the later panel prediction', () => {
  const channel = registryAt(theories, 420, '@TheHunterSociety')
  const investigation = channel.find((row) => row.id === 'bw-138')!
  expect(investigation.previous).toEqual([])
  expect(investigation.current.summary.fr).toContain('Shimanu dirigerait la poupée')
  expect(investigation.current.summary.en).toContain('royal maids share Silent Majority')
  expect(investigation.current.hypotheses[0].test.fr).toContain('indépendamment de Shimanu')
  expect(investigation.current.sources).toMatchObject([
    {
      author: 'The Hunter Society',
      url: 'https://www.youtube.com/watch?v=DuVv9ya4wjY',
      published: '2025-08-16',
      originalTitle: 'What is Silent Majority? | (HxH 2025)',
    },
  ])
  expect(channel.find((row) => row.id === 'bw-127')?.current.sources[0].url).toBe(
    'https://www.youtube.com/watch?v=u8zSdQ4-4_o',
  )
})
