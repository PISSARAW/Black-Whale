import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  castInTour,
  centroid,
  catStep,
  standingIn,
  SMOKE_FULL,
  FLOCK_BIRDS,
  solidNow,
  worldIsQuiet,
  holdsInWorld,
  type TourWorld,
} from './hatsu'
import { apparitionsOn } from './apparitions'
import { pointInPolygon } from './geometry'
import { ship, furnished, elsewhere, cast, busiest, solidA } from './hatsu.fixtures'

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

  describe("Cluck's, which is the other crowd and does not behave like the first", () => {
    const call = (from: TourWorld, targetId: string, standingIn: string) =>
      castInTour(from, 'flock', { ship, targetId, standingIn, at: [0, 0] })

    // Ch. 320's own picture: the birds converge on the woman who called them.
    // Anywhere else and the ability is what the walk already did — an errand.
    it('gathers the birds where the visitor stands, and runs errands elsewhere', () => {
      const gathered = call(EMPTY_WORLD, furnished.id, furnished.id)
      expect(gathered.report).toMatchObject({ kind: 'flock-gathered', spaceId: furnished.id })
      expect(gathered.world.flock).toEqual({ spaceId: furnished.id, birds: FLOCK_BIRDS })

      const elsewhere = [...ship.spaces.values()].find((space) => space.id !== furnished.id)!
      const errand = call(EMPTY_WORLD, furnished.id, elsewhere.id)
      expect(errand.report).toMatchObject({ kind: 'dispatched', spaceId: furnished.id })
      expect(errand.world.flock).toBeNull()
    })

    // A count that climbed on every press would be the walk saying how many
    // birds Cluck has, and the archive never says.
    it('sends them off again rather than doubling them', () => {
      const gathered = call(EMPTY_WORLD, furnished.id, furnished.id).world
      const again = call(gathered, furnished.id, furnished.id)
      expect(again.report).toMatchObject({ kind: 'flock-dispersed' })
      expect(again.world.flock).toBeNull()
      expect(worldIsQuiet(again.world)).toBe(true)
    })

    // A flock is aura still being spent, so the panel and Predator count it.
    it('counts a gathered flock among what the aura is holding', () => {
      const gathered = call(EMPTY_WORLD, furnished.id, furnished.id).world
      expect(worldIsQuiet(gathered)).toBe(false)
      expect(holdsInWorld(gathered)).toContain(`birds:${furnished.id}`)
    })

    // One bird is one thread, and the ring has to be drawable: twelve of them,
    // each with its own place in it.
    it('draws one bird per thread, each on its own place in the ring', () => {
      const gathered = call(EMPTY_WORLD, furnished.id, furnished.id).world
      const birds = apparitionsOn(ship, gathered).filter((seen) => seen.kind === 'bird')
      expect(birds.length).toBe(FLOCK_BIRDS)
      expect(new Set(birds.map((one) => one.stage)).size).toBe(FLOCK_BIRDS)
      // Nothing hides them: the birds are ordinary and only the threads are In.
      for (const one of birds) expect(one.hidden).toBe(false)
    })

    // The refusal the walk shows itself making. Ch. 320 draws birds carrying;
    // it never draws one reporting, and a room sourced off a survey nobody
    // drew would be evidence invented under a real person's name.
    it('refuses to file what the flock sees', () => {
      const survey = castInTour(EMPTY_WORLD, 'flock', {
        ship,
        targetId: null,
        targetSolidId: null,
        standingIn: furnished.id,
        at: [0, 0],
      })
      expect(survey.report).toEqual({ kind: 'flock-survey-refused' })
      expect(worldIsQuiet(survey.world)).toBe(true)
    })
  })

  describe("Camilla's other one, which takes a room apart while it waits", () => {
    it('comes with the name and breaks one thing per step', () => {
      const named = cast(EMPTY_WORLD, 'resurrection', busy.space.id)
      expect(named.world.cat).toBe(busy.space.id)
      expect(named.world.ninelives).toContain(busy.space.id)

      let world = named.world
      for (let left = busy.solids.length - 1; left >= 0; left--) {
        const step = catStep(world, ship)!
        expect(step.report).toMatchObject({ kind: 'crushed-one', left })
        world = step.world
      }
      // A cat with an empty room sits in it.
      expect(catStep(world, ship)).toBeNull()
      expect(standingIn(ship, world, busy.space.id)).toEqual([])
    })
  })

  describe('what the walk draws for each of them', () => {
    it('puts a body in the room for every beast that is up', () => {
      const all: TourWorld = {
        ...EMPTY_WORLD,
        medusa: furnished.id,
        chimera: furnished.id,
        toad: furnished.id,
        centipede: furnished.id,
        cat: furnished.id,
        dragon: furnished.id,
        wheel: { spaceId: furnished.id, coin: 10 },
        smoke: { spaceId: furnished.id, filled: 2 },
      }
      const kinds = new Set(apparitionsOn(ship, all).map((seen) => seen.kind))
      for (const kind of [
        'medusa',
        'chimera',
        'toad',
        'cat',
        'dragon',
        'wheel',
        'coin',
        'mouths',
      ]) {
        expect(kinds).toContain(kind)
      }
      // And what the two room-filling ones put in the air with them.
      expect(kinds).toContain('gas')
      expect(kinds).toContain('fume')
    })

    it('shows only as much of the smoke as has actually been breathed out', () => {
      const parts = (filled: number) =>
        new Set(
          apparitionsOn(ship, { ...EMPTY_WORLD, smoke: { spaceId: furnished.id, filled } })
            .filter((seen) => seen.kind === 'fume')
            .map((seen) => seen.colour),
        ).size
      expect(parts(0)).toBe(0)
      expect(parts(2)).toBe(2)
      expect(parts(SMOKE_FULL)).toBe(SMOKE_FULL)
    })

    it('stands the dragon inside the room rather than in its wall', () => {
      const barred = apparitionsOn(ship, { ...EMPTY_WORLD, dragon: furnished.id }).find(
        (seen) => seen.kind === 'dragon',
      )!
      expect(pointInPolygon(barred.at, furnished.footprint)).toBe(true)
    })

    it('keeps the third-contact state without inventing the resulting anatomy', () => {
      const solid = busy.solids[0]
      let cursed = EMPTY_WORLD
      for (let contact = 0; contact < 3; contact++) {
        cursed = castInTour(cursed, 'lie-marks', {
          ship,
          targetId: solid.spaceId,
          targetSolidId: solid.id,
          standingIn: null,
          at: [0, 0],
        }).world
      }
      const before = structuredClone(cursed)
      const shown = apparitionsOn(ship, cursed)
      expect(shown.filter((seen) => seen.kind === 'monster')).toEqual([])
      expect(shown).toContainEqual(
        expect.objectContaining({ kind: 'chimera', spaceId: solid.spaceId }),
      )
      expect(cursed.solids[solid.id]).toMatchObject({ lies: 3, monster: true, gone: true })
      expect(standingIn(ship, cursed, solid.spaceId).map((one) => one.id)).not.toContain(solid.id)
      expect(cursed).toEqual(before)
    })
  })
})

