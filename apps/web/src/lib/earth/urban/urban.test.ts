import { describe, it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { generate, type City } from './city'
import { detail, type Building } from './buildings'
import { around, center, x, y } from './site'
import { cost } from './streets'

const full = catalogue(null, true)
const entries = full.directory!
const cities = entries.filter((e) => e.kind === 'city')
describe('Political atlas', () => {
  it('retains the six mapped powers and five contiguous Mitene territories', () => {
    const powers = entries.filter((e) => e.kind === 'power')
    expect(powers).toHaveLength(6)
    for (const e of powers)
      expect(full.patches.some((p) => p.id === e.id && p.band === 'nation')).toBe(true)
    const members = entries.filter((e) => e.kind === 'member')
    expect(members.map((e) => e.adjacent?.length)).toEqual([1, 2, 2, 2, 1])
    for (const e of members)
      for (const id of e.adjacent!)
        expect(members.find((m) => m.id === id)?.adjacent).toContain(e.id)
  })
  it('keeps unresolved borders unlocated and links district to landmark', () => {
    const countries = entries.filter((e) => e.kind === 'country')
    expect(countries).toHaveLength(8)
    expect(countries.every((e) => !e.focus)).toBe(true)
    expect(entries.find((e) => e.id === 'he-035')).toMatchObject({
      parent: 'he-034',
      focus: 'he-036',
    })
    expect(cities).toHaveLength(28)
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length)
  })
  it('does not disclose records before chapter gates or emit dangling links', () => {
    for (const [chapter, id] of [
      [12, 9],
      [43, 35],
      [71, 47],
      [102, 60],
      [185, 76],
      [190, 84],
      [318, 97],
      [339, 106],
      [346, 8],
    ]) {
      const key = 'he-' + String(id).padStart(3, '0')
      expect(catalogue(chapter! - 1, true).directory!.some((e) => e.id === key)).toBe(false)
      expect(catalogue(chapter!, true).directory!.some((e) => e.id === key)).toBe(true)
    }
    for (const cap of [NaN, Infinity, -1, 1.5, 0])
      expect(catalogue(cap, true).directory).toEqual([])
    for (const cap of [6, 43, 71, 185, 190, 318, 339, 346, 420]) {
      const a = catalogue(cap, false)
      const ids = new Set([...a.pins, ...a.directory!].map((e) => e.id))
      for (const e of a.directory!) {
        expect(['he-012', 'he-013', 'he-065']).not.toContain(e.id)
        if (e.focus) expect(a.pins.some((p) => p.id === e.focus)).toBe(true)
        if (e.parent) expect(ids.has(e.parent)).toBe(true)
      }
    }
  })
})
function network(c: City) {
  const graph = new Map<number, number[]>(),
    edges = new Set<string>()
  for (const { a, b } of c.roads) {
    // Unit cardinal edges can only intersect at common endpoints.
    if (!around(a).includes(b) || a >= b || !Number.isFinite(cost(c.s, a, b)))
      throw Error('Invalid segment')
    edges.add(a + '/' + b)
    graph.set(a, [...(graph.get(a) ?? []), b])
    graph.set(b, [...(graph.get(b) ?? []), a])
  }
  expect(edges.size).toBe(c.roads.length)
  const seen = new Set([center])
  for (const i of seen) for (const j of graph.get(i) ?? []) seen.add(j)
  expect(seen.size).toBe(graph.size)
  return seen
}
function checkFoundation(t: Building) {
  const { block: b, left, top, w, h } = t.lot
  if (t.base !== b.z || t.w <= 0 || t.h <= 0) throw Error('Invalid foundation')
  if (t.x <= left || t.y <= top || t.x + t.w >= left + w || t.y + t.h >= top + h)
    throw Error('Setback violation')
}
function checkFrontage({ lot }: Building) {
  const { block: b, left, top, w, h } = lot
  const a = b.front.a
  const aligned = (v: number, lo: number, span: number) =>
    Math.abs(v - lo) < 1e-6 || Math.abs(v - lo - span) < 1e-6
  if (!(x(a) === x(b.front.b) ? aligned(x(a), left, w) : aligned(y(a), top, h)))
    throw Error('No frontage')
}
function inspect(t: Building, others: Building[]) {
  checkFoundation(t)
  checkFrontage(t)
  for (const u of others) {
    if (t !== u && t.x < u.x + u.w && u.x < t.x + t.w && t.y < u.y + u.h && u.y < t.y + t.h)
      throw Error('Overlap')
  }
}
function checkPad(c: City, seen: ReadonlySet<number>, pad: City['pads'][number]) {
  const { block: b, facility, houses } = pad
  const levels = b.corners.map((i) => c.s.relief[i]!)
  if (Math.min(...levels) < 0 || Math.max(...levels) !== b.z) throw Error('Unsupported pad')
  if (!seen.has(b.front.a) || !c.roads.includes(b.front)) throw Error('Isolated block')
  if (facility && houses.length) throw Error('Double occupancy')
  if (facility === 'port') expect(c.s.relief[b.i - 1]).toBe(-1)
  for (const h of houses) inspect(h, houses)
}
describe('Local plans', () => {
  it('keeps the same geometry across detail levels and repeated visits', () => {
    expect([1, 1.65, 3].map(detail)).toEqual([0, 1, 2])
    const snapshot = (id: string) => JSON.stringify(generate(id).pads)
    expect(snapshot('he-047')).toEqual(snapshot('he-047'))
    expect(snapshot('he-047') === snapshot('he-076')).toBe(false)
  })
  it.each(cities)('checks streets, facilities and footprints in $name', ({ id }) => {
    const c = generate(id)
    const seen = network(c)
    expect(c.pads.length).toBeGreaterThan(30)
    expect(new Set(c.pads.map((p) => p.block.i)).size).toBe(c.pads.length)
    for (const pad of c.pads) checkPad(c, seen, pad)
    const hubs = [...c.hubs.values()]
    expect(hubs).toContain('station')
    expect(hubs).toContain('industry')
    expect(hubs.includes('port')).toBe(c.s.maritime)
    if (id === 'he-106') expect(hubs).toContain('airport')
  })
})
