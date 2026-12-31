import { describe, expect, it } from 'vitest'
import { buildShip, spaceAt, spawnPoint } from './blueprint'
import { pointInPolygon } from './geometry'
import {
  ACCEL,
  BREATH_RISE,
  FRICTION,
  SPRINT_SPEED,
  VISITOR_RADIUS,
  WALK_SPEED,
  breathOf,
  glide,
  resolveMovement,
} from './navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { wall } from './navigation.fixtures'

describe('walking the reconstruction itself', () => {
  const ship = buildShip()

  it('keeps the visitor inside the ship from every spawn point', () => {
    for (const [tierId, plan] of ship.plans) {
      for (const space of plan.spaces) {
        const start = spawnPoint(space, plan.structures)
        // Shove hard in each direction; every push has to end up somewhere
        // that is still a room, never out in the hull.
        for (const direction of [
          [20, 0],
          [-20, 0],
          [0, 20],
          [0, -20],
        ] as Vec2[]) {
          const target: Vec2 = [start[0] + direction[0], start[1] + direction[1]]
          const end = resolveMovement(start, target, plan.walls)
          const landed = spaceAt(plan, end)
          expect(landed, `${tierId}/${space.id} walked out of the ship`).not.toBeNull()
        }
      }
    }
  })

  it('lets the visitor through the gate of a cell, and nowhere else along it', () => {
    for (const [cellId, outside] of [
      ['tier-1-vip-jail-cell-first-class', 'tier-1-vip-jail-corridor'],
      ['tier-1-vip-jail-cell-standard', 'tier-1-vip-jail-corridor'],
      ['tier-1-vvip-prison-beyond-cell', 'tier-1-vvip-prison-beyond-watch'],
    ]) {
      const cell = ship.spaces.get(cellId)!
      const plan = ship.plans.get(cell.tierId)!
      const front = plan.doorways.find(
        (door) => [door.a, door.b].includes(cellId) && [door.a, door.b].includes(outside),
      )!

      const span = Math.hypot(front.end[0] - front.start[0], front.end[1] - front.start[1])
      const along: Vec2 = [
        (front.end[0] - front.start[0]) / span,
        (front.end[1] - front.start[1]) / span,
      ]
      const across: Vec2 = [-along[1], along[0]]
      const middle: Vec2 = [
        (front.start[0] + front.end[0]) / 2,
        (front.start[1] + front.end[1]) / 2,
      ]
      // Which way the cell lies from its own front.
      const facing = pointInPolygon([middle[0] + across[0], middle[1] + across[1]], cell.footprint)
        ? 1
        : -1
      const step = (from: Vec2, distance: number): Vec2 => [
        from[0] + across[0] * facing * distance,
        from[1] + across[1] * facing * distance,
      ]

      // Straight at the gate: in.
      expect(
        pointInPolygon(
          resolveMovement(step(middle, -2), step(middle, 2), plan.walls),
          cell.footprint,
        ),
        `${cellId} cannot be entered`,
      ).toBe(true)

      // The same walk two metres along the front runs into the grille.
      const beside: Vec2 = [middle[0] + along[0] * 2, middle[1] + along[1] * 2]
      expect(
        pointInPolygon(
          resolveMovement(step(beside, -2), step(beside, 2), plan.walls),
          cell.footprint,
        ),
        `${cellId} can be walked into through its bars`,
      ).toBe(false)
    }
  })

  it('never spawns the visitor inside a wall', () => {
    for (const plan of ship.plans.values()) {
      for (const space of plan.spaces) {
        const start = spawnPoint(space, plan.structures)
        expect(pointInPolygon(start, space.footprint)).toBe(true)
        expect(resolveMovement(start, start, plan.walls)).toEqual(start)
      }
    }
  })
})

describe('a single frame of walking', () => {
  /**
   * The bug this guards is the one that took walking away entirely.
   *
   * `resolveMovement` used to discard any move shorter than `EPSILON`, which is
   * the 5 cm tolerance for two coordinates being the same point. A frame of
   * walking is not that kind of quantity: at `WALK_SPEED` it is 3,5 cm at 60 Hz,
   * so every frame was thrown away and the visitor could only look around. The
   * old 6 m/s cleared the tolerance by luck.
   *
   * So the frame rates go up to the ones a display actually runs at, and both
   * paces have to arrive somewhere: a walk that is only felt on a slow monitor is
   * not a walk.
   */
  const RATES = [30, 60, 90, 120, 144, 240]

  for (const rate of RATES) {
    for (const [pace, speed] of [
      ['a walk', WALK_SPEED],
      ['a run', SPRINT_SPEED],
    ] as const) {
      it(`moves the visitor on one frame of ${pace} at ${rate} Hz`, () => {
        const step = speed / rate
        const from: Vec2 = [5, 0]
        const to: Vec2 = [5 + step, 0]
        // Clear of the wall, so nothing but the guard can stop the move.
        const after = resolveMovement(from, to, wall)
        expect(after[0] - from[0]).toBeCloseTo(step, 6)
      })
    }
  }

  it('covers the ground it was asked for, frame by frame', () => {
    // A second of walking down a clear corridor is a second of walking: the
    // per-frame moves have to accumulate, not round away.
    let at: Vec2 = [5, 0]
    for (let frame = 0; frame < 60; frame++) {
      at = resolveMovement(at, [at[0] + WALK_SPEED / 60, at[1]], wall)
    }
    expect(at[0] - 5).toBeCloseTo(WALK_SPEED, 3)
  })

  it('still refuses a move of nothing at all', () => {
    const from: Vec2 = [5, 0]
    expect(resolveMovement(from, [5, 0], wall)).toBe(from)
  })

  it('still stops a frame of either pace at a wall', () => {
    for (const speed of [WALK_SPEED, SPRINT_SPEED]) {
      const step = speed / 60
      // Walking into the wall at x = 0 from the visitor's own radius away.
      const from: Vec2 = [VISITOR_RADIUS, 0]
      const after = resolveMovement(from, [from[0] - step, 0], wall)
      expect(after[0]).toBeGreaterThanOrEqual(VISITOR_RADIUS - 0.001)
    }
  })
})

