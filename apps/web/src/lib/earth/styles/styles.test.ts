import { it, expect } from 'vitest'
import { menu, vector } from './modes'
import { political } from './political'
import { course } from './expedition'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { adjacent } from '../survey/borders'
function view(cap: number | null) {
  const a = catalogue(cap, true)
  return explorable(a, bundle(a, cap))
}
it('has the same five modes in both languages and keeps two independent of relief', () => {
  const fr = menu(true),
    en = menu(false)
  expect(fr.map((m) => m.id)).toEqual(en.map((m) => m.id))
  expect(new Set(en.map((m) => m.label)).size).toBe(5)
  expect(fr.filter((m) => vector(m.id)).map((m) => m.id)).toEqual(['manga', 'political'])
})
it('keeps state colors stable and distinct across shared outlines', () => {
  const patches = view(null).patches,
    colors = political(patches)
  expect(colors.size).toBe(11)
  expect(political([...patches].reverse())).toEqual(colors)
  for (const p of patches.filter((p) => colors.has(p.id)))
    for (const id of adjacent(p, patches)) expect(colors.get(p.id)).not.toBe(colors.get(id))
})
it.each([1, 343, 344, 346, 358])('omits the course at chapter %i', (cap) => {
  expect(course(view(cap))).toBeUndefined()
})
it.each([359, 420, null])('uses only the edition ship position at %s', (cap) => {
  const a = view(cap),
    line = course(a)
  expect(line?.points.length).toBeGreaterThan(100)
  expect(line?.ship).toEqual(a.pins.find((p) => p.id === 'he-115')?.at)
  expect(course({ ...a, pins: a.pins.filter((p) => p.id !== 'he-115') })).toBeUndefined()
})
