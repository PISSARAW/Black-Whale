import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  SOLID_HATSU_KINDS,
  STAMP_LIMIT,
  TOUR_HATSU_KINDS,
  aimedSolid,
  aimedSpace,
  lockedPuppets,
  planWithout,
  solidNow,
  stampedPuppets,
  type TourWorld,
} from './hatsu'
import { pointInPolygon, structureFootprint } from './geometry'
import { RIPPER_ANT_TURNS } from './ripper'
import { ship, furnished, busiest, solidA, solidB, hit, centreOf } from './hatsu.fixtures'

describe('planWithout', () => {
  it('takes both the solid and the faces the visitor would have walked around', () => {
    const plan = ship.plans.get(furnished.tierId)!
    const stripped = planWithout(plan, [furnished.id])
    expect(stripped.structures.length).toBeLessThan(plan.structures.length)
    expect(stripped.walls.length).toBeLessThan(plan.walls.length)
    expect(stripped.spaces).toEqual(plan.spaces)
  })

  it('hands back the same plan when nothing was emptied', () => {
    const plan = ship.plans.get(furnished.tierId)!
    expect(planWithout(plan, [])).toBe(plan)
  })
})

describe('aiming down the reticle', () => {
  it('reaches past the room underfoot to the one being faced', () => {
    const plan = ship.plans.get(ship.decks[0].id)!
    const [a, b] = plan.spaces
    const from = centreOf(a)
    const to = centreOf(b)
    // The camera looks along (-sin yaw, -cos yaw).
    const heading = Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]))
    const aimed = aimedSpace(plan, { at: from, heading, range: 400 })
    expect(aimed).not.toBeNull()
    expect(aimed!.id).not.toBe(a.id)
  })

  it('falls back on the room underfoot when the ray leaves the deck', () => {
    const plan = ship.plans.get(ship.decks[0].id)!
    const space = plan.spaces[0]
    const aimed = aimedSpace(plan, { at: centreOf(space), heading: 0, range: 0.4 })
    expect(aimed?.id).toBe(space.id)
  })
})

describe('aiming at a solid', () => {
  it('routes the solid techniques to a solid and leaves the rest on the rooms', () => {
    expect(SOLID_HATSU_KINDS.has('impact')).toBe(true)
    // Blinky aims at a thing now — the bag takes objects, and only falls back
    // to the room when the reticle is on nothing.
    expect(SOLID_HATSU_KINDS.has('impact')).toBe(true)
    expect(SOLID_HATSU_KINDS.has('room-isolation')).toBe(false)
    for (const kind of SOLID_HATSU_KINDS) expect(TOUR_HATSU_KINDS).toContain(kind)
  })

  it('says so rather than doing nothing when the reticle holds no solid', () => {
    expect(hit(EMPTY_WORLD, 'impact', { solidId: null }).report).toEqual({ kind: 'no-solid' })
  })

  it('finds the solid the visitor is facing on the deck', () => {
    const plan = ship.plans.get(busiest.space.tierId)!
    const from = centreOf(busiest.space)
    const to = solidA.at
    const heading = Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]))
    expect(
      aimedSolid({ ship, world: EMPTY_WORLD }, plan, { at: from, heading, range: 120 }),
    ).not.toBeNull()
  })
})

