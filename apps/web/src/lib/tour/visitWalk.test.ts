import { describe, expect, it } from 'vitest'
import { theShip, spawnPoint, type TierPlan } from './blueprint'
import { roomExits } from './walkExits'
import { walkChoices, primaryDirection } from './visitDirections'
import { floorRoute } from './floorRoute'
import { readPosition } from './mapPosition'
import { viewpointUrl } from './pageNavigation'
import { pointInPolygon } from '@black-whale/scene-kit/tour/geometry-math'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import { VisitWalk } from './visitWalk.svelte'
import { SurfaceWalker } from './SurfaceWalker'

const ship = theShip()
const ballroom = ship.spaces.get('tier-1-banquet-hall')!
const level = ship.plans.get(ballroom.tierId)!
const start = spawnPoint(ballroom, level.structures)

function testPlan(end: number) {
  const room = {
    ...ballroom,
    footprint: [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ],
  } as Space
  return {
    ...level,
    spaces: [room],
    structures: [],
    walls: [{ start: [5, 0], end: [5, end], spaceId: room.id }],
  } as TierPlan
}

describe('walking by destination', () => {
  it('routes around an obstacle and rejects a sealed destination', () => {
    const at: Vec2 = [2, 2],
      goal: Vec2 = [8, 2]
    const route = floorRoute(testPlan(5), at, goal)
    expect(route.at(-1)).toEqual(goal)
    expect(route.some((p) => p[1] > 5)).toBe(true)
    expect(floorRoute(testPlan(10), at, goal)).toEqual([])
    expect(floorRoute(testPlan(5), at, [-1, 0])).toEqual([])
  })
  it('offers real doors from the banquet hall and changes the bearing when turning', () => {
    const exits = walkChoices(level, start, roomExits(ship, level, ballroom.id))
    expect(exits.map((e) => e.exit.room.id)).not.toContain('tier-1-princes-quarters-gate')
    expect(primaryDirection(exits, 0)).toHaveLength(1)
    for (const { exit } of exits) {
      expect(pointInPolygon(exit.at, exit.room.footprint)).toBe(true)
      expect(floorRoute(level, start, exit.at).length, exit.room.id).toBeGreaterThan(0)
    }
    const front = primaryDirection([exits[0]], 0)[0]
    const reverse = primaryDirection([exits[0]], Math.PI)[0]
    expect(Math.abs(reverse.angle - front.angle)).toBeCloseTo(Math.PI)
  })
  it('lets manual controls take precedence', () => {
    const walk = new VisitWalk(() => {})
    walk.destination = [5, 6]
    expect(
      walk.steer({ at: [0, 0], pace: 2, delta: 0.01, enabled: true, moving: true }, [0, -2]),
    ).toEqual([0, -2])
    expect(walk.destination).toBeNull()
  })
  it('moves through the real collision model to the nearest exit', () => {
    const exit = walkChoices(level, start, roomExits(ship, level, ballroom.id))[0].exit
    const walker = new SurfaceWalker()
    let at = start
    for (const next of floorRoute(level, start, exit.at)) {
      at = walker.move(level, { from: at, to: next, extras: [], ghost: false })
    }
    expect(pointInPolygon(at, exit.room.footprint)).toBe(true)
  })
})
describe('camera link', () => {
  it('keeps the active event, precise position and orientation after leaving a manga angle', () => {
    const pose = { space: ballroom.id, heading: 1.002315, pitch: -0.42, at: start }
    const current = new URL(
      'https://example.test/fr/tour?mangaView=stale&deck=tier-2&heading=-2&eventId=a',
    )
    const share = viewpointUrl({
      current,
      spaceId: ballroom.id,
      tierId: level.tier.id,
      pose,
      eventId: 'b',
    })
    expect(share.searchParams.get('eventId')).toBe('b')
    expect(share.searchParams.has('mangaView')).toBe(false)
    expect(share.searchParams.has('deck')).toBe(false)
    expect(readPosition(share, ballroom)).toEqual(pose)
    for (const pitch of ['NaN', 'Infinity', '10', '']) {
      share.searchParams.set('pitch', pitch)
      expect(readPosition(share, ballroom)?.pitch).toBeUndefined()
    }
  })
})
