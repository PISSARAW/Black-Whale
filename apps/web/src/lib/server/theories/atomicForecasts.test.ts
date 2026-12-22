import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { theoryArchive } from './archive'
import { locks } from './forecasts'
import { prospectiveAt } from './prospective'
import { captureAtoms, evaluateAtoms, verifyAtoms, type AtomicLock } from './atomicForecasts'
import type { AtomicDecision } from './atomicDecisions'
import { replay, type Archive } from './history'
import snapshot from './atomic-420.json'
import { load } from '../../../routes/theories/backtest/+page.server'

const angle = 'bw-001-1-claim-angle'
const knowledge = 'bw-001-1-claim-knowledge'
function event(
  id: string,
  chapter: number,
  verdict: AtomicDecision['verdict'] = 'confirmed',
): AtomicDecision {
  return {
    id,
    chapter,
    eventId: 'scene-' + chapter,
    verdict,
    reason: { fr: 'preuve ' + chapter, en: 'evidence ' + chapter },
  }
}
async function fixture() {
  const { series } = await theoryArchive()
  return {
    through: 425,
    series: Object.fromEntries(
      Object.entries(series).map(([id, list]) => [id, list.filter((p) => p.chapter <= 420)]),
    ),
  }
}
function audit(archive: Archive, entries: AtomicDecision[], chapter = archive.through) {
  return evaluateAtoms(theories, { archive, chapter }, { entries, facts: entries })!
}

describe('Individual prospective cohort', () => {
  it('reproduces all original scores and tests from 139 theories without inheriting outcomes', async () => {
    const archive = await fixture()
    const rows = snapshot as AtomicLock[]
    expect(new Set(rows.map((r) => r.id)).size).toBe(352)
    expect(new Set(rows.map((r) => r.theory)).size).toBe(139)
    expect(captureAtoms(theories, await replay(theories, [420], 'p15'))).toEqual(rows)
    expect(() => verifyAtoms(rows.slice(1))).toThrow(/cohort/)
    expect(() => verifyAtoms([{ ...rows[0], adjusted: 99 }, ...rows.slice(1)])).toThrow(/cohort/)
    const r = audit(archive, [], 420)
    expect(r).toMatchObject({
      total: 352,
      pending: 352,
      count: 0,
      adjustedCount: 280,
      excluded: 0,
      brier: null,
      adjustedBrier: null,
      undecided: { total: 309 },
      supported: { total: 40 },
      contradicted: { total: 3 },
    })
    expect(r.rows.find((x) => x.id === 'bw-024-1-claim-sighting')?.state).toBe('pending')
  }, 15000)
  it('scores siblings independently and leaves the parent cohort unchanged', async () => {
    const archive = await fixture()
    const entries = [event(knowledge, 421), event(angle, 422, 'refuted'), event(knowledge, 423)]
    const first = audit(archive, entries, 421)
    expect(first).toMatchObject({ count: 1, pending: 351, confirmed: 1, refuted: 0 })
    expect(JSON.stringify(first)).not.toContain('scene-422')
    const r = audit(archive, entries)
    expect(r).toMatchObject({
      count: 2,
      pending: 350,
      confirmed: 1,
      refuted: 1,
      theories: 1,
      undecided: { count: 2 },
    })
    expect(r.brier).toBeCloseTo((0.48 ** 2 + 0.45 ** 2) / 2, 9)
    expect(r.adjustedBrier).toBeCloseTo((0.3 ** 2 + (5.5 / 12) ** 2) / 2, 9)
    expect(r.rows.find((x) => x.id === knowledge)).toMatchObject({ resolved: 421 })
    expect(prospectiveAt(theories, { chapter: 425, archive, locks })?.count).toBe(0)
  })
  it('withdraws disputed outcomes only when the correction becomes visible', async () => {
    const archive = await fixture()
    const entries = [
      event(knowledge, 421),
      event(angle, 421),
      event(knowledge, 422, 'refuted'),
      event(angle, 422, 'withdrawn'),
    ]
    expect(audit(archive, entries, 421).count).toBe(2)
    const r = audit(archive, entries)
    expect(r).toMatchObject({ excluded: 2, pending: 350, count: 0, brier: null })
    expect(r.rows.find((x) => x.id === knowledge)?.state).toBe('conflict')
    expect(r.rows.find((x) => x.id === angle)?.state).toBe('withdrawn')
  })
  it('rejects invalid keys, backdating, duplicate rows and unverified events', async () => {
    const archive = await fixture()
    const e = event(angle, 421)
    expect(() => audit(archive, [event('not-a-frozen-id', 421)])).toThrow(/decision/)
    expect(() => audit(archive, [event(angle, 420)])).toThrow(/decision/)
    expect(() => audit(archive, [e, e])).toThrow(/Duplicate/)
    expect(() =>
      evaluateAtoms(
        theories,
        { chapter: 421, archive },
        { entries: [e], facts: [{ ...e, chapter: 420 }] },
      ),
    ).toThrow(/evidence/)
    expect(() => audit(archive, [], 426)).toThrow(/stale/)
  })
  it('keeps edited, absent and replaced definitions in the fixed denominator', async () => {
    const archive = await fixture()
    delete archive.series['bw-001']
    const points = archive.series['bw-002']
    points.push({ ...points.at(-1)!, chapter: 422, version: 2 })
    const edited = theories.map((t) =>
      t.id !== 'beyond-no-royal-child'
        ? t
        : {
            ...t,
            versions: t.versions.map((v) => ({
              ...v,
              hypotheses: v.hypotheses.map((h) => ({ ...h, test: { fr: 'autre', en: 'other' } })),
            })),
          },
    )
    const r = evaluateAtoms(edited, { chapter: 425, archive }, { entries: [], facts: [] })!
    expect(r.rows.find((x) => x.id === knowledge)?.state).toBe('missing')
    expect(r.rows.find((x) => x.theory === 'bw-002')?.state).toBe('superseded')
    expect(r.rows.find((x) => x.theory === 'beyond-no-royal-child')?.state).toBe('changed')
    expect(r.pending + r.excluded + r.count).toBe(352)
  })
  it('clamps the complete dataset at the route before serialization', async () => {
    const request = (cap: string) =>
      load({
        url: new URL('https://example.org/theories/backtest?chapter=420'),
        cookies: { get: () => cap },
        setHeaders: () => {},
      } as unknown as Parameters<typeof load>[0])
    expect((await request('419')).atoms).toBeNull()
    expect((await request('420')).atoms?.total).toBe(352)
  })
})
