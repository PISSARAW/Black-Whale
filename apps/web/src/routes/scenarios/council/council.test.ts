import { expect, it } from 'vitest'
import { hunt, type Model, troupe, trajectories } from '$lib/scenarios/model'
import { relations } from '$lib/server/warRelations'
import { branches, decode, nextCamera } from './simulation'
import { panes } from './camera'

const ties = relations('fr').filter((t) => t.from === troupe || t.from.startsWith('mafia-'))
const actors = Array.from(new Set(ties.flatMap((t) => [t.from, t.to])), (id) => ({ id, name: id }))
const model: Model = { source: troupe, stance: 100, response: 0.75, steps: 3, omitted: hunt }
const rows = trajectories(actors, ties, model)

it('keeps the same starting position and reaction rate on the two sides of the comparison', () => {
  const results = branches(rows, ties, model)
  const keep = trajectories(actors, ties, { ...model, steps: 6, omitted: '' })
  expect(results.map((r) => r.baseline)).toEqual(keep.map((r) => r.values))
  for (const row of results) {
    expect(row.baseline[0]).toBe(row.values[0])
    expect(row.delta).toBe(row.values[model.steps] - row.baseline[model.steps])
  }
})

it('only follows people present in the selected network', () => {
  expect(nextCamera(rows, { ...model, steps: 0 })).toBe(troupe)
  expect(nextCamera(rows, { ...model, steps: 1 })).toBe('mafia-heilly')
  expect(nextCamera(rows, model)).not.toBe(troupe)
})

it('drops saved decisions that are invalid or outside the current reading window', () => {
  const save = { story: hunt, model }
  const text = JSON.stringify([
    save,
    null,
    {},
    { story: hunt, model: { ...model, source: 'prince-benjamin' } },
    { story: hunt, model: { ...model, steps: 7 } },
    { story: hunt, model: { ...model, response: 0.3 } },
  ])
  expect(decode(text, ties)).toEqual([save])
  expect(
    decode(
      text,
      ties.filter((t) => t.chapter < 384),
    ),
  ).toEqual([])
})

it('compares in matched viewports and stacks the alternatives on a phone', () => {
  expect(panes(1366, 800, true)).toEqual([
    { x: 0, y: 0, w: 683, h: 800, reference: true },
    { x: 683, y: 0, w: 683, h: 800, reference: false },
  ])
  expect(panes(390, 622, true)).toEqual([
    { x: 0, y: 0, w: 390, h: 311, reference: true },
    { x: 0, y: 311, w: 390, h: 311, reference: false },
  ])
  expect(panes(390, 622, false)).toEqual([{ x: 0, y: 0, w: 390, h: 622, reference: false }])
})