describe('what a technique does to a solid', () => {
  it('crushes it flat without moving it', () => {
    const result = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id })
    const crushed = solidNow(solidA, result.world.solids[solidA.id])
    expect(crushed.height).toBeLessThan(solidA.height)
    expect(crushed.at).toEqual(solidA.at)
  })

  it('wraps it small and unwraps it undamaged', () => {
    const wrapped = hit(EMPTY_WORLD, 'pocket', { solidId: solidA.id })
    expect(solidNow(solidA, wrapped.world.solids[solidA.id]).size[0]).toBeLessThan(solidA.size[0])
    const back = hit(wrapped.world, 'pocket', { solidId: solidA.id })
    expect(solidNow(solidA, back.world.solids[solidA.id]).size).toEqual(solidA.size)
  })

  it('changes only the look, never the thing underneath', () => {
    const result = hit(EMPTY_WORLD, 'disguise', { solidId: solidA.id })
    const forged = solidNow(solidA, result.world.solids[solidA.id])
    expect(forged.kind).not.toBe(solidA.kind)
    expect(forged.size).toEqual(solidA.size)
    expect(forged.name).toBe(solidA.name)
  })

  // Ch. 61: the crate is an armchair to the room, and there is nothing on it
  // for a Hunter to find. A layer that tinted the solid would be the walk
  // handing out the detector the manga says nobody has — Gyo included, since
  // Gyo shows aura and the whole claim is that there is none to show.
  it('leaves no aura on a forged surface, and nothing for Gyo to find', () => {
    const result = hit(EMPTY_WORLD, 'disguise', { solidId: solidA.id })
    const hold = result.world.solids[solidA.id]!
    expect(hold.forged).toBe(true)
    expect(hold.aura).toBeUndefined()
    expect(solidNow(solidA, hold).aura).toBeUndefined()
  })

  it('stamps twenty heads and no more', () => {
    let world = EMPTY_WORLD
    const heads = ship.structures.slice(0, STAMP_LIMIT)
    heads.forEach((head, index) => {
      const stamped = hit(world, 'command', { solidId: head.id })
      expect(stamped.report).toMatchObject({ kind: 'stamped', puppets: index + 1 })
      world = stamped.world
    })
    expect(stampedPuppets(world)).toHaveLength(STAMP_LIMIT)

    // The twenty-first click is not a twenty-first stamp: the stamp is full, so
    // the thing under it is a place to send the crowd rather than a puppet.
    const full = hit(world, 'command', { solidId: ship.structures[STAMP_LIMIT].id })
    expect(full.report.kind).not.toBe('stamped')
    expect(stampedPuppets(full.world)).toHaveLength(STAMP_LIMIT)
  })

  it('locks and unlocks a head that already wears the stamp', () => {
    const stamped = hit(EMPTY_WORLD, 'command', { solidId: solidA.id })
    expect(lockedPuppets(stamped.world)).toEqual([])

    const locked = hit(stamped.world, 'command', { solidId: solidA.id })
    expect(locked.report).toMatchObject({ kind: 'stamp-locked', locked: true, locks: 1 })
    expect(lockedPuppets(locked.world)).toEqual([solidA.id])

    const unlocked = hit(locked.world, 'command', { solidId: solidA.id })
    expect(unlocked.report).toMatchObject({ kind: 'stamp-locked', locked: false, locks: 0 })
    expect(lockedPuppets(unlocked.world)).toEqual([])
  })

  it('takes a lock as the end of the marking and the start of the ordering', () => {
    // Stamped but with nothing locked, a cast at a fresh solid is one more
    // puppet; with something locked, the same cast is where they are sent.
    let world = hit(EMPTY_WORLD, 'command', { solidId: solidA.id }).world
    expect(hit(world, 'command', { solidId: solidB.id }).report).toMatchObject({ kind: 'stamped' })

    world = hit(world, 'command', { solidId: solidA.id }).world
    const told = hit(world, 'command', { solidId: solidB.id })
    expect(told.report).toMatchObject({ kind: 'ordered', puppets: 1 })
    expect(stampedPuppets(told.world)).toEqual([solidA.id])
  })

  it('sends the locked puppets and leaves the rest where they stand', () => {
    let world = hit(EMPTY_WORLD, 'command', { solidId: solidA.id }).world
    world = hit(world, 'command', { solidId: solidB.id }).world
    world = hit(world, 'command', { solidId: solidA.id }).world

    const before = solidNow(solidB, world.solids[solidB.id]).at
    const told = hit(world, 'command', { solidId: null, extra: { targetId: busiest.space.id } })
    expect(told.report).toMatchObject({ kind: 'ordered', spaceId: busiest.space.id, puppets: 1 })
    // The one that was locked went, and went somewhere inside the room it was
    // sent to; the one that was only stamped did not move at all.
    const sent = solidNow(solidA, told.world.solids[solidA.id])
    expect(pointInPolygon(sent.at, busiest.space.footprint)).toBe(true)
    expect(solidNow(solidB, told.world.solids[solidB.id]).at).toEqual(before)
    // Obeying does not use the stamp up: the crowd is still there to be told again.
    expect(lockedPuppets(told.world)).toEqual([solidA.id])
  })

  // Black Voice is on both sides of the line, so the reticle is what decides
  // which of its two halves runs: a thing under it takes the needle, and with
  // nothing under it the needle goes into the visitor.
  it('puts the needle in the thing under the reticle, and pulls it back out', () => {
    const stuck = hit(EMPTY_WORLD, 'puppet', { solidId: solidA.id })
    expect(stuck.report).toEqual({ kind: 'puppeted', solidId: solidA.id })
    expect(stuck.world.puppet).toBe(solidA.id)
    const freed = hit(stuck.world, 'puppet', { solidId: solidA.id })
    expect(freed.report).toEqual({ kind: 'puppet-released', solidId: solidA.id })
    expect(freed.world.puppet).toBeNull()
  })

  it('puts the needle in the visitor when the reticle holds no solid', () => {
    const self = hit(EMPTY_WORLD, 'puppet', { solidId: null })
    expect(self.report).toEqual({ kind: 'autopilot-started' })
    expect(self.world.body.autopilotUntil).toBeGreaterThan(0)
    expect(self.world.puppet).toBeNull()
  })

  it('speaks an order with nothing locked to nobody', () => {
    const stamped = hit(EMPTY_WORLD, 'command', { solidId: solidA.id }).world
    const told = hit(stamped, 'command', { solidId: null, extra: { targetId: busiest.space.id } })
    expect(told.report).toMatchObject({ kind: 'no-lock', stamped: 1 })
    expect(told.world.solids[solidA.id].at).toBeUndefined()
  })

  it('lets the third volley finish it', () => {
    let world = EMPTY_WORLD
    const hits = [1, 2].map((n) => {
      world = hit(world, 'barrage', { solidId: solidA.id }).world
      return n
    })
    expect(hits).toHaveLength(2)
    const last = hit(world, 'barrage', { solidId: solidA.id })
    expect(last.report).toEqual({ kind: 'shattered', solidId: solidA.id, by: 'barrage' })
    expect(last.world.solids[solidA.id].gone).toBe(true)
  })

  it('winds the turns into the punch and spends them', () => {
    let world = EMPTY_WORLD
    world = hit(world, 'windup', { solidId: null }).world
    world = hit(world, 'windup', { solidId: null }).world
    expect(world.windup).toBe(2)
    const punch = hit(world, 'windup', { solidId: solidA.id })
    if (punch.report.kind !== 'launched') throw new Error('unreachable')
    expect(punch.world.windup).toBe(0)
  })

  /**
   * Three techniques break a thing and report the same word, and the scene and
   * the speaker owe each of them a different blow: ten barrels, a fist with
   * fifteen rotations behind it, and paper finishing a cut. Without `by` they
   * all got the same answer, which in practice meant none of them got one.
   */
  it('says which blow broke the thing, not only that it broke', () => {
    let world = EMPTY_WORLD
    for (let turn = 0; turn < RIPPER_ANT_TURNS; turn++) {
      world = hit(world, 'windup', { solidId: null }).world
    }
    expect(world.windup).toBe(RIPPER_ANT_TURNS)
    const blow = hit(world, 'windup', { solidId: solidA.id })
    expect(blow.report).toEqual({ kind: 'shattered', solidId: solidA.id, by: 'windup' })
    // And the arm is empty either way: the charge does not divide.
    expect(blow.world.windup).toBe(0)
  })

  it('copies a solid only within touching distance and places the copy to the visitor’s right', () => {
    // A small table has room beside it. The full-width stage cannot move along x.
    const original = busiest.solids.find((solid) => solid.kind === 'table')!
    const far = hit(EMPTY_WORLD, 'clone', {
      solidId: original.id,
      extra: {
        at: [original.at[0], original.at[1] + 8],
      },
    })
    expect(far.report.kind).toBe('copy-out-of-reach')
    expect(far.world.copies).toHaveLength(0)
    const result = hit(EMPTY_WORLD, 'clone', { solidId: original.id, extra: { at: original.at } })
    expect(result.world.copies).toHaveLength(1)
    const copy = result.world.copies[0]
    expect(solidNow(copy, result.world.solids[copy.id]).provenance).toBe('inferred')
    expect(copy.at).not.toEqual(original.at)
    expect(copy.at[0]).toBeGreaterThan(original.at[0])
    expect(
      structureFootprint(copy).every((at) => pointInPolygon(at, busiest.space.footprint)),
    ).toBe(true)
  })

  it('asks Skill Hunter to put the bookmark on Gallery Fake before closing the book', () => {
    const world: TourWorld = {
      ...EMPTY_WORLD,
      holding: 'bookmark',
      book: { ...EMPTY_WORLD.book, open: 'clone', bookmark: 'puppet' },
    }
    const result = hit(world, 'clone', { solidId: solidA.id, extra: { at: solidA.at } })
    expect(result.report.kind).toBe('copy-needs-bookmark')
    expect(result.world.copies).toHaveLength(0)
  })
})
