import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { describe, it, expect } from 'vitest'
import events from '../../../../../../data/events/events.json'
import { hasVoyageTime } from '../../../../../../packages/domain/src/voyage-clock'
import { catalogue } from '../catalogue.server'
import type { XY } from '../types'
import { bundle } from './bundle.server'
import { corridors } from './corridors'
import { inside, shoreline } from './coasts'
import { logbook } from './log.server'
import { sail } from './sail'
import { advance, selected, windowLabel } from './story'
import { ecology } from './wild'
import { duration, limit } from './waters'
import { port } from './port'
import { landing } from './landing'
import { vesselSize } from './vessel'
const a = catalogue(null, true),
  all = bundle(a, null),
  routes = corridors(a)
const at = (n: number) => bundle(catalogue(n, false), n)
describe('Expedition data', () => {
  it('keeps diagrams local and includes all seventeen regions', () => {
    expect(all.places.length).toBe(17)
    for (const area of all.places) {
      if (area.focus) expect(a.pins.some((p) => p.id === area.focus)).toBe(true)
      expect(new Set(area.nodes.map((n) => n.id)).size).toBe(area.nodes.length)
      expect(
        area.nodes.every((n) => n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100 && n.label),
      ).toBe(true)
    }
    expect(all.places[0]?.focus).toBeUndefined()
    expect(all.places.at(-1)?.focus).toBeUndefined()
  })
  it('filters individual stops before serializing diagrams', () => {
    for (const n of [-1, 0, Infinity, NaN, 359.4])
      expect(at(n)).toEqual({ places: [], sectors: [], log: [] })
    for (const n of [1, 39, 43, 44, 71, 102, 185, 190, 318, 339, 420]) {
      expect(
        at(n)
          .places.flatMap((p) => p.nodes)
          .every((v) => v.ch > 0 && v.ch <= n),
      ).toBe(true)
    }
    expect(JSON.stringify(at(323))).not.toContain('he-043')
    expect(JSON.stringify(at(324))).toContain('he-043')
    expect(JSON.stringify(at(420))).not.toContain('Lukso')
  })
  it('separates the lake, passenger destination and unlocated expeditions', () => {
    expect(at(343).sectors).toHaveLength(0)
    expect(at(344).sectors.some((s) => s.id === 'pap')).toBe(true)
    expect(at(358).sectors.some((s) => s.id === 'landing')).toBe(false)
    expect(at(359).sectors.some((s) => s.id === 'landing')).toBe(true)
    for (const id of ['ai', 'zobae', 'wild'])
      expect(all.sectors.find((s) => s.id === id)).toMatchObject({ id, scene: expect.any(String) })
    expect(
      all.sectors.filter((s) => ['ai', 'zobae', 'wild'].includes(s.id)).every((s) => !s.at),
    ).toBe(true)
  })
  it('keeps the speculative ecosystem deterministic', () => {
    expect(ecology(3)).toEqual(ecology(3))
    expect(ecology(3)[0]?.r).not.toBe(ecology(4)[0]?.r)
  })
})
function cross([ax, ay]: XY, [bx, by]: XY, [cx, cy]: XY) {
  return (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
}
function checkLeg(p: XY, q: XY) {
  const middle: XY = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  for (const patch of a.patches) {
    expect(inside(middle, patch.ring)).toBe(patch.band === 'ocean')
    for (let j = 1; j < patch.ring.length; j++) {
      const l = patch.ring[j - 1]!,
        r = patch.ring[j]!
      if (cross(p, q, l) * cross(p, q, r) < 0 && cross(l, r, p) * cross(l, r, q) < 0)
        throw Error('Crossing ' + patch.id)
    }
  }
}
describe('Voyage', () => {
  it('never offers an early departure', () => {
    expect(logbook(358)).toEqual([])
    expect(corridors(catalogue(358, true))).toEqual([])
    expect(logbook(359)[0]).toMatchObject({ from: 0, to: 0, id: 'ch-359-ship-departs' })
  })
  it('checks each leg against every atlas edge', () => {
    expect(routes).toHaveLength(2)
    expect(routes[0]).not.toEqual(routes[1])
    for (const line of routes) {
      expect(line[0]).toEqual(port(a))
      expect(line.at(-1)).toEqual(landing(a))
      for (let i = 1; i < line.length; i++) checkLeg(line[i - 1]!, line[i]!)
    }
  })
  it('bounds playback and distinguishes the three model scales', () => {
    expect([1, 4, 18].map(vesselSize)).toEqual([26, 56, 104])
    expect(advance(duration - 1, 2)).toBe(duration)
    expect(advance(0, 1)).toBe(24)
    for (const route of routes) {
      expect(sail(route, -1).at).toEqual(route[0])
      expect(sail(route, limit).fraction).toBeCloseTo(21 / 56)
      expect(sail(route, duration + 1).at).toEqual(route.at(-1))
      expect(() => sail(route, NaN)).toThrow()
    }
  })
  it('includes every eligible event and respects flashbacks', () => {
    expect(new Set(all.log.map((e) => e.id))).toEqual(
      new Set(events.filter(hasVoyageTime).map((e) => e.id)),
    )
    expect(all.log.some((e) => [396, 397].includes(e.chapter))).toBe(false)
    expect(selected(all.log, 'unknown')).toBe(all.log.length - 1)
  })
  it('checks both ends of all narrative windows on both routes', () => {
    for (const [i, e] of all.log.entries()) {
      expect(selected(all.log, e.id)).toBe(i)
      expect(e.from).toBeGreaterThanOrEqual(all.log[i - 1]?.from ?? 0)
      expect(e.to ?? duration).toBeGreaterThanOrEqual(e.from)
      expect(windowLabel(e, true)).toContain('J')
      for (const route of routes)
        for (const h of [e.from, e.to ?? e.from]) {
          const p = sail(route, h)
          expect(inside(p.at, shoreline(a))).toBe(true)
          expect(p.fraction).toBeLessThan(1)
        }
    }
  })
  it('never leaks later anchors through a reading limit', () => {
    for (let cap = 359; cap <= 420; cap++) {
      const log = logbook(cap)
      expect(log.every((e) => e.chapter <= cap && e.from <= (e.to ?? duration))).toBe(true)
      expect(log.length).toBe(
        events.filter((e) => hasVoyageTime(e) && e.chapter <= cap && readableEvent(e.id, cap))
          .length,
      )
    }
  })
})
