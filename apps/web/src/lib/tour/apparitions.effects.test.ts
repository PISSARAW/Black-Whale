import { describe, expect, it } from 'vitest'
import { ceilingOf, floorOf } from './blueprint'
import { pointInPolygon } from './geometry'
import {
  CYCLOTRON,
  LEFT_PALM,
  VOLLEY,
  apparitionsOn,
  coinSpot,
  flashFor,
  leftPalmOf,
} from './apparitions'
import { EMPTY_WORLD, castInTour, centroid, type TourReport } from './hatsu'
import { ship, furnished, elsewhere, of, cast } from './apparitions.fixtures'

describe('the two that happen rather than stand', () => {
  it('blows the gust from the visitor to the room the blast was aimed at', () => {
    const from: [number, number] = [12, 34]
    const seen = flashFor(
      { report: { kind: 'stripped', spaceId: elsewhere.id, count: 0 }, from },
      ship,
      EMPTY_WORLD,
    )!
    expect(seen.kind).toBe('gust')
    // With no heading to place a hand by, the gust leaves the visitor whole.
    expect(seen.from).toEqual(from)
    expect(seen.at).toEqual(centroid(elsewhere))
    expect(seen.tierId).toBe(elsewhere.tierId)
  })

  /**
   * Air Blow's entry in the catalogue is four sentences and concedes one fact:
   * the emission comes out of the **left palm**. A gust drawn out of the middle
   * of the visitor would be dropping the only thing the archive gives.
   */
  it('emits from the left palm rather than from the middle of the visitor', () => {
    const from: [number, number] = [12, 34]
    const gust = (heading: number) =>
      flashFor(
        { report: { kind: 'stripped', spaceId: elsewhere.id, count: 0 }, from, heading },
        ship,
        EMPTY_WORLD,
      )!
    const facingNorth = gust(0)
    expect(facingNorth.from).not.toEqual(from)
    expect(facingNorth.from).toEqual(leftPalmOf(from, 0))
    // Half a metre out, and always on the same side: it is a hand, not a halo.
    expect(Math.hypot(facingNorth.from![0] - from[0], facingNorth.from![1] - from[1])).toBeCloseTo(
      LEFT_PALM,
      6,
    )
    // Turn the visitor and the palm goes round with them.
    expect(gust(Math.PI / 2).from).not.toEqual(facingNorth.from)
  })

  it('rises as a sun on the visitor rather than on a room', () => {
    const seen = flashFor(
      { report: { kind: 'sun-risen', metres: 12, solids: 3 }, from: [4, 5] },
      ship,
      EMPTY_WORLD,
    )!
    expect(seen.kind).toBe('sun')
    expect(seen.at).toEqual([4, 5])
    expect(seen.metres).toBe(12)
  })

  it('brings the fist up out of the floor under the solid that was struck', () => {
    const struck = ship.structures.find((structure) => structure.spaceId === furnished.id)!
    const tier = ship.tiers.find((candidate) => candidate.id === furnished.tierId)!
    const seen = flashFor(
      {
        report: {
          kind: 'came-up-under',
          solidId: 'whoever',
          otherId: struck.id,
          through: [[0, 0], struck.at],
          throughDoor: false,
        },
        from: [0, 0],
      },
      ship,
      EMPTY_WORLD,
    )!
    expect(seen.kind).toBe('punch')
    expect(seen.at).toEqual(struck.at)
    expect(seen.y).toBe(floorOf(furnished, tier))
  })

  /**
   * The three reports that are Ripper Cyclotron's alone, which the walk drew
   * nothing at all for: the thing was moved or gone and no fist was ever seen
   * to do it. A blow with no picture is a key that appears not to work.
   */
  it('throws the fist from the visitor at the thing Ripper Cyclotron hit', () => {
    const struck = ship.structures.find((structure) => structure.spaceId === furnished.id)!
    const from: [number, number] = [1, 2]
    const swing = (report: TourReport) => flashFor({ report, from }, ship, EMPTY_WORLD)!
    for (const report of [
      { kind: 'launched', solidId: struck.id, metres: 7 },
      { kind: 'not-wound', solidId: struck.id },
      { kind: 'shattered', solidId: struck.id, by: 'windup' },
    ] as const) {
      const seen = swing(report)
      expect(seen.kind).toBe('swing')
      // Thrown, not raised: it comes from where the visitor is standing, and it
      // arrives on the body of the thing rather than at its feet.
      expect(seen.from).toEqual(from)
      expect(seen.at).toEqual(struck.at)
      expect(seen.colour).toBe(CYCLOTRON)
    }
  })

  // The same word from three techniques, and only one of them is a fist.
  /**
   * Both halves of ch. 353, which the walk had rules for and no picture: the
   * struck thing was shoved back on its own and the swept ones stopped being
   * there, so the only evidence of a shot was furniture moving by itself.
   */
  it('fires the tracers from the visitor at what Double Machine Gun was aimed at', () => {
    const struck = ship.structures.find((structure) => structure.spaceId === furnished.id)!
    const from: [number, number] = [3, 4]
    for (const report of [
      { kind: 'volley', solidId: struck.id, hits: 1 },
      { kind: 'shattered', solidId: struck.id, by: 'barrage' },
    ] as const) {
      const seen = flashFor({ report, from }, ship, EMPTY_WORLD)!
      expect(seen.kind).toBe('volley')
      expect(seen.from).toEqual(from)
      expect(seen.at).toEqual(struck.at)
      expect(seen.colour).toBe(VOLLEY)
    }
  })

  // The sweep is the same burst aimed at a compartment, so it goes to the room
  // rather than to any one thing — and the empty one is drawn too: the barrels
  // fired, and finding nothing standing there is an answer, not an absence.
  it('sweeps the room rather than a thing, and draws the empty sweep as well', () => {
    for (const report of [
      { kind: 'swept', spaceId: elsewhere.id, solids: 2, broken: 1 },
      { kind: 'nothing-there', spaceId: elsewhere.id },
    ] as const) {
      const seen = flashFor({ report, from: [3, 4] }, ship, EMPTY_WORLD)!
      expect(seen.kind).toBe('volley')
      expect(seen.tierId).toBe(elsewhere.tierId)
      expect(seen.at).toEqual(centroid(elsewhere))
    }
  })

  // The same word from three techniques, each now with its own picture — and
  // the confetti with none, because paper finishing a cut is neither a shot
  // nor a blow, and the walk has nothing true to draw for it.
  it('leaves the paper finishing its cut to no picture at all', () => {
    const struck = ship.structures.find((structure) => structure.spaceId === furnished.id)!
    expect(
      flashFor(
        { report: { kind: 'shattered', solidId: struck.id, by: 'shred' }, from: [0, 0] },
        ship,
        EMPTY_WORLD,
      ),
    ).toBeNull()
  })

  it('says nothing for a report that is neither', () => {
    expect(flashFor({ report: { kind: 'no-target' }, from: [0, 0] }, ship, EMPTY_WORLD)).toBeNull()
    expect(flashFor({ report: null, from: [0, 0] }, ship, EMPTY_WORLD)).toBeNull()
  })
})

