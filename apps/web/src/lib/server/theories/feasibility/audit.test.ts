import { it, expect } from 'vitest'
import { theories } from '../catalog'
import { replay } from '../history'
import { scanChapter } from '../reviewQueue'
import { plans } from './plans'
import { policyFor } from './policy'
import { evaluateWorld, compareWorld, coverage } from './audit'

it('accounts for every atomic test and isolates the indirect effect of spatial exclusions', async () => {
  const archive = await replay(theories, [420])
  const rows = await evaluateWorld(theories, archive, 420)
  const audit = compareWorld(rows, [])
  expect(rows).toHaveLength(384)
  expect([...audit.keys()].sort()).toEqual(Object.keys(plans).sort())
  expect(coverage(audit)).toEqual({ test: 384, gap: 324, outside: 0, changed: 0, affected: 3 })
  expect(rows.filter((r) => r.score === null || r.neutral === null)).toEqual([])
  expect(
    rows.filter((r) => r.scope === 'test' && r.feasibility.status === 'compatible'),
  ).toHaveLength(56)
  expect(rows.filter((r) => r.scope === 'test' && r.feasibility.status === 'unknown')).toHaveLength(
    324,
  )
  expect(audit.get('bw-035-1-claim-trigger')).toMatchObject({
    scope: 'test',
    kind: 'measurement',
    impact: -7,
    ceiling: 'bw-035-1-claim-access',
  })
  expect(audit.get('bw-090-1-claim-relay')).toMatchObject({ impact: -9, adjustment: 'excluded' })
  expect(audit.get('bw-035-1-claim-access')).toMatchObject({ impact: -10, adjustment: 'excluded' })
  expect(rows.filter((r) => r.kind === 'canon')).toHaveLength(213)
  expect(rows.every((r) => r.scope === 'test' && r.feasibility.status !== 'outside')).toBe(true)
  expect(coverage(compareWorld(rows, rows)).changed).toBe(0)
  await expect(evaluateWorld(theories, archive, 421)).rejects.toThrow(/horizon/)
  expect(() => policyFor('unregistered')).toThrow(/Missing/)
})
it('flags a revised time constraint without requiring a score change or a new scene', async () => {
  const archive = await replay(theories, [420, 421])
  const rows = await evaluateWorld(theories, archive, 421)
  const prior = structuredClone(rows)
  const duration = prior.find((r) => r.kind === 'duration')!
  duration.feasibility.anchors = [{ chapter: 419, clock: 'earlier' }]
  const world = compareWorld(rows, prior)
  expect(coverage(world).changed).toBe(1)
  const queue = scanChapter(theories, { archive, chapter: 421, scenes: [], world })!
  const item = queue.candidates.flatMap((r) => r.atoms).find((a) => a.id === duration.id)!
  expect(item.signals).toContainEqual({ kind: 'world' })
  expect(item.outcome).toMatchObject({ state: 'stable', needsReview: true })
})
