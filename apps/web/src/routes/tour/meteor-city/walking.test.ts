import { itinerary } from './itinerary'
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
import {
  areaFor,
  district,
  doorway,
  exits,
  route,
  starts,
  eyeHeight,
  type Area,
  type Point,
  type Exit,
} from './walking'

import { createCity } from './city'
import { createPedestrian } from './pedestrian'
import { createTerrain, type Terrain } from './terrain'
const city = createCity()
const terrains = new Map<Area, Terrain>()
beforeAll(async () => {
  for (const area of new Set(LOCATIONS.map((p) => areaFor(p.id))))
    terrains.set(area, createTerrain(await city.load(area)))
}, 30000)
afterAll(() => city.dispose())

function follow(id: string, p: Point, exit: Exit) {
  const area = areaFor(id)
  const body = createPedestrian(terrains.get(area)!)
  const position = Object.assign(p, { y: eyeHeight(area, p.z) })
  body.place(position)
  for (const waypoint of route(id, p, exit)) {
    const steps = Math.ceil(Math.hypot(waypoint.x - p.x, waypoint.z - p.z) / 0.12)
    const delta = { x: (waypoint.x - p.x) / steps, z: (waypoint.z - p.z) / steps }
    for (let i = 0; i < steps; i++) {
      body.move(position, delta)
      body.settle(position, 1 / 30)
      const next = district(area, p)
      if (next !== id) return next
      const door = doorway(id, p)
      if (door) return door.to
    }
  }
  return id
}

describe('Meteor City on foot', () => {
  it('connects every model to the market street', () => {
    const seen = new Set(['quartier'])
    for (const id of seen) for (const link of exits[id]) seen.add(link.to)
    expect([...seen].sort()).toEqual(LOCATIONS.map((p) => p.id).sort())
  })

  for (const [id, links] of Object.entries(exits)) {
    for (const link of links) {
      it(id + ' → ' + link.to + ' and back', () => {
        const [x, z] = starts[id]
        const p = { x, z }
        expect(district(areaFor(id), p)).toBe(id)
        expect(follow(id, p, link)).toBe(link.to)
        const back = exits[link.to].find((e) => e.to === id)!
        if (link.arrival) [p.x, p.z] = link.arrival
        expect(doorway(link.to, p)).toBeUndefined()
        expect(follow(link.to, p, back)).toBe(id)
      })
    }
  }
})

function hike(z: number) {
  const body = createPedestrian(terrains.get('city')!)
  const p = { x: 0, y: 1.62, z }
  body.place(p)
  return (x: number, dz = 0) => {
    const frames = Math.ceil(Math.hypot(x, dz) * 10)
    for (let i = 0; i < frames; i++) {
      body.move(p, { x: x / frames, z: dz / frames })
      body.settle(p, 1 / 30)
    }
    for (let i = 0; i < 60; i++) body.settle(p, 1 / 60)
    return { ...p }
  }
}

describe('off-trail collisions on the actual models', () => {
  it('walks ten metres into the trees and follows uneven ground', () => {
    const p = hike(70)(10)
    expect(p.x).toBeCloseTo(10)
    expect(p.y).toBeGreaterThan(1.7)
  })
  it('stops at the trunk beside the clearing, then walks around it', () => {
    const move = hike(79.1)
    const p = move(7)
    expect(p.x).toBeGreaterThan(2)
    expect(p.x).toBeLessThan(3.6)
    move(-1)
    move(0, 2.4)
    expect(move(4).x).toBeGreaterThan(5)
  })
  it('climbs to the crest and descends back to the track', () => {
    const move = hike(35)
    expect(move(10).y).toBeGreaterThan(7.5)
    const back = move(-10)
    expect(back.x).toBeCloseTo(0)
    expect(back.y).toBeCloseTo(1.62, 1)
  })
  it('keeps the walker in front of the church facade outside the open portal', () => {
    const move = hike(-32)
    move(2.4)
    expect(move(0, -9).z).toBeGreaterThan(-36.73)
  })
  it('does not cross the edge of the model into empty space', () => {
    const p = hike(48)(60)
    expect(p.x).toBeGreaterThan(3)
    expect(p.x).toBeLessThan(31)
  })
})

