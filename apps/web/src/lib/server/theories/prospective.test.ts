import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { locks } from './forecasts'
import { theoryArchive } from './archive'
import { historicalAt } from './historical'
import type { Archive } from './history'
import { prospectiveAt } from './prospective'
import { load } from '../../../routes/theories/backtest/+page.server'

type Point = Archive['series'][string][number]
const baseline = async () => {
  const archive = await theoryArchive()
  return {
    through: 420,
    series: Object.fromEntries(
      Object.entries(archive.series).map(([id, points]) => [
        id,
        points.filter((p) => p.chapter <= 420),
      ]),
    ),
  }
}
function add(
  archive: Archive,
  id: string,
  { chapter, verdict }: { chapter: number; verdict: Point['assessment']['verdict'] },
) {
  const list = archive.series[id]
  const point = structuredClone(list.at(-1)!)
  point.chapter = chapter
  point.assessment.verdict = verdict
  point.assessment.score = verdict === 'confirmed' ? 100 : verdict === 'refuted' ? 0 : null
  point.assessment.claims[0].evidence = [
    {
      eventId: 'test',
      chapter: 392,
      href: '/test',
      effect: verdict === 'confirmed' ? 'confirm' : 'refute',
      reason: { fr: 'preuve', en: 'proof' },
    },
  ]
  list.push(point)
  archive.through = Math.max(archive.through, chapter)
  return point
}
function report(archive: Archive, chapter = archive.through) {
  return prospectiveAt(theories, { chapter, archive, locks })!
}
describe('Chapter 420 prospective validation', () => {
  it('starts with the original 138 locks and reproduces the P13 comparison independently', async () => {
    const audit = report(await baseline())
    expect(audit).toMatchObject({
      total: 138,
      count: 0,
      excluded: 0,
      pending: 138,
      adjustedCount: 90,
      brier: null,
      adjustedBrier: null,
    })
    const story = historicalAt(420).results
    for (const row of audit.rows) {
      const sample = story.filter((x) => x.score === row.score)
      const first = sample.filter(
        (x, i) => sample.findIndex((y) => y.resolved === x.resolved) === i,
      )
      const hits = first.reduce((sum, x) => sum + x.outcome, 0)
      expect(row.adjusted).toBeCloseTo((10 * row.score + 100 * hits) / (10 + first.length), 10)
    }
  }, 15000)
  it('rejects a missing or rewritten lock and isolates later batches', async () => {
    const archive = await baseline()
    const check = (entries: typeof locks) =>
      prospectiveAt(theories, { chapter: 420, archive, locks: entries })
    const batch = locks.filter((l) => l.chapter === 420)
    expect(() => check(batch.slice(1))).toThrow(/cohort/)
    expect(() => check([{ ...batch[0], score: 1 }, ...batch.slice(1)])).toThrow(/cohort/)
    expect(check([...batch].reverse().concat({ ...batch[0], id: 'future', chapter: 421 }))).toEqual(
      check(batch),
    )
  })
  it('pairs scores with later stable outcomes, once, at disclosure rather than scene date', async () => {
    const archive = await baseline()
    add(archive, 'bw-001', { chapter: 421, verdict: 'confirmed' })
    add(archive, 'bw-001', { chapter: 422, verdict: 'confirmed' })
    add(archive, 'bw-003', { chapter: 422, verdict: 'refuted' })
    expect(report(archive, 420).count).toBe(0)
    expect(report(archive, 421)).toMatchObject({ count: 1, confirmed: 1, pending: 137 })
    const audit = report(archive)
    expect(audit).toMatchObject({
      count: 2,
      pending: 136,
      confirmed: 1,
      refuted: 1,
      affected: { count: 1 },
    })
    expect(audit.brier).toBeCloseTo((0.55 ** 2 + 0.6 ** 2) / 2)
    expect(audit.adjustedBrier).toBeCloseTo(((1 - 5.5 / 12) ** 2 + 0.6 ** 2) / 2)
    expect(audit.rows.find((r) => r.id === 'bw-001')).toMatchObject({
      resolved: 421,
      evidence: [{ chapter: 392 }],
    })
  })
  it('never counts a reversal, withdrawal, conflict, missing proof or retroactive verdict', async () => {
    const archive = await baseline()
    add(archive, 'bw-001', { chapter: 421, verdict: 'confirmed' })
    add(archive, 'bw-001', { chapter: 422, verdict: 'refuted' })
    add(archive, 'bw-002', { chapter: 421, verdict: 'confirmed' })
    add(archive, 'bw-002', { chapter: 422, verdict: 'open' })
    add(archive, 'bw-003', { chapter: 421, verdict: 'conflict' })
    add(archive, 'bw-004', { chapter: 421, verdict: 'confirmed' }).assessment.claims = []
    add(archive, 'bw-005', { chapter: 420, verdict: 'refuted' })
    const audit = report(archive)
    expect(audit).toMatchObject({ pending: 133, count: 0, excluded: 5, brier: null })
    expect(audit.rows.filter((x) => x.state !== 'pending').map((x) => x.state)).toEqual([
      'reversed',
      'reversed',
      'conflict',
      'unsupported',
      'retroactive',
    ])
    expect(report(archive, 421).count).toBe(2)
  })
  it('keeps lost, edited and superseded revisions in the denominator', async () => {
    const archive = await baseline()
    delete archive.series['bw-001']
    const edited = theories.map((t) =>
      t.id === 'bw-002' ? { ...t, versions: t.versions.map((v) => ({ ...v, hypotheses: [] })) } : t,
    )
    add(archive, 'bw-003', { chapter: 421, verdict: 'confirmed' }).version = 2
    const audit = prospectiveAt(edited, { chapter: 421, archive, locks })!
    expect(audit).toMatchObject({ pending: 135, count: 0, excluded: 3, total: 138 })
    expect(audit.rows.filter((x) => x.state !== 'pending').map((x) => x.state)).toEqual([
      'missing',
      'edited',
      'superseded',
    ])
    expect(() => report(archive, 422)).toThrow(/stale/)
  })
  it('clamps the cohort at the route before serialization', async () => {
    const request = (cap: string) =>
      load({
        url: new URL('https://example.org/theories/backtest?chapter=420'),
        cookies: { get: () => cap },
        setHeaders: () => {},
      } as unknown as Parameters<typeof load>[0])
    expect((await request('419')).prospective).toBeNull()
    expect((await request('420')).prospective?.total).toBe(138)
  })
})
