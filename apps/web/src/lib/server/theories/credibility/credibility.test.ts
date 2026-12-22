import { describe, it, expect } from 'vitest'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { readings } from '../readings'
import { objections } from './objections'
import { focus } from './focus'
import { combine, credibilityAt } from './index'
import { historyAt, replay } from '../history'
import { reviewedHypothesesAt } from '../hypothesisReviews'

const catalogue = registryAt(theories, 420)
const entries = catalogue.filter((entry) => entry.id !== 'bw-138')
const ratings = credibilityAt(entries, 420)
describe('chapter-scoped credibility', () => {
  it('classifies every dated objection and binds each central claim to its own theory', async () => {
    const all = await ratings
    expect(Object.keys(focus).sort()).toEqual(entries.map((e) => e.id).sort())
    expect(Object.keys(objections).sort()).toEqual(Object.keys(readings).sort())
    for (const [id, history] of Object.entries(readings))
      expect(objections[id]).toHaveLength(history.length)
    for (const entry of entries) {
      const group = all.get(entry.id)!
      const points = reviewedHypothesesAt(entry, 420, () => null)
      expect(Object.keys(group)).toEqual(points.map((p) => p.id))
      const core = Object.keys(group).filter((id) => group[id].central)
      expect(core.length).toBeGreaterThan(0)
      expect(core.sort()).toEqual([...focus[entry.id].ids].sort())
    }
  })
  it('replays 139 theories and 352 claims without erasing direct evidence', async () => {
    const archive = await replay(theories, [420])
    expect(archive.series['bw-138'].at(-1)?.assessment).toMatchObject({ score: null })
    const assessments = entries.map((e) => historyAt(archive, e, 420).assessment)
    expect(assessments).toHaveLength(139)
    expect(assessments.filter((a) => a.score === null)).toHaveLength(0)
    expect(assessments.filter((a) => a.credibility?.original === null)).toHaveLength(108)
    const all = assessments.flatMap((a) => Object.values(a.credibility!.ratings))
    expect(all).toHaveLength(352)
    expect(all.every((r) => r.score >= 10 && r.score <= 90)).toBe(true)
    expect(archive.series['bw-024'][0].assessment).toMatchObject({ score: 0, verdict: 'refuted' })
    expect(archive.series['bw-031'][0].assessment).toMatchObject({
      score: 38,
      credibility: { core: 15, original: 60 },
    })
  })
  it('caps the late visit and its dependent but keeps the alternative signal separate', async () => {
    const all = await ratings
    const visit = all.get('bw-035')!
    expect(visit['bw-035-1-claim-access']).toMatchObject({ score: 35, spatial: 10 })
    expect(visit['bw-035-1-claim-trigger']).toMatchObject({
      score: 35,
      ceiling: 'bw-035-1-claim-access',
    })
    const host = all.get('bw-090')!
    expect(host['bw-090-1-claim-relay']).toMatchObject({ score: 35, central: false })
    expect(host['bw-090-1-claim-identity']).toMatchObject({ score: 42, central: true })
    expect(host['bw-090-1-claim-rice'].spatial).toBe(0)
  })
  it('does not count a duplicate, a conditional opponent or a shared chapter as new support', async () => {
    const all = await ratings
    expect(all.get('bw-012')!['bw-012-1-claim-father'].score).toBe(41)
    expect(all.get('bw-132')!['bw-132-1-claim-chain']).toMatchObject({
      score: 78,
      support: 'bw-063-1-claim-duration',
    })
    expect(all.get('bw-063')!['bw-063-1-claim-duration'].score).toBe(73)
    expect(all.get('bw-136')!['bw-136-1-claim-witness'].score).toBe(70)
    const reversed = await credibilityAt([...entries].reverse(), 420)
    expect(reversed).toEqual(all)
  })
  it('respects decisive verdicts and separates alternatives from joint requirements', async () => {
    const alternatives = (await ratings).get('bw-086')!
    const options = structuredClone(alternatives)
    Object.values(options)[0].score = 15
    Object.values(options)[1].score = 45
    const open = { score: null, verdict: 'unknown' } as const
    expect(combine('bw-086', open, options).score).toBe(45)
    for (const base of [
      { verdict: 'confirmed', score: 100 },
      { verdict: 'refuted', score: 0 },
      { verdict: 'conflict', score: null },
    ] as const)
      expect(combine('bw-086', base, options)).toMatchObject(base)
    expect(combine('bw-086', open, {})).toEqual(open)
  })
  it('does not send later judgements, hidden claims or later links to earlier readers', async () => {
    const chapter = 418
    const early = await credibilityAt(registryAt(theories, chapter), chapter)
    const row = early.get('bw-132')!
    expect(row['bw-132-1-claim-radius']).toBeUndefined()
    expect(JSON.stringify(early.get('bw-063'))).not.toContain('bw-084')
    const before = await credibilityAt(registryAt(theories, 404), 404)
    expect(before.get('bw-024')!['bw-024-1-claim-sighting'].score).toBe(50)
    expect((await ratings).get('bw-024')!['bw-024-1-claim-sighting'].score).toBe(15)
  })
})