describe('Air Blow', () => {
  it('leaves all three existing manifestations intact', () => {
    let world = cast(EMPTY_WORLD, 'surveillance', elsewhere.id).world
    world = cast(world, 'guardian', elsewhere.id).world
    world = cast(world, 'tribunal', elsewhere.id).world
    const blown = cast(world, 'blast', elsewhere.id)
    expect(blown.report).toMatchObject({ kind: 'stripped', count: 0 })
    expect(apparitionsOn(ship, blown.world)).toEqual(apparitionsOn(ship, world))
  })
})

describe('Enchanting Music', () => {
  const walking = { at: [0, 0] as [number, number], tierId: furnished.tierId }
  const played = (tune: 'bloom' | 'scatter' | 'dance') =>
    castInTour(EMPTY_WORLD, 'melody', {
      ship,
      targetId: null,
      standingIn: furnished.id,
      at: centroid(furnished),
      tune,
    }).world

  it('puts the flute in the visitor’s hands for as long as the aura is up', () => {
    const [flute] = apparitionsOn(
      ship,
      { ...EMPTY_WORLD, holding: 'melody' },
      { visitor: walking },
    ).filter((seen) => seen.kind === 'flute')
    // Carried, like the book and the chain: the room and the height say only
    // which deck, and the scene puts it at the hands every frame.
    expect(flute.at).toEqual(walking.at)
    expect(flute.tierId).toBe(furnished.tierId)
    // Down until something is being played, and up while it is.
    expect(flute.stage).toBe(0)

    const playing = { ...played('bloom'), holding: 'melody' as const }
    const [raised] = apparitionsOn(ship, playing, { visitor: walking }).filter(
      (seen) => seen.kind === 'flute',
    )
    expect(raised.stage).toBeGreaterThan(0)

    // And no aura, no flute.
    expect(of(EMPTY_WORLD, 'flute')).toEqual([])
  })

  it('plants the soft air’s flowers across the whole room, on its floor', () => {
    const tier = ship.tiers.find((candidate) => candidate.id === furnished.tierId)!
    const flowers = of(played('bloom'), 'bloom')
    expect(flowers.length).toBeGreaterThan(1)
    for (const flower of flowers) {
      expect(flower.spaceId).toBe(furnished.id)
      // Rooted rather than hung: everything else in the walk floats.
      expect(flower.y).toBe(floorOf(furnished, tier))
    }
    // Spread rather than stacked on the one spot the room averages out to.
    expect(new Set(flowers.map((flower) => flower.at.join(','))).size).toBe(flowers.length)
  })

  it('hangs the sharp air’s notes in the air, one of each kind', () => {
    const tier = ship.tiers.find((candidate) => candidate.id === furnished.tierId)!
    const notes = of(played('scatter'), 'note')
    expect(notes.length).toBeGreaterThan(2)
    // A crotchet, a quaver and a semiquaver: the scene reads `stage` round
    // three, so all three are written into any scatter worth the name.
    expect(new Set(notes.map((note) => note.stage % 3))).toEqual(new Set([0, 1, 2]))
    for (const note of notes) {
      expect(note.y).toBeGreaterThan(floorOf(furnished, tier))
      expect(note.y).toBeLessThan(floorOf(furnished, tier) + ceilingOf(furnished, tier))
    }
  })

  it('shows nothing at all for the lively air: what it moves is already there', () => {
    const dancing = played('dance')
    expect(apparitionsOn(ship, dancing)).toEqual([])
  })
})

