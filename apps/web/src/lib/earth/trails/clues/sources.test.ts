import { it, expect } from 'vitest'
import { edition } from '../../validation/edition'
import { project } from '../chronology'
import { visits } from '../visits'
import { account } from './reviewed.server'

it('rejects a reviewed note assigned to a different person or pin', () => {
  const line = {
    id: 'return',
    text: 'Ging returned to Whale Island.',
    chapter: 65,
    speaker: 'Mito',
  }
  expect(() => account(line, { actor: 'gon', site: 14, note: ['', ''] })).toThrow('return')
  expect(() => account(line, { actor: 'ging', site: 15, note: ['', ''] })).toThrow('return')
})
it.each([true, false])('keeps the two Ging testimonies separate fr=%s', (fr) => {
  const paths = (cap: number) => edition(cap, fr).journey.trails.find((r) => r.key === 'ging')
  expect(paths(64)).toBeUndefined()
  const ging = paths(65)!
  expect(ging.stops.map((s) => s.clue?.action)).toEqual(['leave', 'return'])
  expect(ging.stops.map((s) => s.clue?.witness)).toEqual(['Mito', 'Grandmother'])
  expect(project(ging, 'physical').stops).toHaveLength(0)
})
it('keeps the later geography gate and distinguishes two trips from a plan', () => {
  const before = edition(343).journey.trails
  expect(before.flatMap((r) => r.stops).some((s) => s.clue?.chapter === 341)).toBe(false)
  const paths = edition(420).journey.trails
  const isaac = paths.find((r) => r.key === 'netero')!
  const stop = isaac.stops.find((s) => s.clue)!
  expect(stop).toMatchObject({ ch: 344, clue: { chapter: 341, basis: 'archive', count: 2 } })
  expect(visits(isaac, stop)).toHaveLength(2)
  const beyond = paths.find((r) => r.key === 'beyond')!
  expect(beyond.stops.filter((s) => s.id === 'he-110').map((s) => s.kind)).toEqual([
    'memory',
    'planned',
  ])
  expect(beyond.stops[0]?.clue).toMatchObject({ actor: 'beyond', witness: 'Isaac Netero' })
})
