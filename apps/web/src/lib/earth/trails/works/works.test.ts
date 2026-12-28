import { it, expect } from 'vitest'
import { world } from '../../validation/edition'
import { sheet } from '../../export/sheet'
import { trails } from '../index.server'
import { project } from '../chronology'
import { visits } from '../visits'
import { counterparts, shared, selection, permalink } from '../navigation'
import { reference } from './labels'
const full = world(null, true)
const paths = trails(full)
const route = (key: string) => paths.find((p) => p.key === key)!
it('keeps the five works and eleven character routes out of capped editions and exports', () => {
  const extras = paths.filter((p) => p.work)
  expect(extras.filter((p) => p.category === 'arc')).toHaveLength(5)
  expect(extras.filter((p) => p.character)).toHaveLength(11)
  const limited = world(420, true)
  const restricted = trails(limited)
  expect(restricted.every((p) => !p.work)).toBe(true)
  expect(trails({ ...full, cap: 420 }).some((p) => p.work)).toBe(false)
  expect(trails({ ...limited, cap: null }).some((p) => p.work)).toBe(false)
  for (const trail of extras) {
    expect(selection(restricted, new URLSearchParams(permalink(trail, 0, null)))).toBeUndefined()
    expect(sheet(limited.atlas, { scope: 'trail', trail })).toEqual([])
    expect(sheet(full.atlas, { scope: 'trail', trail }).length).toBeGreaterThan(0)
    for (const stop of trail.stops) {
      expect(reference(stop)).toBeTruthy()
      expect(reference(stop)).not.toContain('Ch. 0')
      expect(shared(paths, trail, stop).every((x) => paths[x.actor]!.work === trail.work)).toBe(
        true,
      )
    }
  }
})
it('omits incomplete circus routes instead of jumping between hotels', () => {
  const atlas = { ...full.atlas, pins: full.atlas.pins.filter((p) => p.id !== 'he-176') }
  expect(trails({ ...full, atlas }).some((p) => p.work === 'hisoka-past')).toBe(false)
})
it('distinguishes memories, the two village visits and the later report', () => {
  const arc = route('volume-zero-arc')
  expect(project(arc, 'story').stops[0]?.kind).toBe('memory')
  expect(visits(arc, arc.stops[0]!)).toHaveLength(2)
  expect(project(arc, 'physical').stops.map((s) => s.id)).toEqual([
    'he-064',
    'he-131',
    'he-063',
    'he-065',
    'he-064',
  ])
  expect(route('volume-zero-kurapika').stops).not.toContainEqual(arc.stops.at(-1))
  expect(project(route('phantom-rouge-gon'), 'memories').stops).toEqual([])
})
it('keeps the film tournament a single stay and links only matching people', () => {
  const film = route('last-mission-gon')
  expect(visits(film, film.stops[0]!)).toEqual([film.stops])
  expect(counterparts(paths, route('hisoka')).map((x) => paths[x.actor]?.key)).toEqual([
    'hisoka-past-hisoka',
  ])
  expect(counterparts(paths, route('kurapika')).map((x) => x.work)).toEqual([
    'volume-zero',
    'last-mission',
    'anime-1999',
  ])
  expect(counterparts(paths, route('last-mission-arc'))).toEqual([])
})
