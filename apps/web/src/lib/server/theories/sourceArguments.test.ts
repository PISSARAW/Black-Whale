import { withFeasibility } from './feasibility/world'
import { plans } from './feasibility/plans'
import { checks } from './feasibility/checks'
import { reviewedHypothesesAt, readingAt } from './hypothesisReviews'
import { readings } from './readings'
import { atomicHypothesesAt } from './atomicHypotheses'
import { describe, expect, it } from 'vitest'
import { editorialReviewAt } from './editorialReviews'
import { withWrittenPassages } from './writtenPassages'
import { withRedditPassages } from './redditPassages'
import { theories } from './catalog'
import { fanTheory } from '@black-whale/archive/theories/fans/entry'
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

it('reviews 47 posts across 61 claims with separate reader attribution', () => {
  expect(reddit).toHaveLength(61)
  expect(new Set(reddit.map((r) => r.current.sources[0].url)).size).toBe(47)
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
  expect(written).toBe(100)
  expect(readers.sort()).toEqual([
    'u/BigSilverr',
    'u/BigSilverr',
    'u/BigSilverr',
    'u/Condoriano-sensei',
    'u/InariiSieg',
    'u/No_Park_6256',
    'u/Prism_Zet',
    'u/reChrawnus',
    'u/stephmode',
  ])
})

