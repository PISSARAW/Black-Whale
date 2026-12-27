import { expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { bundle } from './journey/bundle.server'
import { explorable } from './exploration.server'
import { evidence } from './evidence.server'
import { stories } from './history/stories'

function edition(cap: number | null) {
  const base = catalogue(cap, true)
  const journey = bundle(base, cap)
  const atlas = explorable(base, journey)
  return { refs: evidence(atlas, journey, cap), paths: stories(journey.places, true), atlas }
}
it('separates the Yorknew reading checkpoint from the indexed manga view', () => {
  expect(edition(71).refs['he-047']).toBeUndefined()
  expect(edition(85).refs['he-047']).toContainEqual(
    expect.objectContaining({ kind: 'view', chapter: 85 }),
  )
})
it.each([1, 4, 39, 71, 119, 185, 420, null])(
  'only guides readers to available stops and images at %s',
  (cap) => {
    const { refs, paths, atlas } = edition(cap)
    const ids = new Set(atlas.pins.map((p) => p.id))
    for (const path of paths) {
      expect(path.stops.length).toBeGreaterThan(1)
      for (const stop of path.stops) {
        expect(ids.has(stop.id), stop.id).toBe(true)
        expect(stop.ch).toBeLessThanOrEqual(cap ?? Infinity)
      }
    }
    for (const ref of Object.values(refs).flat())
      expect(ref.chapter).toBeLessThanOrEqual(cap ?? Infinity)
    if (cap === 39) expect(paths.flatMap((p) => p.stops).some((s) => s.id === 'he-047')).toBe(false)
    if (cap === null) expect(paths).toHaveLength(4)
  },
)
