import { describe, expect, it } from 'vitest'
import { catalogue } from './catalogue.server'
import { explorable } from './exploration.server'
import { bundle } from './journey/bundle.server'
import { transport } from './geo/transport/network'
import { coverage } from './geo/transport/coverage'
import { findRoute } from './geo/transport/route'
import { fitTrip } from './geo/transport/map'
import { modes, timing, type Options } from './geo/transport/cost'
import { humanPoint } from './survey/frame'
import { plan } from './geo/planner'
import { area } from './geo/area'
import { camera } from './sphere'
import {
  land,
  locate,
  toLake,
} from '../../../../../packages/canon-compiler/src/geography/atlas/world'
import { planet } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from './types'
function world(cap: number | null, fr = true) {
  const a = catalogue(cap, fr)
  return explorable(a, bundle(a, cap))
}
const full = world(null),
  graph = transport(full)
const defaults: Options = { modes, priority: 'time', island: false }
const city = [...graph.nodes.values()].filter((n) => n.city)
describe('Transport audit', () => {
  it('counts unique services and honours chapter caps', () => {
    expect(city).toHaveLength(28)
    expect(graph.edges.length).toBe(77)
    const ids = graph.edges.map((e) =>
      [e.mode, Math.min(e.from, e.to), Math.max(e.from, e.to)].join('/'),
    )
    expect(new Set(ids).size).toBe(ids.length)
    for (const cap of [1, 39, 110, 184, 185, 217, 318, 343, 359]) {
      const a = world(cap),
        g = transport(a)
      expect(g.nodes.has(78)).toBe(cap >= 185)
      expect(g.nodes.has(114)).toBe(cap >= 359)
      expect(g.nodes.has(173)).toBe(false)
      for (const n of g.nodes.values())
        if (n.id > 0) expect(a.pins.some((p) => Number(p.id.slice(3)) === n.id)).toBe(true)
    }
  })
  it('agrees with routing every pair of cities under both access rules', () => {
    for (const island of [false, true]) {
      const options = { ...defaults, island }
      let count = 0
      for (const [i, a] of city.entries())
        for (const b of city.slice(i + 1)) {
          const result = findRoute(graph, { start: a.id, end: b.id, options })
          if (!result) continue
          expect(result.stages[0]?.from).toBe(a.id)
          expect(result.stages.at(-1)?.to).toBe(b.id)
          expect(result.hours).toBeGreaterThan(0)
          expect(result.stages.some((e) => e.restricted) && !island).toBe(false)
          count++
        }
      expect(count).toBe(island ? 378 : 218)
      expect(coverage(full, graph, options)).toMatchObject({
        served: 28,
        total: 28,
        pairs: count,
        possible: 378,
      })
    }
  })
  it('reports the isolated island network and the road-only subset separately', () => {
    const island = graph.edges.filter(
      (e) => e.from >= 67 && e.from <= 81 && e.to >= 67 && e.to <= 81,
    )
    expect(island).toHaveLength(21)
    expect(coverage(full, { ...graph, edges: island }, defaults)).toMatchObject({
      served: 8,
      pairs: 28,
    })
    expect(coverage(full, graph, { ...defaults, modes: [] })).toMatchObject({ pairs: 0, links: 0 })
    const road = coverage(full, graph, { ...defaults, modes: ['road'] })
    expect(road.pairs).toBeGreaterThan(28)
    expect(road.pairs).toBeLessThan(218)
  })
  it('does not silently add an air or sea crossing', () => {
    expect(findRoute(graph, { start: 47, end: 70, options: defaults })).toBeUndefined()
    expect(
      findRoute(graph, {
        start: 47,
        end: 70,
        options: { ...defaults, island: true, modes: ['air', 'road'] },
      }),
    ).toBeUndefined()
    expect(
      findRoute(graph, { start: 47, end: 133, options: { ...defaults, modes: [] } }),
    ).toBeUndefined()
    expect(findRoute(graph, { start: 47, end: 999, options: defaults })).toBeUndefined()
  })
  it('compares duration and distance with transfer waits charged once', () => {
    const fast = findRoute(graph, { start: 150, end: 58, options: defaults })!
    const short = findRoute(graph, {
      start: 150,
      end: 58,
      options: { ...defaults, priority: 'distance' },
    })!
    expect(fast.hours).toBeLessThanOrEqual(short.hours)
    expect(short.km).toBeLessThanOrEqual(fast.km)
    expect(fast.stages.map((s) => s.mode)).toEqual(['rail', 'rail'])
    expect(fast.stages.map((s) => s.delay)).toEqual([0.25, 0])
    expect(timing(fast.stages[0]!, 'road')).toMatchObject({ transfer: true, delay: 0.5 })
  })
  it('returns a reversible connected line even through coastal terminals', () => {
    const opts: Options = { ...defaults, modes: ['road', 'ferry'] }
    const there = findRoute(graph, { start: 19, end: 15, options: opts })!,
      back = findRoute(graph, { start: 15, end: 19, options: opts })!
    expect(there.km).toBeCloseTo(back.km, 8)
    expect(there.stages.flatMap((e) => e.points)).toEqual(
      back.stages.flatMap((e) => e.points).reverse(),
    )
    expect(there.changes).toBe(2)
  })
  it('keeps roads and trains on land and ferries offshore', () => {
    for (const e of graph.edges) {
      if (e.mode === 'air') continue
      for (const [i, p] of e.points.slice(1).entries()) {
        const [x, y] = humanPoint(full, e.points[i]!)!,
          [u, v] = humanPoint(full, p)!
        for (let j = 1; j < 200; j++) {
          const at: XY = [x + ((u - x) * j) / 200, y + ((v - y) * j) / 200]
          const onLand = land.some((a) => locate(a, at) !== 'outside')
          if (onLand === (e.mode === 'ferry'))
            throw Error(e.mode + ' ' + e.from + ' → ' + e.to + ' at ' + at)
        }
      }
    }
  })
  it('keeps metrics independent of language and human-map frame', () => {
    const early = world(343, false),
      g = transport(early)
    const a = findRoute(g, { start: 133, end: 97, options: defaults })!,
      b = findRoute(graph, { start: 133, end: 97, options: defaults })!
    expect(a.km).toBeCloseTo(b.km, 6)
    const points = [133, 97].map((id) => g.nodes.get(id)!.at)
    const road = plan(early, points, {
      mode: 'road',
      speed: 60,
      radius: planet.radiusKm,
      closed: false,
      avoid: false,
      ceiling: 1,
    })!
    expect(road.distance).toBeCloseTo(
      findRoute(g, { start: 133, end: 97, options: { ...defaults, modes: ['road'] } })!.km,
      6,
    )
    const triangle: XY[] = [
      [0.3, 0.5],
      [0.4, 0.51],
      [0.38, 0.49],
    ]
    expect(area(triangle, planet.radiusKm, false)).toBeCloseTo(
      area(triangle.map(toLake), planet.radiusKm)!,
      4,
    )
  })
  it.each([true, false])('frames the selected journey on a narrow screen, flat=%s', (flat) => {
    const size = { width: 360, height: 720 }
    const trip = findRoute(graph, { start: 47, end: 178, options: defaults })!
    const pose = fitTrip(trip.stages, { x: 0.5, y: 0.5, zoom: 1, outer: true, flat }, size)!
    const project = camera(size, pose)
    for (const point of trip.stages.flatMap((e) => e.points)) {
      const p = project(point)
      expect(p.z > 0 && p.x >= 0 && p.x <= 360 && p.y >= 0 && p.y <= 720).toBe(true)
    }
  })
})
