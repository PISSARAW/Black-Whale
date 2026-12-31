import { expect, it, vi } from 'vitest'
import { theories } from '../catalog'
import { replay } from '../history'
import { scanChapter } from '../reviewQueue'
import { reviewData } from '../reviewScenes'
import { compareWorld, evaluateWorld } from './audit'
import { canonQueries } from './canonQueries'
import * as facts from './canonIndex'
import { indexMeasurements, measure, type Query, type Sample } from './evaluate'
import { plans } from './plans'
import { policyFor } from './policy'

const label = { fr: 'Critère', en: 'Criterion' }
type Values = Sample['values']
function simulate(...records: Values[]) {
  const events = records.map((_, i) => ({
    id: String(i),
    chapter: 421,
    sources: [{ chapterId: 'ch-421' }],
  }))
  return indexMeasurements(
    events,
    421,
    Object.fromEntries(records.map((values, i) => [i, { values, chapter: 421 }])),
  )
}
function status(id: string, ...records: Values[]) {
  return measure(id, simulate(...records), label).status
}
it('has one independent query per non-spatial hypothesis', () => {
  const expected = Object.keys(plans).filter((id) => policyFor(id).kind === 'canon')
  expect(expected).toHaveLength(213)
  expect(Object.keys(canonQueries).sort()).toEqual(expected.sort())
})
function equalityWitness([key, op, value]: Query['test'][number], pass: boolean): Values {
  const other =
    typeof value === 'boolean' ? !value : typeof value === 'number' ? value + 1 : 'other'
  return { [key]: pass === (op === 'is') ? value : other }
}

// Exercise both branches of every necessary condition, independently of live facts.
function witness([key, op, value]: Query['test'][number], pass: boolean): Values {
  if (op === 'is' || op === 'not') return equalityWitness([key, op, value], pass)
  if (typeof value === 'number' && op === 'before') return { [key]: pass ? value - 1 : value }
  if (typeof value !== 'string') throw new Error(key)
  if (op === 'before') return { [key]: pass ? 1 : 2, [value]: 2 }
  return { [key]: 1, [value]: pass === (op === 'same') ? 1 : 2 }
}
it.each(Object.keys(canonQueries))('checks both outcomes, absence and conflict for %s', (id) => {
  const { when, test } = canonQueries[id]
  const complete: Values = Object.assign({}, ...[...when, ...test].map((c) => witness(c, true)))
  expect(status(id)).toBe('unknown')
  expect(status(id, complete)).toBe('compatible')
  for (const term of test) {
    const opposite = witness(term, false)
    expect(status(id, { ...complete, ...opposite })).toBe('excluded')
    expect(status(id, complete, opposite)).toBe('unknown')
    const partial = { ...complete }
    delete partial[term[0]]
    expect(status(id, partial)).toBe('unknown')
  }
  for (const guard of when)
    expect(status(id, { ...complete, ...witness(guard, false) })).toBe('unknown')
})
it('shares parentage across rivals and requires all fourteen exclusions for a universal negative', () => {
  const family = 'beyond-no-royal-child-1-all-princes'
  const fourth = { tserriednichFather: 'Beyond' }
  expect(status('bw-012-1-claim-father', fourth)).toBe('compatible')
  expect(status('bw-134-1-claim-prince', fourth)).toBe('compatible')
  expect(status('bw-055-1-claim-father', fourth)).toBe('excluded')
  expect(status('beyond-no-royal-child-1-fourth-prince', fourth)).toBe('excluded')
  expect(status(family, fourth)).toBe('excluded')
  expect(status(family, { tserriednichFather: 'Nasubi' })).toBe('unknown')
  expect(status('beyond-no-royal-child-1-fourth-prince', { tserriednichFather: 'unknown' })).toBe(
    'unknown',
  )
  expect(canonQueries[family].test).toHaveLength(14)
})
it('keeps an unidentified fourteenth entrant open and rejects competing names after registration', () => {
  const entrants = ['hisoka', 'pariston', 'chrollo'].map((name) => 'bw-122-1-claim-' + name)
  expect(entrants.map((id) => status(id, { wobleEligible: false }))).toEqual([
    'unknown',
    'unknown',
    'unknown',
  ])
  expect(entrants.map((id) => status(id, { registeredFourteenth: 'Chrollo' }))).toEqual([
    'excluded',
    'excluded',
    'compatible',
  ])
})
it('gates chapter passages and delayed event disclosures without revealing a future clue', async () => {
  const data = await reviewData()
  const clue = 'bw-031-1-claim-deduction'
  const at = (id: string, n: number) => measure(id, facts.canonIndex(data, n), label)
  expect(at(clue, 412)).toMatchObject({ status: 'unknown', anchors: [], label })
  expect(at(clue, 413)).toMatchObject({ status: 'excluded', anchors: [{ chapter: 413 }] })
  expect(measure(clue, facts.canonIndex({ ...data, chapters: [] }, 413), label).status).toBe(
    'unknown',
  )
  expect(at('bw-081-1-claim-flow', 371).anchors).toEqual([])
  expect(at('bw-081-1-claim-flow', 372).anchors).toHaveLength(1)
  expect(at('bw-058-1-claim-secret', 400).status).toBe('unknown')
  expect(at('bw-058-1-claim-secret', 401).status).toBe('compatible')
})
it('replays a new source through the score and review queue, then suspends it on conflict', async () => {
  const original = facts.canonIndex
  const spy = vi.spyOn(facts, 'canonIndex').mockImplementation((data, ch) => {
    const index = original(data, ch)
    if (ch >= 424)
      index.set('tserriednichFather', [{ eventId: 'test-a', chapter: 424, value: 'Beyond' }])
    if (ch >= 425)
      index.get('tserriednichFather')!.push({ eventId: 'test-b', chapter: 425, value: 'Nasubi' })
    return index
  })
  try {
    const archive = await replay(theories, [420, 424, 425])
    const id = 'beyond-no-royal-child-1-fourth-prince'
    const before = await evaluateWorld(theories, archive, 420)
    const now = await evaluateWorld(theories, archive, 424)
    const world = compareWorld(now, before)
    expect(world.get(id)).toMatchObject({ changed: true, feasibility: { status: 'excluded' } })
    expect(world.get(id)!.score!).toBeLessThanOrEqual(35)
    const queue = scanChapter(theories, { archive, chapter: 424, world, scenes: [] })!
    expect(
      queue.candidates.flatMap((r) => r.atoms).find((r) => r.id === id)?.signals,
    ).toContainEqual({ kind: 'world' })
    const later = compareWorld(await evaluateWorld(theories, archive, 425), now)
    expect(later.get(id)).toMatchObject({
      changed: true,
      impact: 0,
      feasibility: { status: 'unknown' },
    })
  } finally {
    spy.mockRestore()
  }
})