/**
 * A body has a mass.
 *
 * The walk used to reach full speed in the frame the key went down and stand
 * still in the frame it came up, which is not somebody walking, it is a cursor
 * being dragged. What is checked here is not the numbers — they are a reading of
 * what a person does — but that the two ends of it hold: nothing is instant, and
 * everything settles exactly.
 */
describe('leaning into a walk', () => {
  const forward: Vec2 = [0, WALK_SPEED]
  const rest: Vec2 = [0, 0]
  /** One frame at 60 Hz, which is what the walk is felt at. */
  const FRAME = 1 / 60

  it('does not reach the pace in the frame the key goes down', () => {
    const after = glide(rest, forward, FRAME)
    expect(after[1]).toBeGreaterThan(0)
    expect(after[1]).toBeLessThan(WALK_SPEED)
  })

  it('reaches it in about the fifth of a second a person takes', () => {
    let velocity = rest
    for (let frame = 0; frame < 60; frame++) {
      velocity = glide(velocity, forward, FRAME)
      if (velocity[1] >= WALK_SPEED) {
        const seconds = (frame + 1) * FRAME
        expect(seconds).toBeGreaterThan(0.1)
        expect(seconds).toBeLessThan(0.35)
        return
      }
    }
    throw new Error('the visitor never reached a walking pace')
  })

  it('stops harder than it starts, because you can put a foot down', () => {
    expect(FRICTION).toBeGreaterThan(ACCEL)
    const stopping = glide(forward, rest, FRAME)
    const starting = glide(rest, forward, FRAME)
    expect(WALK_SPEED - stopping[1]).toBeGreaterThan(starting[1])
  })

  it('settles exactly rather than approaching forever', () => {
    // A velocity always a thousandth off its own pace makes the gait drift
    // against the footsteps, which are counted off the ground covered.
    let velocity = rest
    for (let frame = 0; frame < 120; frame++) velocity = glide(velocity, forward, FRAME)
    expect(velocity).toEqual(forward)

    let stopping = forward
    for (let frame = 0; frame < 120; frame++) stopping = glide(stopping, rest, FRAME)
    expect(stopping).toEqual(rest)
  })

  it('turns without gaining or losing speed on the way round', () => {
    // A body at speed leans into a new direction; it does not stop first. Which
    // means the approach has to be a vector one — take the axes separately and a
    // diagonal turn is a sprint.
    const across: Vec2 = [WALK_SPEED, 0]
    const turning = glide(forward, across, FRAME)
    expect(Math.hypot(turning[0], turning[1])).toBeLessThanOrEqual(WALK_SPEED + 1e-9)
  })

  it('is the same walk at any frame rate', () => {
    // One second of leaning in, taken in sixty steps or in two hundred and forty.
    const settle = (rate: number) => {
      let velocity = rest
      for (let frame = 0; frame < rate; frame++) velocity = glide(velocity, forward, 1 / rate)
      return velocity[1]
    }
    expect(settle(240)).toBeCloseTo(settle(60), 9)
  })
})

describe('the breath at a stand', () => {
  it('lifts the eye by millimetres and comes back', () => {
    let highest = -Infinity
    let lowest = Infinity
    for (let i = 0; i <= 200; i++) {
      const rise = breathOf(i * 0.05)
      highest = Math.max(highest, rise)
      lowest = Math.min(lowest, rise)
    }
    expect(highest).toBeCloseTo(BREATH_RISE, 3)
    expect(lowest).toBeCloseTo(-BREATH_RISE, 3)
  })

  it('is smaller than a single pace of the head, and turns all the way off', () => {
    // It is only ever seen standing still, and it must never be what a visitor
    // who asked for no head movement is left with.
    expect(BREATH_RISE).toBeLessThan(0.022)
    expect(breathOf(3.7, 0)).toBeCloseTo(0, 12)
  })
})
