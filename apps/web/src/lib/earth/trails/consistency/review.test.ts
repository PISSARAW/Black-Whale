import { it, expect } from 'vitest'
import type { Trail, Step } from '../types'
import type { Moment } from '../../history/chronicle.server'
import { edition, limits } from '../../validation/edition'
import { review } from './review'
const land = 'he-044',
  ship = 'he-115'
function stop(id: string, event: string): Step {
  return { id, event, kind: 'stop', ch: 360, label: id }
}
function path(...stops: Step[]): Trail {
  return { key: 'hisoka', category: 'person', name: 'Hisoka', stops }
}
function scene(id: string, hours: number, until = hours): Moment {
  return {
    id,
    hours,
    until,
    archive: true,
    site: 'unknown',
    chapter: 360,
    title: id,
    label: id,
    basis: 'stated',
  }
}
const route = path(stop(land, 'a'), stop(ship, 'b'))
it('rejects simultaneous disjoint sightings only at matching instants', () => {
  const times = [scene('a', 1), scene('b', 1)]
  expect(review(route, times).findings).toEqual([{ reason: 'simultaneous', from: 0, to: 1 }])
  expect(review(route, [scene('a', 0, 2), scene('b', 1)]).findings).toEqual([])
  expect(review(path(stop(ship, 'a'), stop('he-116', 'b')), times).findings).toEqual([])
  expect(
    review(route, [scene('a', 1), { ...scene('b', 1), basis: 'derived' }]).findings[0]?.reason,
  ).toBe('estimated')
})
it('keeps original indices through an undated observation and flashback', () => {
  const story = path(
    stop(land, 'a'),
    { ...stop(ship, 'x'), kind: 'memory' },
    stop(land, 'u'),
    stop(ship, 'b'),
  )
  const times = [scene('a', 12, 13), { ...scene('u', 1), until: null }, scene('b', 4, 8)]
  expect(review(story, times).findings).toEqual([{ reason: 'reversed', from: 0, to: 3 }])
  expect(review({ ...story, category: 'group' }, times).total).toBe(0)
  expect(review({ ...story, work: 'last-mission' }, times).total).toBe(0)
})
it('distinguishes a missing source from a misplaced observation', () => {
  expect(
    review(route, [{ ...scene('a', 0), site: 'black-whale-1' }]).findings.map((f) => f.reason),
  ).toEqual(['location', 'missing'])
})
it('ignores malformed and community time estimates', () => {
  for (const a of [scene('a', 8, 3), scene('a', NaN), { ...scene('a', 8), community: true }]) {
    expect(review(route, [a, scene('b', 2)]).timed).toBe(1)
  }
})
it('requires a continuous, actor-specific stay bounded by original scenes', () => {
  const p = path(stop(land, 'a'), stop(ship, 'b'), stop(land, 'c'))
  const stays = [{ actor: 'hisoka', site: land, start: 351, end: 356, continuous: true }]
  const times = [
    { ...scene('a', 1), chapter: 351, site: land },
    scene('b', 2),
    { ...scene('c', 3), chapter: 356, site: land, stays },
  ]
  expect(review(p, times).findings.map((f) => f.reason)).toEqual(['stay'])
  expect(review({ ...p, key: 'machi' }, times).findings).toEqual([])
  stays[0]!.continuous = false
  expect(review(p, times).findings).toEqual([])
})
it('uses the largest available interval and allows shortcuts', () => {
  const times = [scene('a', 0, 0.5), scene('b', 0.75, 1)]
  const edge = { from: land, to: ship, minSeconds: 3601, sourceId: 'test' }
  const network = { complete: true, passages: [edge] }
  expect(review(route, times, network).findings[0]?.reason).toBe('transfer')
  expect(review(route, times, { ...network, complete: false }).findings).toEqual([])
  expect(
    review(route, times, {
      ...network,
      passages: [edge, { ...edge, minSeconds: 3600, sourceId: 'shortcut' }],
    }).findings,
  ).toEqual([])
  expect(review(route, times).findings).toEqual([])
})
it.each(limits)('checks both languages without contradictions in edition %s', (cap) => {
  for (const fr of [true, false]) {
    const { journey } = edition(cap, fr)
    for (const p of journey.trails)
      expect(review(p, journey.history ?? []).findings, p.key).toEqual([])
  }
})
