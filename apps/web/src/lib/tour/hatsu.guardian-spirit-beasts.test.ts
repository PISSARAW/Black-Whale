import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  RESTING_BODY,
  castInTour,
  adriftSolidIds,
  driftOffset,
  gasStep,
  reelStep,
  smokeStep,
  takeTheCoin,
  standingIn,
  MELT_STAGES,
  SMOKE_FULL,
  FLOCK_ROOMS,
  solidNow,
  solidWalls,
  worldIsQuiet,
  type TourWorld,
} from './hatsu'
import { apparitionsOn } from './apparitions'
import { pointInPolygon } from './geometry'
import { ship, furnished, elsewhere, cast, busiest } from './hatsu.fixtures'

// ── The Guardian Spirit Beasts ───────────────────────────────────────────────
//
// Ten abilities that were a sentence in the read-out and nothing in the walk:
// the beast itself was never there, so what a Guardian Spirit Beast *is* — a
// body that turns up in a room and then does something — had no expression
// aboard at all. These are the ten, and what each of them is tested for is the
// thing you can see it do, because that is the whole of what was added.

describe('the Guardian Spirit Beasts', () => {
  /** A room with several things standing in it, so a whole-room beast has work. */
  const busy = [...ship.spaces.values()]
    .map((space) => ({
      space,
      solids: ship.structures.filter((solid) => solid.spaceId === space.id),
    }))
    .sort((a, b) => b.solids.length - a.solids.length)[0]

  describe("Camilla's guardian, whose trigger is unrevealed", () => {
    it('appears without lifting scenery, clearing collisions or manipulating occupants', () => {
      const solid = busy.solids[0]
      const before = { ...EMPTY_WORLD, solids: { [solid.id]: { squash: 0.3 } } }
      const up = cast(before, 'coercive-beast', busy.space.id)
      expect(up.world.medusa).toBe(busy.space.id)
      expect(up.report).toMatchObject({ kind: 'beast-raised', solids: 0 })
      expect(adriftSolidIds(up.world)).toEqual([])
      expect(up.world.solids).toEqual(before.solids)
      const tier = { tierId: busy.space.tierId }
      expect(solidWalls(ship, up.world, tier)).toEqual(solidWalls(ship, before, tier))
      const moved = cast(up.world, 'coercive-beast', elsewhere.id)
      expect(moved.world.medusa).toBe(elsewhere.id)
      const down = cast(moved.world, 'coercive-beast', elsewhere.id)
      expect(down.world.medusa).toBeNull()
      expect(down.world.solids).toEqual(before.solids)
    })

    it('climbs, drifts and turns, and the same thing does it the same way twice', () => {
      const [a, b] = ['solid:one', 'solid:two'].map((id) => driftOffset(id, 2.4))
      expect(a).not.toEqual(b)
      expect(driftOffset('solid:one', 2.4)).toEqual(a)
      // Never back on the deck: a thing that touched down every few seconds is
      // being bounced rather than held up.
      for (const seconds of [0, 1, 3.7, 9.2])
        expect(driftOffset('x', seconds)[1]).toBeGreaterThan(0.5)
    })
  })

  describe("Zhang Lei's, which mints a coin and waits", () => {
    it('issues a single coin during the visit', () => {
      const up = cast(EMPTY_WORLD, 'coin-growth', furnished.id)
      expect(up.world.wheel).toEqual({ spaceId: furnished.id, coin: 1 })
      // Standing next to it is not taking it: nothing is on the visitor yet.
      expect(up.world.body.gilded).toBe(0)

      const first = takeTheCoin(up.world)!
      expect(first.report).toMatchObject({ kind: 'coin-taken', value: 1, gilded: 1 })
      expect(first.world.wheel).toBeNull()
      expect(takeTheCoin(first.world)).toBeNull()
      expect(cast(first.world, 'coin-growth', elsewhere.id).world.wheel).toBeNull()
    })

    it('moves an unclaimed coin without increasing its value', () => {
      const up = cast(EMPTY_WORLD, 'coin-growth', furnished.id)
      expect(cast(up.world, 'coin-growth', elsewhere.id).world.wheel).toEqual({
        spaceId: elsewhere.id,
        coin: 1,
      })
    })

    it('has nothing to take once the wheel is put down', () => {
      const down = cast(
        cast(EMPTY_WORLD, 'coin-growth', furnished.id).world,
        'coin-growth',
        furnished.id,
      )
      expect(down.world.wheel).toBeNull()
      expect(takeTheCoin(down.world)).toBeNull()
    })
  })

  describe("Tserriednich's, which escalates on one thing", () => {
    const solid = busy.solids[0]
    const at = (world: TourWorld) =>
      castInTour(world, 'lie-marks', {
        ship,
        targetId: busy.space.id,
        targetSolidId: solid.id,
        standingIn: null,
        at: [0, 0],
      })

    it('shoves, then greens, then transforms, and there is no fourth', () => {
      const first = at(EMPTY_WORLD)
      expect(first.report.kind).toBe('lie-pushed')
      expect(first.world.solids[solid.id]?.lies).toBe(1)
      expect(first.world.chimera).toBe(busy.space.id)

      const second = at(first.world)
      expect(second.report.kind).toBe('lie-greened')
      expect(second.world.solids[solid.id]).toMatchObject({ lies: 2, aura: 'green' })

      const third = at(second.world)
      expect(third.report.kind).toBe('lie-transformed')
      expect(third.world.solids[solid.id]).toMatchObject({ lies: 3, monster: true, gone: true })

      // And there is no fourth: the fitting is gone, so the walk has nothing
      // left to aim the beast at.
      expect(at(third.world).report).toEqual({ kind: 'no-solid' })
    })

    it('counts each thing separately, because each is marked separately', () => {
      const other = busy.solids[1]
      const once = at(EMPTY_WORLD).world
      const elsewhereOnce = castInTour(once, 'lie-marks', {
        ship,
        targetId: busy.space.id,
        targetSolidId: other.id,
        standingIn: null,
        at: [0, 0],
      })
      expect(elsewhereOnce.report.kind).toBe('lie-pushed')
      expect(elsewhereOnce.world.solids[other.id]?.lies).toBe(1)
      expect(elsewhereOnce.world.solids[solid.id]?.lies).toBe(1)
    })
  })

  describe("Tubeppa's, which fills a room and melts what is in it", () => {
    it('melts nothing on the cast and everything a stage at a time afterwards', () => {
      const loosed = cast(EMPTY_WORLD, 'drug-synthesis', busy.space.id)
      expect(loosed.world.toad).toBe(busy.space.id)
      // Nothing has gone down yet: the cast opens the tap.
      for (const solid of busy.solids) {
        expect(loosed.world.solids[solid.id]).toEqual({ melting: 0 })
      }

      let world = loosed.world
      for (let stage = 1; stage < MELT_STAGES.length; stage++) {
        const step = gasStep(world, ship)!
        world = step.world
        expect(world.solids[busy.solids[0].id]).toMatchObject({
          melting: stage,
          squash: MELT_STAGES[stage],
        })
      }
      // And the last step takes them entirely.
      const last = gasStep(world, ship)!
      expect(last.report).toMatchObject({ kind: 'melted', gone: busy.solids.length })
      expect(last.world.solids[busy.solids[0].id]?.gone).toBe(true)
      expect(gasStep(last.world, ship)).toBeNull()
    })

    it('stops working on a room it has left, and keeps what it took', () => {
      const half = gasStep(cast(EMPTY_WORLD, 'drug-synthesis', busy.space.id).world, ship)!.world
      const gone = cast(half, 'drug-synthesis', busy.space.id)
      expect(gone.world.toad).toBeNull()
      expect(gasStep(gone.world, ship)).toBeNull()
      // What it had already taken it keeps: a melted thing is not mended by the
      // beast walking off.
      expect(gone.world.solids[busy.solids[0].id]?.melting).toBe(1)
    })
  })

  describe("Tyson's, which levies the reader and gives it back as light", () => {
    const levy = (world: TourWorld, spaceId: string) =>
      castInTour(world, 'aura-levy', { ship, targetId: null, standingIn: spaceId, at: [0, 0] })

    /** A room the ship put no window in, which is what "dark" means aboard. */
    const dark = [...ship.spaces.values()].find(
      (space) => !ship.structures.some((s) => s.spaceId === space.id && s.kind === 'window'),
    )!

    it('takes what is committed and lights the room with it', () => {
      const committed = { ...EMPTY_WORLD, body: { ...RESTING_BODY, enhance: 3 } }
      const lit = levy(committed, dark.id)
      expect(lit.report).toMatchObject({ kind: 'room-brightened', levied: 3 })
      expect(lit.world.lit).toEqual([dark.id])
      expect(lit.world.body.enhance).toBe(0)
    })

    it('puts it on the reader once the room has nowhere left to take it', () => {
      const once = levy(EMPTY_WORLD, dark.id).world
      const twice = levy({ ...once, body: { ...once.body, enhance: 2 } }, dark.id)
      expect(twice.report).toMatchObject({ kind: 'halo-raised', levied: 2, halo: 3 })
      expect(twice.world.body.halo).toBe(3)
      // The room is not lit twice: it was already lit.
      expect(twice.world.lit).toEqual([dark.id])
    })

    it('has nowhere to spend the levy when the visitor is in no room at all', () => {
      expect(levy(EMPTY_WORLD, '').report).toEqual({ kind: 'no-target' })
    })
  })

  describe("Luzurus's, which reels in what its secretion caught", () => {
    it('glues everything in the baited room, the bait included', () => {
      const set = castInTour(EMPTY_WORLD, 'desire-trap', {
        ship,
        targetId: busy.space.id,
        standingIn: furnished.id,
        at: [0, 0],
      })
      expect(set.world.centipede).toBe(busy.space.id)
      for (const solid of standingIn(ship, set.world, busy.space.id)) {
        expect(set.world.solids[solid.id]?.glued).toBe(0)
      }
    })

    it('drags what it caught towards the visitor and eats what arrives', () => {
      const set = castInTour(EMPTY_WORLD, 'desire-trap', {
        ship,
        targetId: busy.space.id,
        standingIn: furnished.id,
        at: [0, 0],
      }).world
      const solid = standingIn(ship, set, busy.space.id)[0]
      const here = solidNow(solid, set.solids[solid.id]).at

      // Standing on top of it: one step and it is inside the reach, so it is
      // taken rather than moved.
      const eaten = reelStep(set, ship, here)!
      expect(eaten.report).toMatchObject({ kind: 'reeled' })
      expect(eaten.world.solids[solid.id]?.gone).toBe(true)

      // And from far off it comes a step at a time instead.
      const far: [number, number] = [here[0] + 40, here[1]]
      const pulled = reelStep(set, ship, far)!
      expect(pulled.report).toMatchObject({ kind: 'reeled', eaten: 0 })
      const moved = solidNow(solid, pulled.world.solids[solid.id]).at
      expect(moved[0]).toBeGreaterThan(here[0])
    })
  })

  describe("Salé-salé's, which fills a room and then shuts its mouths", () => {
    it('fills a part at a time, and says so on the part that finishes it', () => {
      let world = cast(EMPTY_WORLD, 'diffusive-smoke', furnished.id).world
      expect(world.smoke).toEqual({ spaceId: furnished.id, filled: 0 })
      for (let part = 1; part <= SMOKE_FULL; part++) {
        const step = smokeStep(world)!
        world = step.world
        expect(step.report).toMatchObject({
          kind: 'smoke-spread',
          filled: part,
          full: part === SMOKE_FULL,
        })
      }
      // Full is where it stops: the mouths have closed.
      expect(smokeStep(world)).toBeNull()
    })

    it('starts the next room empty, because the mouths went with it', () => {
      const part = smokeStep(cast(EMPTY_WORLD, 'diffusive-smoke', furnished.id).world)!.world
      const moved = cast(part, 'diffusive-smoke', elsewhere.id)
      expect(moved.world.smoke).toEqual({ spaceId: elsewhere.id, filled: 0 })
    })
  })

  describe("Momoze's, which is a crowd rather than an animal", () => {
    it('looses a flock over the rooms nearest the cast, and calls it back in', () => {
      const origin = busiest.space
      const loosed = castInTour(EMPTY_WORLD, 'solicitation', {
        ship,
        targetId: origin.id,
        standingIn: origin.id,
        at: [0, 0],
      })
      expect(loosed.world.menagerie.length).toBe(FLOCK_ROOMS)
      // All of them on the deck the visitor is standing on: the flock goes
      // through bulkheads, not through decks.
      for (const id of loosed.world.menagerie) {
        expect(ship.spaces.get(id)!.tierId).toBe(origin.tierId)
      }

      const back = castInTour(loosed.world, 'solicitation', {
        ship,
        targetId: origin.id,
        standingIn: origin.id,
        at: [0, 0],
      })
      expect(back.world.menagerie).toEqual([])
      expect(worldIsQuiet(back.world)).toBe(true)
    })

    it('keeps one palette for the guardian and its smaller replicas', () => {
      const loosed = castInTour(EMPTY_WORLD, 'solicitation', {
        ship,
        targetId: furnished.id,
        standingIn: furnished.id,
        at: [0, 0],
      }).world
      const flock = apparitionsOn(ship, loosed).filter((seen) => seen.kind === 'sprite')
      expect(flock.length).toBeGreaterThan(FLOCK_ROOMS)
      expect(new Set(flock.map((one) => one.colour)).size).toBe(1)
      const guardians = flock.filter((one) => one.stage === 0)
      const replicas = flock.filter((one) => one.stage === 1)
      expect(guardians).toHaveLength(1)
      expect(replicas).toHaveLength(flock.length - 1)
      for (const replica of replicas) expect(replica.size).toBeLessThan(guardians[0].size)
      for (const one of flock) {
        expect(one.spread ?? 0).toBe(0)
        expect(pointInPolygon(one.at, ship.spaces.get(one.spaceId)!.footprint)).toBe(true)
      }
    })
  })
})
