import { visibleEvents } from '../history/events.server'
import { describe, it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { generate } from '../urban/city'
import { local, node, distance } from './metres'
import { district } from './scene'
import { arrive } from './arrival'
import { streetscape, contains } from './doors'
import { move, clear } from './move'
import { network } from './network'
import { traffic } from './traffic'
import { conflict } from '../history/conflicts'
import { journeys } from '../history/transits'
import { bundle } from '../journey/bundle.server'
describe('Walking and time', () => {
  it('places timber and urban roofs above their own building footprints', () => {
    for (const id of ['he-038', 'he-047']) {
      const city = generate(id)
      const home = local(city)[0]!
      const solids = district(city, [home])
      expect(solids[0]).toEqual({ ...home.box, base: 0, height: 0.54, color: '#b3a68f' })
      const roof = solids.find((part) => part.color === (id === 'he-038' ? '#745239' : '#65747b'))
      expect(roof?.base).toBeCloseTo(3.74 + (home.floors - 1) * 3 + 0.35)
      expect(roof?.w).toBeCloseTo(id === 'he-038' ? home.box.w + 1.4 : home.box.w * 0.35)
    }
  })

  const full = catalogue(null, true)
  it.each(full.directory!.filter((e) => e.kind === 'city'))(
    'walks through each front door and back in $name',
    ({ id }) => {
      const c = generate(id),
        homes = local(c),
        s = streetscape(homes, c.s.maritime)
      const graph = network(c.roads)
      for (const i of graph.links.keys()) expect(graph.path(60, i).at(-1)).toBe(i)
      for (const home of homes) {
        const v = arrive([home], home.approach)
        if (!clear(s, v)) throw Error('Blocked entrance')
        const steps = Math.ceil((distance(home.approach, home.door) + 1) / 0.3)
        for (const forward of [1, -1]) {
          for (let j = 0; j < steps; j++) {
            const old = { ...v }
            move(s, v, { dt: 0.05, run: true, turn: 0, forward })
            if (distance(v, old) > 0.301) throw Error('Jump')
          }
          if (contains(home.box, v) !== (forward === 1)) throw Error('Door blocked')
        }
        if (distance(v, home.approach) > 0.001) throw Error('Drift')
      }
      const start = arrive(homes, node(60))
      for (let j = 0; j < 100; j++) move(s, start, { dt: 0.1, run: true, turn: 0, forward: 1 })
      expect(homes.some((h) => contains(h.box, start))).toBe(true)
      expect(clear(s, start)).toBe(true)
      expect(traffic(c)(40).walkers.every((p) => Number.isFinite(p.x + p.z))).toBe(true)
    },
  )
  it('protects late revelations and separates sighting from stay', () => {
    const data = bundle(full, null)
    expect(data.history?.[0]?.chapter).toBe(1)
    expect(data.history?.filter((e) => e.archive)).toHaveLength(visibleEvents(Infinity).length)
    expect(data.history?.some((e) => e.stays.some((s) => s.continuous))).toBe(true)
    const partial = bundle(catalogue(393, true), 393)
    expect(JSON.stringify(partial)).not.toContain('ch-392-lynch-exposes')
  })
  it('exposes every published leg at a checkpoint without advancing the spoiler cap', () => {
    const all = bundle(full, null).history!.flatMap((e) => e.legs)
    for (const leg of journeys) expect(all).toContainEqual(expect.objectContaining(leg))
    const early = bundle(catalogue(8, true), 8).history!
    expect(early.flatMap((e) => e.legs).every((l) => l.chapter <= 8)).toBe(true)
  })
  it('flags reversed dates and excludes ordinary speed checks for Nen', () => {
    const times = { depart: { from: 1, to: 2 }, arrive: { from: 3, to: 4 } }
    const bounds = { minimumKm: 100, maximumKph: 5 }
    expect(conflict(journeys[0]!, times, bounds)).toBe('unreachable')
    expect(conflict(journeys.at(-1)!, times, bounds)).toBe('unknown')
    expect(conflict(journeys[0]!, { depart: times.arrive, arrive: times.depart })).toBe('reversed')
  })
})