describe('what is called up beside the visitor', () => {
  // A room with three metres of clear deck each way around its middle, so a
  // body put two metres off in any direction is still in it: what is under
  // test is the direction, not the fit.
  const roomy = [...ship.spaces.values()].find((space) => {
    const middle = centroid(space)
    return [
      [3, 0],
      [-3, 0],
      [0, 3],
      [0, -3],
    ].every((step) => pointInPolygon([middle[0] + step[0], middle[1] + step[1]], space.footprint))
  })!

  const standing = centroid(roomy)

  const calling = (kind: Parameters<typeof castInTour>[1], heading: number) =>
    castInTour(EMPTY_WORLD, kind, {
      ship,
      targetId: roomy.id,
      standingIn: roomy.id,
      at: standing,
      heading,
    }).world

  /** How far up the visitor's own line of sight the thing came up. */
  const ahead = (spot: readonly [number, number], heading: number) =>
    (spot[0] - standing[0]) * -Math.sin(heading) + (spot[1] - standing[1]) * -Math.cos(heading)

  it('puts Zhang Lei’s coin where the visitor is looking, whichever way that is', () => {
    for (const heading of [0, Math.PI / 2, Math.PI, -Math.PI / 2, 2.3]) {
      const spot = coinSpot(ship, calling('coin-growth', heading))!
      expect(spot.spaceId).toBe(roomy.id)
      // In front, and far enough off to be seen rather than stood inside — but
      // near enough that walking on to it takes the coin.
      expect(ahead(spot.at, heading)).toBeCloseTo(2)
    }
  })

  it('brings the Guardian Spirit Beasts up in front of whoever called them', () => {
    // The ones that come up with the visitor rather than down the reticle.
    // Camilla's cat is not among them: it is put over whatever it is about to
    // break, and only stands where it was called when the room is bare.
    const beasts = [
      ['coercive-beast', 'medusa'],
      ['diffusive-smoke', 'mouths'],
      ['desire-trap', 'centipede'],
    ] as const
    for (const [kind, seen] of beasts) {
      for (const heading of [0, Math.PI]) {
        const [body] = of(calling(kind, heading), seen)
        expect(body, `${kind} at ${heading}`).toBeDefined()
        expect(ahead(body.at, heading), `${kind} at ${heading}`).toBeGreaterThan(1)
      }
    }
  })
})
