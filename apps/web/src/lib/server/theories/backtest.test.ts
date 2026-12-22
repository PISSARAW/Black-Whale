import { describe, it, expect, vi } from 'vitest'
import type { Archive } from './history'
import { theories } from './catalog'
import { theoryArchive } from './archive'
import { backtest, capture, metrics, calibrate, type Lock } from './backtest'
import { ledger, locks, newForecasts } from './forecasts'
import { load } from '../../../routes/theories/backtest/+page.server'

const revision = { ...theories[0].versions[0], chapter: 370 }
const rows = [{ id: 'one', versions: [revision] }]
function point(chapter: number, score: number | null, version = 1) {
  const verdict =
    score === 100 ? 'confirmed' : score === 0 ? 'refuted' : score === null ? 'unknown' : 'open'
  return {
    chapter,
    version,
    assessment: { score, verdict, claims: [], covered: 0, total: 0 },
    direct: score,
    prerequisites: [],
  } as Archive['series'][string][number]
}
function history(...points: ReturnType<typeof point>[]): Archive {
  return { through: points.at(-1)!.chapter, series: { one: points } }
}
function test(archive: Archive, frozen: Lock[] = []) {
  return backtest(rows, { archive, chapter: archive.through, locks: frozen })
}
describe('Chapter prediction audit', () => {
  it('excludes the outcome chapter and never converts an abstention to a 50', () => {
    const r = test(history(point(370, null), point(375, 0)))
    expect(r.replay.count).toBe(0)
    expect(r.replay.brier).toBeNull()
    expect(r.abstentions).toHaveLength(1)
    expect(test(history(point(370, 100))).replay.count).toBe(0)
  })
  it('keeps the first replay score and a separately recorded prediction', () => {
    const recorded = capture(rows, history(point(370, 60), point(375, 80)), [])
    const r = test(history(point(370, 40), point(375, 50), point(376, 0), point(380, 0)), recorded)
    expect(r.replay.brier).toBeCloseTo(0.16)
    expect(r.frozen.brier).toBeCloseTo(0.64)
    expect(r.frozen.results).toMatchObject([{ chapter: 375, resolved: 376, outcome: 0 }])
    expect(test(history(point(370, 60), point(375, 100)), recorded).frozen.count).toBe(0)
  })
  it('keeps an archived forecast visible while new evidence suspends the score', () => {
    const frozen = capture(rows, history(point(370, 60)), [])
    const r = test(history(point(370, 60), point(371, null)), frozen)
    expect(r.scored).toBe(0)
    expect(r.unrated).toBe(1)
    expect(r.pending).toMatchObject([{ forecast: { chapter: 370, score: 60 }, score: null }])
  })
  it('never pairs a replacement or edited hypothesis with an older score', () => {
    const frozen = capture(rows, history(point(370, 60)), [])
    const archive = history(point(370, 60), point(371, 100, 2))
    const revised = [{ id: 'one', versions: [revision, { ...revision, chapter: 371 }] }]
    const r = backtest(revised, { chapter: 371, archive, locks: frozen })
    expect([r.frozen.count, r.replay.count, r.inactive]).toEqual([0, 0, 1])
    const edited = [{ id: 'one', versions: [{ ...revision, hypotheses: [] }] }]
    expect(backtest(edited, { chapter: 371, archive, locks: frozen }).changed).toBe(1)
  })
  it('discards withdrawn or reversed outcomes from the moment of correction only', () => {
    const archive = history(point(370, 60), point(372, 100), point(373, 0))
    expect(backtest(rows, { chapter: 372, archive, locks: [] }).replay.count).toBe(1)
    expect(test(archive)).toMatchObject({ disputed: 1, replay: { count: 0 } })
    expect(capture(rows, history(point(370, 0), point(374, 60)), [])).toEqual([])
    expect(() => backtest(rows, { chapter: 374, archive, locks: [] })).toThrow(/stale/)
  })
  it('calculates observed frequencies and separate raw and adjusted errors', () => {
    const samples = [
      { score: 60, adjusted: 50, outcome: 1 as const },
      { score: 60, adjusted: 50, outcome: 0 as const },
    ]
    const result = metrics(samples)
    expect(result.brier).toBeCloseTo(0.26)
    expect(result.adjustedBrier).toBe(0.25)
    expect(result.bands).toEqual([{ score: 60, count: 2, hits: 1, observed: 50 }])
    expect(calibrate(60, samples)).toEqual({ adjusted: 700 / 12, training: 2 })
    expect(calibrate(40, samples)).toEqual({ adjusted: 40, training: 0 })
  })
  it('only trains on already settled recorded predictions, once per revision', () => {
    const first = capture(rows, history(point(370, 60)), [])
    const two = [...rows, { id: 'two', versions: [{ ...revision, chapter: 371 }] }]
    const archive = history(point(370, 60), point(371, 100))
    archive.series.two = [point(371, 60)]
    const next = capture(two, archive, first)
    expect(next).toMatchObject([{ id: 'two', training: 1, adjusted: 700 / 11 }])
    expect(capture(two, archive, [...first, ...next])).toEqual([])
    expect(capture(two, archive, [])).toMatchObject([{ id: 'two', training: 0 }])
    expect(() => ledger({ './forecasts/370.json': [...first, ...first] })).toThrow()
    expect(() => ledger({ './forecasts/371.json': first })).toThrow()
    expect(ledger({ './forecasts/370-p10.json': first })).toEqual(first)
    expect(() =>
      ledger({ './forecasts/370.json': first, './forecasts/370-p10.json': first }),
    ).toThrow()
    expect(() => ledger({ './forecasts/371-p10.json': first })).toThrow()
  })
  it('audits the chapter 420 baseline and distinguishes revelation from scene date', async () => {
    const archive = await theoryArchive()
    const r = backtest(theories, { chapter: 420, archive, locks })
    expect(r).toMatchObject({
      total: 139,
      settled: 1,
      unrated: 0,
      frozen: { count: 0 },
      replay: { count: 1 },
    })
    expect(r.pending.filter((p) => p.forecast)).toHaveLength(138)
    expect(r.abstentions).toEqual([])
    expect(r.replay.results).toMatchObject([
      { id: 'bw-024', chapter: 400, score: 50, resolved: 405, reasons: [{ chapter: 392 }] },
    ])
    expect(r.pending.find((p) => p.id === 'silent-majority-kurapika')).toMatchObject({
      first: { chapter: 370, score: 53 },
      forecast: { chapter: 420, score: 50 },
    })
    if (archive.through === 420) expect(newForecasts(archive)).toEqual([])
  }, 15000)
  it('clamps both ledgers before serializing and rejects ambiguous inputs', async () => {
    const setHeaders = vi.fn()
    const request = (query: string, cap = '404') =>
      load({
        url: new URL('https://example.org/theories/backtest?' + query),
        cookies: { get: () => cap },
        setHeaders,
      } as unknown as Parameters<typeof load>[0])
    const early = await request('chapter=420')
    expect(early.chapter).toBe(404)
    expect(early.abstentions).toEqual([])
    expect(early.pending.every((row) => !row.forecast)).toBe(true)
    expect(JSON.stringify(early)).not.toContain('Bonolenov')
    expect(setHeaders).toHaveBeenCalledWith({
      'cache-control': 'private, no-store',
      vary: 'Cookie',
    })
    expect((await request('chapter=420', '0')).total).toBe(0)
    await expect(request('chapter=abc')).rejects.toMatchObject({ status: 400 })
    await expect(request('chapter=404&chapter=420')).rejects.toMatchObject({ status: 400 })
  })
})
