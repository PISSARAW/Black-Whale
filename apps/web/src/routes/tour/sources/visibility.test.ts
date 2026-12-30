import { expect, it } from 'vitest'
import { catalogue, empty, members, results } from './indexer'
it.each([true, false])('limits the register, search, bookmarks and 3D geometry (fr %s)', (fr) => {
  const complete = catalogue(fr)
  const id = 'tier-1-vip-casino'
  expect(complete.byId.has(id)).toBe(true)
  expect(complete.byChapter.get(420)?.length).toBeGreaterThan(0)
  for (const limit of [359, 419]) {
    const lib = catalogue(fr, limit)
    expect(lib.rows.length).toBeGreaterThan(0)
    expect(lib.chapters.every((n) => n <= limit)).toBe(true)
    expect(lib.byId.has(id)).toBe(false)
    expect(lib.ship.spaces.has(id)).toBe(false)
    expect(results(lib, { ...empty, query: '420' })).toEqual([])
    expect(results(lib, empty, { [id]: { saved: true } })).toEqual([])
    expect(lib.rows.flatMap((e) => members(lib, e)).every((r) => lib.byId.has(r.id))).toBe(true)
  }
  expect(catalogue(fr, 0).rows).toEqual([])
  expect(catalogue(fr).byId.has(id)).toBe(true)
})
