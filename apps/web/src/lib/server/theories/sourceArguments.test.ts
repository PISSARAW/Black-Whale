import { describe, expect, it } from 'vitest'
import { withRedditPassages } from './redditPassages'
import { theories } from './catalog'
import { fanTheory } from './fans/entry'
import { registryAt, validateRegistry } from './registry'
import type { SourceArgument } from './sourceArguments'

const text = { fr: 'Exemple', en: 'Example' }
const url = 'https://www.youtube.com/watch?v=abcdefghijk'
const argument: SourceArgument = {
  id: 'timing',
  hypothesisId: 'claim',
  stance: 'objection',
  premise: { fr: 'Le départ précède le signal.', en: 'Departure precedes the signal.' },
  reasoning: { fr: 'Le signal arrive trop tard.', en: 'The signal comes too late.' },
  sourceUrl: url,
  passage: { kind: 'transcript', startSeconds: 0, endSeconds: 12 },
  chapters: [12, 400],
}

function sample(args?: SourceArgument[]) {
  return fanTheory(
    {
      id: 'example',
      chapter: 400,
      title: text,
      summary: text,
      test: text,
      actors: ['bill'],
      source: { platform: 'YouTube', author: 'Example', published: '2026-01-01', url },
      sourceArguments: args,
    },
    text,
  )
}

describe('source arguments', () => {
  it('accepts the existing catalogue without inferring arguments from summaries', () => {
    expect(validateRegistry(theories)).toBe(theories)
    expect(sample().versions[0]).not.toHaveProperty('sourceArguments')
  })
  it('only exposes arguments on their own revision, including through search', () => {
    const row = sample()
    row.versions.push({ ...sample([argument]).versions[0], chapter: 401 })
    const rows = validateRegistry([row])
    expect(registryAt(rows, 400, 'example')[0].current.sourceArguments).toBeUndefined()
    const result = registryAt(rows, 401)[0]
    expect(result.current.sourceArguments).toEqual([argument])
    expect(result.previous[0].sourceArguments).toBeUndefined()
  })
  it('distinguishes a written source from a YouTube description', () => {
    const row = sample([{ ...argument, passage: { kind: 'description', section: 'Intro' } }])
    validateRegistry([row])
    const revision = row.versions[0]
    const link = 'https://note.com/example/n/nabc123abc123'
    revision.sources = [{ platform: 'note', author: 'Example', published: '2026-01-01', url: link }]
    revision.sourceArguments = [
      { ...argument, sourceUrl: link, passage: { kind: 'text', section: '§ 3' } },
    ]
    validateRegistry([row])
    revision.sourceArguments = [{ ...argument, sourceUrl: link }]
    expect(() => validateRegistry([row])).toThrow('Invalid revision')
  })
  it('rejects duplicate argument identifiers', () => {
    expect(() => validateRegistry([sample([argument, argument])])).toThrow('Invalid revision')
  })
  const invalid: Partial<SourceArgument>[] = [
    { id: '' },
    { hypothesisId: 'missing' },
    { sourceUrl: url + 'x' },
    { premise: { fr: ' ', en: 'Test' } },
    { reasoning: { fr: 'Test', en: '' } },
    { chapters: [401] },
    { chapters: [0] },
    { chapters: [360, 360] },
    { chapters: [360.5] },
    { passage: { kind: 'text', section: '§ 1' } },
    { passage: { kind: 'description', section: ' ' } },
    { passage: { kind: 'video', startSeconds: -1 } },
    { passage: { kind: 'video', startSeconds: 2, endSeconds: 2 } },
  ]
  it.each(invalid)('rejects invalid source data %j', (patch) => {
    expect(() => validateRegistry([sample([{ ...argument, ...patch }])])).toThrow(
      'Invalid revision',
    )
  })
})

const reddit = registryAt(theories, 420).filter((r) => r.current.sources[0].platform === 'Reddit')
const reviewed = (id: string) => reddit.find((r) => r.id === id)!.current

it('reviews 35 posts across 45 claims with separate reader attribution', () => {
  expect(reddit).toHaveLength(45)
  expect(new Set(reddit.map((r) => r.current.sources[0].url)).size).toBe(35)
  const readers: string[] = []
  let written = 0
  for (const { id, current } of reddit) {
    expect(current.redditReview).toBeDefined()
    const item = theories.find((t) => t.id === id)!
    expect(registryAt([item], current.chapter - 1)).toEqual([])
    for (const point of current.sourceArguments ?? []) {
      expect(point.sourceUrl).toBe(current.sources[0].url)
      if (point.passage.kind !== 'text') throw new Error(id)
      const { section } = point.passage
      if (section.startsWith('u/')) readers.push(section)
      else {
        expect(section).toMatch(/^§ [1-9]\d*(?:–\d+)?$/)
        written++
      }
    }
  }
  expect(written).toBe(90)
  expect(readers.sort()).toEqual(['u/Condoriano-sensei', 'u/InariiSieg'])
})

it('keeps predictions and the same-title video separate from post evidence', () => {
  expect(
    reddit
      .filter((r) => !r.current.sourceArguments?.length)
      .map((r) => r.id)
      .sort(),
  ).toEqual(['bw-041', 'bw-080', 'bw-081', 'bw-084'])
  for (const id of ['bw-012', 'bw-041', 'bw-042', 'bw-080', 'bw-081', 'bw-084']) {
    expect(reviewed(id).redditReview?.note?.fr).toBeTruthy()
    expect(reviewed(id).redditReview?.note?.en).toBeTruthy()
  }
  const extra = reviewed('bw-012').redditReview?.supplement ?? []
  expect(extra).toHaveLength(7)
  expect(
    extra.every(
      (p) =>
        p.sourceUrl === 'https://www.youtube.com/watch?v=74BKyOOtnwQ' &&
        p.passage.kind === 'transcript',
    ),
  ).toBe(true)
  expect(reviewed('bw-035').sourceArguments?.map((p) => p.stance)).toEqual(['support', 'objection'])
  expect(reviewed('bw-036').sourceArguments?.[0].premise.fr).toContain('Yushohi')
})

it('binds a Reddit reading to the original post and first revision only', () => {
  const first = structuredClone(reviewed('bw-007'))
  delete first.redditReview
  delete first.sourceArguments
  const later = structuredClone(first)
  const theory = { id: 'bw-007', versions: [first, later] }
  const result = withRedditPassages(theory)
  expect(result.versions[0].sourceArguments?.length).toBeGreaterThan(0)
  expect(result.versions[1]).toEqual(later)
  expect(first.sourceArguments).toBeUndefined()
  first.sources[0].url = reviewed('bw-008').sources[0].url
  expect(() => withRedditPassages(theory)).toThrow('Mismatched Reddit source')
})

it('rejects a video supplement without attribution or with an unrelated link', () => {
  const first = structuredClone(reviewed('bw-012'))
  const review = first.redditReview!
  const note = review.note
  const check = () => validateRegistry([{ id: 'bw-012', versions: [first] }])
  delete review.note
  expect(check).toThrow('Invalid revision')
  review.note = note
  review.supplement![0].sourceUrl = first.sources[0].url
  expect(check).toThrow('Invalid revision')
})
