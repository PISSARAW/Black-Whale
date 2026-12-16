import { it, expect } from 'vitest'
import { theShip, spaceAt } from './blueprint'
import { SurfaceWalker } from './SurfaceWalker'
import { StairNavigator, stairInteractionArrival } from './StairNavigator'
import { linkUnderfoot } from './navigation'
import { gangwayPaths, gangwayDirection, enterGangway, stepGangway } from './gangwayNavigation'
import type { Vec2 } from './types'

const ship = theShip()
const paths = gangwayPaths(ship)
const routeA = paths.find((p) => p.link.to === 'tier-1-route-a-landing')!
const legs: Vec2[][] = [
  [
    [8.75, -65.8],
    [8.75, -55.65],
    [-105, -55.65],
    [-105, 67.6],
    [0, 67.6],
    [0, 69],
  ],
  [
    [0, -84],
    [0, -75],
    [-40, -75],
    [-42, -72],
    [-42, -66],
    [-40, -66],
    [-40, 56],
    [-42, 56],
    [-42, 63],
    [-35, 63],
  ],
  [
    [-35, -80.5],
    [-94.5, -80.5],
    [-94.5, -74],
    [-92, -74],
    [-92, -28],
    [-94.5, -28],
    [-94.5, -17.5],
    [-42, -17.5],
  ],
  [
    [-42, -17.5],
    [-40, -17.5],
    [-40, 7],
    [29.75, 7],
    [29.75, 12.1],
  ],
]

class Walk {
  at = routeA.to
  tier = routeA.toTier
  walker = new SurfaceWalker()
  stairs = new StairNavigator(ship)
  get plan() {
    return ship.plans.get(this.tier)!
  }
  get room() {
    return spaceAt(this.plan, this.at)?.id
  }

  bridge() {
    const reverse = this.tier === routeA.toTier
    const direction = gangwayDirection({ path: routeA, reverse, progress: 0, auto: false })
    const movement: Vec2 = [direction[0] * 0.2, direction[1] * 0.2]
    const walk = enterGangway(paths, { tierId: this.tier, at: this.at, movement, open: true })!
    for (let i = 0; i < 1000; i++) {
      const step = stepGangway(walk, this.at, movement)
      this.at = step.at
      walk.progress = step.progress
      if (!step.arrived) continue
      this.tier = ship.spaces.get(step.destination)!.tierId
      expect(this.room).toBe(step.destination)
      return
    }
    throw Error('Route A')
  }

  bulkhead() {
    const found = linkUnderfoot(ship.links, this.room ?? null, this.at)!
    expect(found.link.kind).toBe('bulkhead')
    this.at = stairInteractionArrival(found, { facing: 0, looking: 0 })!.at!
    this.tier = ship.spaces.get(found.to)!.tierId
    expect(this.room).toBe(found.to)
  }

  step(goal: Vec2) {
    const from = this.at
    const dx = goal[0] - from[0],
      dz = goal[1] - from[1]
    const r = Math.hypot(dx, dz)
    if (r < 0.001) return 'reached'
    const f = Math.min(1, 0.2 / r)
    const to: Vec2 = [from[0] + dx * f, from[1] + dz * f]
    this.at = this.walker.move(this.plan, { from, to, extras: [], ghost: false })
    const spaceId = this.room ?? null
    const crossing = this.stairs.cross({
      spaceId,
      from,
      at: this.at,
      height: this.walker.floor(this.plan, this.at),
      enabled: true,
    })
    if (!crossing) return 'moving'
    this.at = crossing.arrival.at!
    this.tier = ship.spaces.get(crossing.spaceId)!.tierId
    this.stairs.arrived(spaceId!, crossing.spaceId)
    expect(this.room).toBe(crossing.spaceId)
    return 'crossed'
  }

  leg(points: Vec2[], destination: string) {
    for (const [i, point] of points.entries()) {
      let result = this.step(point)
      for (let n = 0; result === 'moving' && n < 1000; n++) result = this.step(point)
      if (result === 'crossed') expect(i).toBe(points.length - 1)
      else expect(result, this.tier + ' ' + this.at + ' toward ' + point).toBe('reached')
    }
    expect(this.room).toBe(destination)
  }
}
it('walks route A to the dining hall and back without Plans, with the bridge extended', () => {
  const walk = new Walk()
  walk.bridge()
  walk.leg(legs[0], 'tier-2-bulkhead')
  walk.bulkhead()
  walk.leg(legs[1], 'tier-4-forward-corridor')
  walk.leg(legs[2], 'tier-5-main-corridor')
  walk.leg(legs[3], 'tier-5-central-dining-hall')
  walk.leg([...legs[3]].reverse(), 'tier-4-central-passage')
  walk.leg([...legs[2]].reverse(), 'tier-3-aft-corridor')
  walk.leg([...legs[1]].reverse(), 'tier-3-bulkhead-access')
  walk.bulkhead()
  walk.leg([...legs[0]].reverse(), routeA.link.from)
  walk.bridge()
  expect(walk.room).toBe(routeA.link.to)
}, 30000)

it('walks the starboard approach, avoiding both intermediate stair forks on the return trip', () => {
  const walk = new Walk()
  const upper: Vec2[] = [
    [56.8, -28],
    [56.8, -17.5],
    [49, -17.5],
    [49, -15.75],
    [-36, -15.75],
    [-41, -17.5],
    [-42, -17.5],
  ]
  walk.tier = 'tier-4'
  walk.at = upper[0]
  walk.leg(upper, 'tier-5-main-corridor')
  walk.leg(legs[3], 'tier-5-central-dining-hall')
  walk.leg([...legs[3]].reverse(), 'tier-4-central-passage')
  walk.leg([...upper].reverse(), 'tier-4-starboard-corridor')
  expect(walk.at[0]).toBeCloseTo(56.8, 2)
  expect(walk.at[1]).toBeCloseTo(-28, 2)
}, 30000)