describe('jumping and grabbing on the scrapyard model', () => {
  function walker() {
    const body = createPedestrian(terrains.get('city')!)
    const p = { x: 0, y: 1.62, z: 30 }
    body.place(p)
    function frames(count: number, dx = 0) {
      for (let i = 0; i < count; i++) {
        if (dx) body.move(p, { x: dx, z: 0 })
        body.settle(p, 1 / 60)
      }
    }
    return { p, body, frames }
  }
  it('jumps from rest, ignores mid-air presses and lands at the same height', () => {
    const { p, body, frames } = walker()
    const y = p.y
    body.jump(true)
    body.jump(false)
    frames(28)
    expect(p.y - y).toBeGreaterThan(0.9)
    body.jump(true)
    frames(25)
    expect(p.y - y).toBeLessThan(0.5)
    frames(75)
    expect(p.y).toBeCloseTo(y)
    body.jump(false)
    body.jump(true)
    frames(20)
    expect(p.y - y).toBeGreaterThan(0.7)
  })
  it('can let go mid-lift and land back in front of the obstacle', () => {
    const { p, body, frames } = walker()
    frames(100, 0.06)
    const start = { ...p }
    body.jump(true)
    frames(1, 0.06)
    expect(body.gripping).toBe(true)
    frames(12)
    expect(p.y).toBeGreaterThan(start.y)
    body.jump(false)
    frames(100)
    expect(body.gripping).toBe(false)
    expect(p.y).toBeCloseTo(start.y)
    expect(p.x).toBeCloseTo(start.x)
  })
  it('chains real ledges to climb a heap that stops ordinary walking', () => {
    const { p, body, frames } = walker()
    frames(140, 0.06)
    expect(p.x).toBeLessThan(4)
    body.jump(true)
    let grabs = 0
    for (let i = 0; i < 360 && p.x < 10; i++) {
      const before = body.gripping
      frames(1, 0.06)
      if (!before && body.gripping) grabs++
    }
    expect(grabs).toBeGreaterThan(1)
    expect(p.x).toBeGreaterThan(9.8)
    expect(p.y).toBeGreaterThan(7.5)
  })
})

it('walks every itinerary continuously from the previous crossing, including room thresholds', () => {
  const failures: string[] = []
  for (const from of Object.keys(exits)) {
    for (const to of Object.keys(exits)) {
      const [x, z] = starts[from]
      const p = { x, z }
      const path = itinerary(from, to)
      for (let i = 1; i < path.length; i++) {
        const id = path[i - 1]
        const exit = exits[id].find((e) => e.to === path[i])!
        if (follow(id, p, exit) !== exit.to) {
          failures.push([from, to, id, exit.to, p.x, p.z].join(' '))
          break
        }
        if (exit.arrival) [p.x, p.z] = exit.arrival
      }
    }
  }
  expect(failures).toEqual([])
}, 30000)

it('reaches the viewing spot in front of the flowers from the church square', async () => {
  const { toMemorial } = await import('./memorial')
  const body = createPedestrian(terrains.get('city')!)
  const p = { x: -9.1, y: 1.62, z: -21 }
  body.place(p)
  for (const waypoint of toMemorial(p)) {
    const steps = Math.ceil(Math.hypot(waypoint.x - p.x, waypoint.z - p.z) / 0.12)
    const delta = { x: (waypoint.x - p.x) / steps, z: (waypoint.z - p.z) / steps }
    for (let i = 0; i < steps; i++) {
      body.move(p, delta)
      body.settle(p, 1 / 30)
    }
  }
  expect(p.x).toBeCloseTo(starts.cimetiere[0])
  expect(p.z).toBeCloseTo(starts.cimetiere[1])
})
