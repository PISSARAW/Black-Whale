import { it, expect } from 'vitest'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { readings } from '../readings'
import { credibilityAt } from './index'
import { profiles } from './profiles'
import { replay } from '../history'

it('assigns a profile only to undecided readings and keys each to its actual references', () => {
  const keys = Object.entries(readings).flatMap(([id, versions]) =>
    versions.filter((v) => v.verdict === 'undecided').map((v) => id + '@' + v.chapters.join(',')),
  )
  expect(keys.sort()).toEqual(Object.keys(profiles).sort())
})
it('uses the visible evidence and never carries an undecided profile into a resolved reading', async () => {
  const get = async (n: number) =>
    (await credibilityAt(registryAt(theories, n), n)).get('bw-024')!['bw-024-1-claim-sighting']
  const before = await get(404)
  expect(before).toMatchObject({ score: 50, evidence: { signal: 'partial', points: 5, cost: 0 } })
  const after = await get(405)
  expect(after.score).toBe(15)
  expect(after.evidence).toBeUndefined()
  expect(await get(404)).toEqual(before)
})
it('regrades a claim only at the new reading, preserves ties and propagates the prerequisite', async () => {
  const a = await replay(theories, [417, 418, 419, 420])
  const rows = a.series['bw-132']
  const body = (n: number) =>
    rows.filter((p) => p.chapter <= n).at(-1)!.assessment.credibility!.ratings[
      'bw-132-1-claim-body'
    ]
  expect(body(418).evidence?.signal).toBe('partial')
  expect(body(419).evidence?.signal).toBe('clue')
  const all = (id: string) => a.series[id].at(-1)!.assessment.credibility!.ratings
  expect(all('bw-012')['bw-012-1-claim-father'].score).toBe(
    all('bw-134')['bw-134-1-claim-prince'].score,
  )
  expect(all('bw-112')['bw-112-1-claim-join']).toMatchObject({
    score: 52,
    base: 75,
    ceiling: 'bw-112-1-claim-brother',
  })
  expect(all('bw-133')['bw-133-1-claim-order']).toMatchObject({
    score: 35,
    evidence: { signal: 'absent', extra: 'chain' },
  })
})
it('reconciles all published scores with the visible breakdown at 420', async () => {
  const a = await replay(theories, [420])
  const theoriesAt420 = Object.values(a.series).map((rows) => rows[0].assessment)
  const atoms = Object.assign(
    {},
    ...theoriesAt420.map((t) => t.credibility?.ratings ?? {}),
  ) as NonNullable<(typeof theoriesAt420)[number]['credibility']>['ratings']
  expect(Object.values(atoms).filter((r) => r.evidence)).toHaveLength(309)
  for (const r of Object.values(atoms)) {
    const direct =
      r.base -
      r.deduction +
      (r.evidence?.points ?? 0) -
      (r.evidence?.cost ?? 0) -
      r.spatial +
      (r.support ? 3 : 0)
    expect(r.score).toBe(r.ceiling ? Math.min(direct, atoms[r.ceiling].score) : direct)
  }
  expect(theoriesAt420.filter((t) => t.score === 45)).toHaveLength(13)
  expect(Object.values(atoms).filter((r) => r.score === 45)).toHaveLength(43)
})