describe('Remote Punch, which travels in a surface and not through air', () => {
  const standing = centroid(busiest.space)
  const strike = (
    targetSolidId: string | null,
    over: Partial<Parameters<typeof castInTour>[2]> = {},
  ) =>
    castInTour(EMPTY_WORLD, 'remote-strike', {
      ship,
      targetId: busiest.space.id,
      targetSolidId,
      standingIn: busiest.space.id,
      at: standing,
      heading: 0,
      ...over,
    })

  // The whole substance of ch. 385: aura running *in* the surface from the
  // impact to the exit. A report that only said where the fist arrived would
  // be reporting a projectile.
  it('hands back the line the aura took, not just where the fist arrived', () => {
    const struck = strike(solidA.id)
    expect(struck.report).toMatchObject({ kind: 'came-up-under', otherId: solidA.id })
    const through = struck.report.kind === 'came-up-under' ? struck.report.through : []
    expect(through.length).toBeGreaterThan(1)
    expect(through[0]).toEqual(standing)
    expect(through[through.length - 1]).toEqual(solidNow(solidA, undefined).at)
  })

  // The refusal the ability makes by construction. A visitor standing on
  // nothing has nothing to strike, which is the same rule from the other end.
  it('refuses when nothing joins the visitor to the exit', () => {
    const overTheSide = strike(solidA.id, { at: [-10_000, -10_000] })
    expect(overTheSide.report).toEqual({ kind: 'punch-refused', spaceId: busiest.space.id })
    expect(overTheSide.world).toBe(EMPTY_WORLD)
  })

  // Aimed at bare deck the exit is where the aura came down, and it is held to
  // exactly the same rule.
  it('runs the line for a strike into open deck too', () => {
    const bare = strike(null)
    expect(bare.report).toMatchObject({ kind: 'came-up-empty', spaceId: busiest.space.id })
    const through = bare.report.kind === 'came-up-empty' ? bare.report.through : []
    expect(through.length).toBeGreaterThan(0)
    expect(strike(null, { at: [-10_000, -10_000] }).report).toMatchObject({
      kind: 'punch-refused',
    })
  })

  // A bulkhead conducts, and a shut leaf is a bulkhead: the panel the ability
  // is drawn in is a fist coming out of a closed door, so the walk names that
  // exit rather than refusing it.
  it('names the exit when it was chosen on a door the chain had shut', () => {
    const shut = { ...EMPTY_WORLD, shut: [busiest.space.id] }
    const struck = castInTour(shut, 'remote-strike', {
      ship,
      targetId: busiest.space.id,
      targetSolidId: solidA.id,
      standingIn: busiest.space.id,
      at: standing,
      heading: 0,
    })
    expect(struck.report).toMatchObject({ kind: 'came-up-under', throughDoor: true })
  })
})