it('keeps predictions and the same-title video separate from post evidence', () => {
  expect(
    reddit
      .filter((r) => !r.current.sourceArguments?.length)
      .map((r) => r.id)
      .sort(),
  ).toEqual(['bw-041', 'bw-142', 'bw-150'])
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

const written = registryAt(theories, 420).filter((r) =>
  ['note', 'Forums Mangas France'].includes(r.current.sources[0].platform),
)

it('covers written claims with the right publication, text location and spoiler boundary', () => {
  expect(written).toHaveLength(33)
  expect(new Set(written.map((r) => r.current.sources[0].url)).size).toBe(25)
  expect(written.flatMap((r) => r.current.sourceArguments ?? [])).toHaveLength(89)
  for (const { id, current } of written) {
    expect(registryAt([theories.find((t) => t.id === id)!], current.chapter - 1)).toEqual([])
    expect(current.sourceArguments?.length).toBeGreaterThan(0)
    for (const a of current.sourceArguments ?? []) {
      expect(a.sourceUrl).toBe(current.sources[0].url)
      expect(a.passage.kind).toBe('text')
    }
  }
  const find = (id: string) => written.find((r) => r.id === id)!.current
  expect(find('bw-063').sources[0].credit?.en).toContain('paywall')
  expect(find('bw-051').sourceArguments?.[0].premise.fr).toContain('Nobunaga')
  expect(find('bw-062').sourceArguments?.[0].premise.fr).toContain('Zenobi')
  expect(find('bw-064').sourceArguments).not.toEqual(find('bw-070').sourceArguments)
})

it('rejects reassignment of written passages and leaves subsequent revisions alone', () => {
  const first = structuredClone(written.find((r) => r.id === 'bw-001')!.current)
  delete first.sourceArguments
  const later = structuredClone(first)
  const theory = { id: 'bw-001', versions: [first, later] }
  const result = withWrittenPassages(theory)
  expect(result.versions[0].sourceArguments?.length).toBeGreaterThan(0)
  expect(result.versions[1].sourceArguments).toBeUndefined()
  first.sources[0].url = written.find((r) => r.id === 'bw-002')!.current.sources[0].url
  expect(() => withWrittenPassages(theory)).toThrow('Mismatched written source')
})

const catalogue = registryAt(theories, 420)
const itemFor = (id: string) => catalogue.find((r) => r.id === id)!
const reviewFor = (id: string, chapter = 420) => editorialReviewAt(itemFor(id), chapter)

it('reviews editorial references and supplied summaries without changing the source record', () => {
  const snapshot = structuredClone(catalogue)
  const entries = catalogue.filter((r) => editorialReviewAt(r, 420))
  expect(entries.map((r) => r.id).sort()).toEqual([
    'bw-012',
    'bw-041',
    'bw-042',
    'bw-080',
    'bw-081',
    'bw-084',
    'bw-090',
    'bw-132',
    'bw-133',
    'bw-142',
    'bw-150',
  ])
  for (const entry of entries) {
    const review = editorialReviewAt(entry, 420)!
    expect(reviewFor(entry.id, entry.current.chapter - 1)).toBeNull()
    expect(new Set(review.notes.map((note) => note.title.en)).size).toBe(review.notes.length)
    for (const note of review.notes) {
      expect(note.since).toBeGreaterThanOrEqual(entry.current.chapter)
      for (const copy of [note.title, note.reading, note.limit])
        expect(copy.fr.trim() && copy.en.trim()).toBeTruthy()
      for (const link of note.links) expect(new URL(link.url).protocol).toBe('https:')
    }
  }
  expect(catalogue).toEqual(snapshot)
  expect(reviewFor('bw-090')?.origin).toBe('parallel')
  expect(itemFor('bw-090').current.sourceArguments).toBeUndefined()
  expect(
    reviewFor('bw-090')
      ?.notes.flatMap((n) => n.links)
      .map((l) => l.label),
  ).toContain('N-Man · Reddit')
  expect(reviewFor('bw-012')?.origin).toBe('post')
  expect(reviewFor('bw-133')?.origin).toBe('summary')
})

it('keeps reevaluations and their external references behind the chapter limit', () => {
  for (const chapter of [417, 418, 419]) {
    const notes = reviewFor('bw-132', chapter)!.notes
    expect(notes.map((n) => n.since)).toEqual([417, 418, 419].filter((n) => n <= chapter))
    if (chapter < 419) expect(JSON.stringify(notes)).not.toMatch(/36 m|VoraciousDrake|51146/)
  }
  expect(reviewFor('bw-132', 419)?.notes[2].links).toHaveLength(2)
  expect(JSON.stringify(reviewFor('bw-133', 396))).not.toContain('Sarasa')
  expect(JSON.stringify(reviewFor('bw-133', 397))).toContain('Sarasa')
  expect(reviewFor('bw-133', NaN)).toBeNull()
})

it('does not reuse editorial work for changed sources or subsequent revisions', () => {
  const entry = structuredClone(itemFor('bw-041'))
  expect(editorialReviewAt({ ...entry, previous: [entry.current] }, 420)).toBeNull()
  entry.current.sources[0].url = itemFor('bw-042').current.sources[0].url
  expect(editorialReviewAt(entry, 420)).toBeNull()
})

it('provides independent bilingual checks for every reviewed first edition without mutating scores or sources', () => {
  const before = structuredClone(catalogue)
  const ids = new Set<string>()
  expect(catalogue).toHaveLength(155)
  for (const entry of catalogue) {
    const points = atomicHypothesesAt(entry, 420)
    expect(points.length, entry.id).toBeGreaterThanOrEqual(2)
    expect(atomicHypothesesAt(entry, entry.current.chapter - 1)).toEqual([])
    for (const point of points) {
      expect(point.id).toMatch(/^[a-z0-9-]+$/)
      expect(ids.has(point.id)).toBe(false)
      ids.add(point.id)
      expect(entry.current.hypotheses.some((h) => h.id === point.parentId)).toBe(true)
      expect(atomicHypothesesAt(entry, point.since)).toContainEqual(point)
      expect(atomicHypothesesAt(entry, point.since - 1)).not.toContainEqual(point)
    }
    for (const lang of ['fr', 'en'] as const) {
      for (const field of ['claim', 'test'] as const) {
        const labels = points.map((p) => p[field][lang].trim())
        expect(labels).not.toContain('')
        expect(new Set(labels).size).toBe(points.length)
      }
    }
  }
  expect(ids.size).toBe(384)
  expect(catalogue).toEqual(before)
})

it('only adds later readings at their chapter without renumbering earlier anchors', () => {
  const at = (id: string, n: number) => atomicHypothesesAt(itemFor(id), n)
  expect(at('bw-132', 417)).toHaveLength(7)
  expect(at('bw-132', 418)).toHaveLength(8)
  expect(at('bw-132', 419)).toHaveLength(10)
  expect(JSON.stringify(at('bw-132', 418))).not.toContain('36 m')
  expect(at('bw-133', 397)).toEqual([...at('bw-133', 396), expect.objectContaining({ since: 397 })])
  expect(at('bw-090', 419)).toEqual([])
  expect(at('bw-090', 420)).toHaveLength(8)
})

it('rejects invalid limits, changed primary sources, unknown parents and later editions', () => {
  const entry = structuredClone(itemFor('bw-090'))
  expect(atomicHypothesesAt(entry, NaN)).toEqual([])
  expect(atomicHypothesesAt({ ...entry, previous: [entry.current] }, 420)).toEqual([])
  const current = { ...entry.current, hypotheses: [] }
  expect(atomicHypothesesAt({ ...entry, current }, 420)).toEqual([])
  entry.current.sources[0].url = url
  expect(atomicHypothesesAt(entry, 420)).toEqual([])
})

const reviewPoints = (id: string, n: number) =>
  reviewedHypothesesAt(itemFor(id), n, (c) => (c >= 359 ? '/chapters/' + c : null))

it('covers every P5 anchor with dated, bilingual evidence and no orphan reviews', () => {
  const ids = catalogue.flatMap(({ id }) => reviewPoints(id, 420).map((p) => p.id))
  expect(Object.keys(readings).sort()).toEqual(ids.sort())
  const tally = { supported: 0, contradicted: 0, undecided: 0 }
  for (const id of ids) {
    const steps = readings[id]
    let previous = -1
    for (const step of steps) {
      expect(step.reason.fr.trim()).not.toBe('')
      expect(step.reason.en.trim()).not.toBe('')
      expect(step.reason.en).not.toEqual(step.reason.fr)
      expect(new Set(step.chapters).size).toBe(step.chapters.length)
      const dates = step.chapters.map((n) => (n === 'volume-0' ? 0 : n))
      expect(dates.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 420)).toBe(true)
      const last = Math.max(...dates)
      expect(last, id).toBeGreaterThan(previous)
      previous = last
    }
    tally[readingAt(id, 420)!.verdict]++
  }
  expect(tally).toEqual({ supported: 40, contradicted: 3, undecided: 341 })
})

it('only sends the latest fully visible reading and preserves the published hypotheses', () => {
  for (const entry of catalogue) {
    for (let chapter = entry.current.chapter; chapter <= 420; chapter++) {
      const points = reviewPoints(entry.id, chapter)
      expect(points.map(({ review: _review, ...point }) => point)).toEqual(
        atomicHypothesesAt(entry, chapter),
      )
      for (const point of points) {
        const visible = readings[point.id].filter((r) =>
          r.chapters.every((n) => n === 'volume-0' || n <= chapter),
        )
        const latest = visible.at(-1)!
        expect(point.review?.reason, point.id).toEqual(latest.reason)
        expect(point.review?.objection, point.id).toEqual(latest.objection)
        expect(point.review?.verdict).toBe(latest.verdict)
        expect(point.review?.references.map((r) => r.number)).toEqual(latest.chapters)
      }
    }
  }
})

it('distinguishes a later contradiction, a supported mechanism and an untested alternative', () => {
  const status = (id: string, n: number, key: string) =>
    reviewPoints(id, n).find((p) => p.id.endsWith('-' + key))?.review?.verdict
  expect(status('bw-024', 404, 'sighting')).toBe('undecided')
  expect(JSON.stringify(reviewPoints('bw-024', 404))).not.toContain('Bonolenov')
  expect(status('bw-024', 405, 'sighting')).toBe('contradicted')
  expect(status('bw-054', 409, 'card')).toBe('undecided')
  expect(status('bw-054', 410, 'card')).toBe('undecided')
  expect(status('bw-132', 418, 'chain')).toBe('undecided')
  expect(status('bw-132', 419, 'chain')).toBe('supported')
  expect(status('bw-132', 420, 'body')).toBe('undecided')
  expect(status('bw-136', 417, 'alive')).toBe('undecided')
  expect(status('bw-136', 418, 'alive')).toBe('supported')
  expect(JSON.stringify(reviewPoints('bw-133', 396))).not.toContain('Sarasa')
  expect(
    reviewPoints('bw-133', 390).find((p) => p.id.endsWith('-tracker'))?.review?.references,
  ).toEqual([{ number: 'volume-0', path: null }])
  expect(reviewPoints('bw-132', NaN)).toEqual([])
  expect(readingAt('constructor', 420)).toBeNull()
  expect(readingAt('bw-001-1-claim-angle', Infinity)).toBeNull()
})

it('includes a distinct bilingual counterargument at each evidence horizon', () => {
  const steps = Object.values(readings).flat()
  expect(steps).toHaveLength(420)
  for (const lang of ['fr', 'en'] as const) {
    const texts = steps.map((s) => s.objection[lang].trim())
    expect(texts).not.toContain('')
    expect(new Set(texts).size).toBe(steps.length)
    for (const step of steps) {
      expect(step.objection[lang]).not.toBe(step.reason[lang])
      expect(step.objection.fr).not.toBe(step.objection.en)
    }
  }
})

it('keeps later objections out of earlier responses and drops them on a new edition', () => {
  const item = itemFor('bw-132')
  const early = JSON.stringify(reviewPoints(item.id, 418))
  const late = JSON.stringify(reviewPoints(item.id, 419))
  expect(early).not.toMatch(/late entrant|soldat entré|36 m/)
  expect(late).toMatch(/late entrant/)
  expect(late).toMatch(/soldat entré/)
  expect(
    reviewPoints(item.id, 418).find((p) => p.id.endsWith('-chain'))?.review?.objection.en,
  ).toContain('first vision')
  expect(late).not.toContain('Maintaining the first vision')
  expect(reviewedHypothesesAt({ ...item, previous: [item.current] }, 420, () => null)).toEqual([])
})

it('distinguishes infection from recruitment and confrontation from individual killings', () => {
  const find = (id: string, key: string) =>
    reviewPoints(id, 420).find((p) => p.id.endsWith('-' + key))!.review!
  expect(find('bw-054', 'card').verdict).toBe('undecided')
  expect(find('bw-054', 'card').reason.en).toContain('incomplete recruitment')
  expect(find('bw-123', 'innocence').verdict).toBe('undecided')
  expect(find('bw-123', 'innocence').objection.en).toContain('resistance')
  expect(find('bw-031', 'deduction').verdict).toBe('contradicted')
  expect(find('bw-062', 'sync').verdict).toBe('contradicted')
  expect(find('bw-024', 'sighting').verdict).toBe('contradicted')
})

const assessed = (id: string, n = 420) => withFeasibility(reviewPoints(id, n), n)
it('maps all 384 claims exactly once without changing the manga assessments', async () => {
  const points = catalogue.flatMap(({ id }) => reviewPoints(id, 420))
  expect(Object.keys(plans).sort()).toEqual(points.map((p) => p.id).sort())
  expect(new Set(Object.values(plans))).toEqual(new Set(Object.keys(checks)))
  const rows = await withFeasibility(points, 420)
  expect(rows).toMatchObject(points)
  const results = rows.map((r) => r.feasibility)
  expect(results.every((r) => r.label.fr && r.label.en && !r.label.fr.startsWith('Repères'))).toBe(
    true,
  )
  expect(
    ['compatible', 'excluded', 'unknown', 'outside'].map(
      (status) => results.filter((r) => r.status === status).length,
    ),
  ).toEqual([56, 4, 324, 0])
})
it('checks the documented late visit and guard order without inferring identity', async () => {
  const [visit, trigger] = await assessed('bw-035')
  expect(visit.feasibility.status).toBe('excluded')
  expect(visit.feasibility.anchors.map((a) => a.chapter)).toEqual([402, 400])
  expect(trigger.feasibility.status).toBe('unknown')
  const host = await assessed('bw-090')
  expect(host[0].feasibility.seconds).toBeGreaterThan(0)
  expect(host[3].feasibility.status).toBe('excluded')
  expect(host[5].feasibility.status).toBe('unknown')
})
it('distinguishes confirmed, probable, absent and overlapping observations', async () => {
  expect((await assessed('bw-008'))[0].feasibility.status).toBe('compatible')
  expect((await assessed('bw-052'))[1].feasibility.status).toBe('unknown')
  expect((await assessed('bw-033'))[0].feasibility.status).toBe('unknown')
  expect((await assessed('bw-063'))[1].feasibility.status).toBe('unknown')
  expect((await assessed('bw-071'))[0].feasibility.status).toBe('compatible')
})
it('does not expose later anchors across chapter changes', async () => {
  expect((await assessed('bw-024', 405))[1].feasibility.anchors).toHaveLength(1)
  expect((await assessed('bw-024', 404))[1].feasibility.anchors).toHaveLength(0)
  expect((await assessed('bw-024', 405))[1].feasibility.anchors).toHaveLength(1)
  expect(await assessed('bw-132', NaN)).toEqual([])
})
it('distinguishes location checks from measurements and canonical facts', () => {
  const rules = Object.values(plans).map((name) => checks[name])
  expect(rules.filter((rule) => rule.kind === 'measurement')).toHaveLength(72)
  const executable = rules.filter((rule) => rule.kind !== 'measurement' && rule.kind !== 'canon')
  expect(executable).toHaveLength(99)
  for (const rule of executable) {
    if (rule.kind === 'scan') {
      expect(rule.args.length).toBeGreaterThanOrEqual(2)
      continue
    }
    const two = ['before', 'duration', 'leg', 'both'].includes(rule.kind)
    expect(rule.events).toHaveLength(two ? 2 : 1)
    if (rule.kind === 'pair') expect(new Set(rule.args).size).toBe(2)
  }
})