/**
 * Air Blow, whose fiche is mostly made of what the archive declines to say.
 *
 * Its catalogue entry runs four sentences and three of them say the same thing:
 * the emission comes out of the left palm, contact does not appear to be
 * required, and the precise functioning remains unknown. So the walk performs
 * the one conceded fact and refuses the rest out loud — which is more honest
 * than inventing a cadence and quieter than hiding the key.
 */
describe('Air Blow, which the catalogue follows exactly one sentence', () => {
  const blow = (targetSolidId: string | null) =>
    castInTour(EMPTY_WORLD, 'blast', {
      ship,
      targetId: busiest.space.id,
      targetSolidId,
      standingIn: busiest.space.id,
      at: centroid(busiest.space),
      heading: 0,
    })

  it('aims at the room without determining the force of the gust', () => {
    expect(blow(null).report).toMatchObject({ kind: 'stripped', spaceId: busiest.space.id })
  })

  // Held on a thing to chain the gusts: refused, with its reason. A bar filling
  // under a held key would be inventing the one number the entry is explicit
  // about not having.
  it('refuses the sustained fire, because no rate and no reach are given', () => {
    const held = blow(solidA.id)
    expect(held.report).toEqual({ kind: 'blast-solid-refused', solidId: solidA.id })
    expect(held.world).toBe(EMPTY_WORLD)
  })
})

/**
 * Ch. 353 draws Double Machine Gun both ways in the same fight: ten barrels on
 * one thing, and ten barrels across a sector. The walk only had the first.
 */
describe('the barrage, aimed and swept', () => {
  const swept = (world: TourWorld) => cast(world, 'barrage', furnished.id)

  it('puts a burst into everything standing in the room', () => {
    const first = swept(EMPTY_WORLD)
    const standing = standingIn(ship, EMPTY_WORLD, furnished.id)
    expect(first.report).toMatchObject({ kind: 'swept', solids: standing.length, broken: 0 })
    for (const solid of standing) expect(first.world.solids[solid.id]?.hits).toBe(1)
  })

  // The same three bursts the aimed volley takes, because a barrage that were
  // gentler for being wider would be a falloff the page does not draw.
  it('takes the room apart on the third pass, not before', () => {
    let world = EMPTY_WORLD
    for (let pass = 0; pass < 2; pass += 1) world = swept(world).world
    const third = swept(world)
    const standing = standingIn(ship, EMPTY_WORLD, furnished.id)
    expect(third.report).toMatchObject({ kind: 'swept', broken: standing.length })
    expect(standingIn(ship, third.world, furnished.id)).toHaveLength(0)
  })

  // The restriction is not the price of the ability; it is the ability.
  it('refuses the shot aimed at neither a thing nor a room, with its reason', () => {
    expect(cast(EMPTY_WORLD, 'barrage', null).report).toEqual({
      kind: 'fingers-intact-refused',
    })
  })
})

/**
 * Ch. 372 draws furniture leaving the room in Chrollo's hand and coming out
 * again somewhere else, the size it was. The walk shrank things where they
 * stood, which is the one thing the chapter does not draw.
 */
describe('the cloth, which carries rather than shrinks', () => {
  const wrap = (world: TourWorld, extra = {}) =>
    castInTour(world, 'pocket', {
      ship,
      targetId: null,
      targetSolidId: solidA.id,
      standingIn: solidA.spaceId,
      at: solidA.at,
      ...extra,
    })

  it('takes the thing out of the room it was standing in', () => {
    const before = standingIn(ship, EMPTY_WORLD, solidA.spaceId).map((solid) => solid.id)
    expect(before).toContain(solidA.id)
    const packed = wrap(EMPTY_WORLD).world
    expect(packed.solids[solidA.id]?.pocketed).toBe(true)
    expect(standingIn(ship, packed, solidA.spaceId).map((s) => s.id)).not.toContain(solidA.id)
  })

  // Not destroyed and not damaged: it comes back whole, exactly where opened.
  it('puts it down where the visitor is, at the size it was', () => {
    const packed = wrap(EMPTY_WORLD).world
    const opened = wrap(packed, { standingIn: elsewhere.id, at: [3, 4] })
    expect(opened.report).toMatchObject({ kind: 'unwrapped', spaceId: elsewhere.id })
    expect(opened.world.solids[solidA.id]?.scale).toBe(1)
    expect(standingIn(ship, opened.world, elsewhere.id).map((s) => s.id)).toContain(solidA.id)
    expect(standingIn(ship, opened.world, solidA.spaceId).map((s) => s.id)).not.toContain(solidA.id)
  })

  it('refuses every blow aimed at a package, with the cloth’s own rule', () => {
    const packed = wrap(EMPTY_WORLD).world
    const struck = castInTour(packed, 'impact', {
      ship,
      targetId: null,
      targetSolidId: solidA.id,
      standingIn: solidA.spaceId,
      at: solidA.at,
    })
    expect(struck.report).toEqual({ kind: 'in-the-cloth', solidId: solidA.id })
    expect(struck.world.solids[solidA.id]?.squash).toBe(0.25)
  })
})
