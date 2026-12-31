import { describe, expect, it } from 'vitest'
import { buildShip, validateBlueprint } from './blueprint'
import { grilleBars, longestSharedWall, pointInPolygon, polygonArea, sealKey } from './geometry'

const ship = buildShip()

describe('the ship blueprint', () => {
  it('satisfies every reconstruction invariant', () => {
    // Reported in full: a hand edit to a footprint usually breaks several
    // things at once, and one failure at a time is a slow way to find out.
    expect(validateBlueprint()).toEqual([])
  })

  it('reconstructs all five tiers', () => {
    expect(ship.decks.filter((deck) => !deck.parentTierId).map((tier) => tier.id)).toEqual([
      'tier-1',
      'tier-2',
      'tier-3',
      'tier-4',
      'tier-5',
    ])
  })

  /**
   * A tier is a band of the ship, not a floor of it, and four of the five are
   * more than one floor.
   *
   * Tier 1 is a liner: one deck of it is drawn from above — the chain of the
   * King's quarters, the reception hall and the princes' block — and what the
   * cross-section merely lists under the tier stands on decks of its own over
   * that one. Tiers 3, 4 and 5 are split for the opposite reason: the
   * cross-section hangs their blocks at several heights inside one band, so the
   * ordinary cabins of tier 3 are not on the floor the courts are on. Only
   * tier 2 is a single deck. A child deck names its tier and stands over that
   * tier's own floor.
   */
  it('splits the tiers the cross-section stacks, and no others', () => {
    const children = ship.decks.filter((deck) => deck.parentTierId)
    expect(new Set(children.map((deck) => deck.parentTierId))).toEqual(
      new Set(['tier-1', 'tier-3', 'tier-4', 'tier-5']),
    )
    for (const deck of children) {
      // A child deck stands over its tier's floor, never under it.
      expect(deck.elevation, deck.id).toBeGreaterThan(
        ship.decks.find((candidate) => candidate.id === deck.parentTierId)!.elevation,
      )
    }
  })

  it('stacks the tiers in the order the cross-section gives them', () => {
    const elevations = ship.decks.filter((deck) => !deck.parentTierId).map((tier) => tier.elevation)
    expect([...elevations].sort((a, b) => b - a)).toEqual(elevations)
  })

  it('opens at least one doorway on every level that has two rooms to join', () => {
    for (const [tierId, plan] of ship.plans) {
      // A lifeboat is one room: nothing to open onto, and the link that puts
      // it on the ship is what the connectivity check tests instead.
      if (plan.spaces.length < 2) continue
      expect(plan.doorways.length, `${tierId} has no doorway`).toBeGreaterThan(0)
    }
  })

  it('walls in every space it draws', () => {
    for (const [tierId, plan] of ship.plans) {
      expect(plan.walls.length, `${tierId} has no walls`).toBeGreaterThan(plan.spaces.length)
    }
  })
})

describe('party walls and apartment envelopes', () => {
  const declared = new Set(ship.doors.map((door) => sealKey(door.a, door.b)))

  /** Doorways that leave the envelope they start in. */
  const boundaryDoors = (envelope: string) =>
    [...ship.plans.values()].flatMap((plan) =>
      plan.doorways.filter((door) => {
        const a = ship.spaces.get(door.a)!
        const b = ship.spaces.get(door.b)!
        return (
          (a.envelope === envelope) !== (b.envelope === envelope) &&
          (a.envelope === envelope || b.envelope === envelope)
        )
      }),
    )

  it('never opens a wall between two units that nothing declares', () => {
    const undeclared: string[] = []
    for (const plan of ship.plans.values()) {
      for (const door of plan.doorways) {
        const a = ship.spaces.get(door.a)!
        const b = ship.spaces.get(door.b)!
        if (a.envelope === b.envelope) continue
        if (declared.has(sealKey(door.a, door.b))) continue
        undeclared.push(`${door.a} <-> ${door.b}`)
      }
    }
    expect(undeclared).toEqual([])
  })

  it("gives every prince's room one door, facing the numbered door of its own", () => {
    for (let n = 1; n <= 14; n++) {
      const number = String(1000 + n)
      const doors = boundaryDoors(`apartment-${number}`)
      expect(doors, `room ${number} has ${doors.length} ways in`).toHaveLength(1)

      // Ch. 363 stands the apartments free inside the inner bulkhead: the one
      // door of each is on the face that looks straight at the numbered door
      // assigned to it, with the approach between the two.
      const [door] = doors
      expect([door.a, door.b]).toContain(`tier-1-royal-residential-approach-${number}`)
      expect([door.a, door.b]).toContain(`tier-1-royal-residential-sector-room-${number}`)
    }
  })

  // The double page draws the apartments as fourteen boxes with air on every
  // side of them, not as two terraces: nothing an apartment stands against can
  // be another apartment or the bulkhead, only the ground that is walked.
  it('stands the fourteen apartments free of each other and of the bulkhead', () => {
    const rooms = [...ship.spaces.values()].filter((space) =>
      /^tier-1-royal-residential-sector-room-\d{4}$/.test(space.id),
    )
    expect(rooms).toHaveLength(14)

    for (const room of rooms) {
      const touching = [...ship.spaces.values()].filter(
        (other) =>
          other.id !== room.id &&
          other.tierId === room.tierId &&
          longestSharedWall(room.footprint, other.footprint),
      )
      expect(touching.length, `${room.id} touches nothing at all`).toBeGreaterThan(0)
      for (const other of touching) {
        expect(other.envelope, `${room.id} is built against ${other.id}`).toBe(
          'princes-inner-court',
        )
      }
    }
  })

  // The fourteen numbered doors open onto the prince-sector approaches; those
  // approaches meet the long-side corridors, clear of the unnamed aft block.
  it('opens each numbered apartment onto its approach and the side corridor', () => {
    const court = (id: string) => ship.spaces.get(id)!.envelope === 'princes-inner-court'
    const fromOutside = [...ship.plans.values()]
      .flatMap((plan) => plan.doorways)
      .filter((door) => court(door.a) !== court(door.b))
      .filter((door) => !door.a.includes('-sector-room-10') && !door.b.includes('-sector-room-10'))
      .filter((door) => [door.a, door.b].some((id) => id.includes('-approach-10')))

    expect(fromOutside).toHaveLength(14)
    for (let n = 1; n <= 14; n++) {
      const numbered = fromOutside.filter((door) =>
        [door.a, door.b].includes(`tier-1-royal-residential-approach-${1000 + n}`),
      )
      expect(numbered, `door n° ${n} is not in the inner bulkhead`).toHaveLength(1)
      expect([numbered[0].a, numbered[0].b]).toContain(
        `tier-1-princes-front-corridor-${n % 2 ? 'port' : 'starboard'}`,
      )
    }
  })

  // Chapter 418 puts B astern, with A and C on opposite long sides.
  it('places Route B at the aft end of the U corridor', () => {
    const aft = ship.spaces.get('tier-1-royal-residential-corridor-aft')!
    const routeB = ship.spaces.get('tier-1-route-b-landing')!
    expect(aft.footprint.map(([x]) => x)).toEqual([103, 109, 109, 103])
    expect(routeB.footprint.map(([x]) => x)).toEqual([109, 109, 116, 116])
  })

  it("gives every queen's room one door, onto the block corridor", () => {
    for (let n = 1; n <= 8; n++) {
      const doors = boundaryDoors(`queen-room-0${n}`)
      expect(doors, `queen's room 0${n} has ${doors.length} ways in`).toHaveLength(1)
      const [door] = doors
      expect([door.a, door.b]).toContain(`tier-1-queens-corridor-${n <= 4 ? 'port' : 'starboard'}`)
    }
  })

  // The hold abuts a corridor on three sides and the starboard promenade on the
  // fourth, so left to the shared-wall rule it opened four ways. The plan draws
  // one entrance and puts four guard posts and a camera on it; a hold anyone can
  // stroll into off the promenade is not the room that plan describes.
  it('lets the Cha-R warehouse be entered only by its guarded freight door', () => {
    const doors = boundaryDoors('tier-5-warehouse')
    expect(doors, `the hold has ${doors.length} ways in`).toHaveLength(1)

    const [door] = doors
    expect([door.a, door.b]).toContain('tier-5-transverse-corridor')
    expect(door.width).toBeGreaterThanOrEqual(6)
  })
})

describe('interiors', () => {
  const interiors = ship.tiers.filter((tier) => tier.kind === 'interior')

  it('draws an interior for every prince, at its own scale', () => {
    for (let n = 1; n <= 14; n++) {
      expect(interiors.some((tier) => tier.id === `interior-room-${1000 + n}`)).toBe(true)
    }
  })

  it('draws an interior for every room plan that has more than one room', () => {
    // The nine multi-room plans under $lib/assets/maps/local. The rest of the
    // local plans draw a single room, which the deck already carries.
    for (const slug of [
      'beyond-cell',
      'vip-detention',
      'justice-bureau',
      'central-hospital',
      'cineplex',
      'cha-r-office',
      'general-cabins',
      'tier3-cabins',
    ]) {
      expect(
        interiors.some((tier) => tier.id === `interior-${slug}`),
        `${slug} has no interior`,
      ).toBe(true)
    }
  })

  it('hangs every interior off a room that exists on a deck', () => {
    for (const tier of interiors) {
      const parent = ship.spaces.get(tier.parentSpaceId!)
      expect(parent, `${tier.id} hangs off nothing`).toBeDefined()
      expect(ship.decks.some((deck) => deck.id === parent!.tierId)).toBe(true)
    }
  })

  it('gives every interior a way in and a way back out', () => {
    for (const tier of interiors) {
      // Apartments have doors; internal mezzanines have stairs. Check both ends
      // so a stair to another ship deck cannot count as an interior entrance.
      const link = ship.links.find(
        (candidate) =>
          (candidate.from === tier.parentSpaceId &&
            ship.spaces.get(candidate.to)?.tierId === tier.id) ||
          (candidate.to === tier.parentSpaceId &&
            ship.spaces.get(candidate.from)?.tierId === tier.id),
      )
      expect(link, `${tier.id} cannot be entered`).toBeDefined()
      // Both ends given, since the two sides have different origins.
      expect(link!.atTo).toBeDefined()
    }
  })

  // Six rooms the plan names, the entrance hall it draws between them, and the
  // closet it partitions off the staff room — which the `/ship` plan has always
  // drawn and the walk used to leave out.
  it('gives the apartment the eight rooms its plan draws', () => {
    for (let n = 1; n <= 14; n++) {
      const plan = ship.plans.get(`interior-room-${1000 + n}`)!
      expect(plan.spaces).toHaveLength(8)
      expect(plan.spaces.map((space) => space.id)).toContain(
        `tier-1-royal-residential-sector-room-${1000 + n}-servants-wc`,
      )
    }
  })

  it('is far larger than the box the deck plan reserves for it', () => {
    const onDeck = ship.spaces.get('tier-1-royal-residential-sector-room-1004')!
    const inside = ship.plans
      .get('interior-room-1004')!
      .spaces.reduce((total, space) => total + polygonArea(space.footprint), 0)
    // The point of drawing interiors on their own level at all.
    expect(inside).toBeGreaterThan(polygonArea(onDeck.footprint) * 3)
  })

  it('is entered through the door of the room it belongs to', () => {
    for (let n = 1; n <= 14; n++) {
      const number = String(1000 + n)
      const room = `tier-1-royal-residential-sector-room-${number}`
      const link = ship.links.find((candidate) => candidate.from === room || candidate.to === room)

      expect(link, `room ${number} has no way into its interior`).toBeDefined()
      expect(link!.kind).toBe('door')
      expect(link!.to).toBe(`${room}-entrance`)
      // Its two ends are in different coordinate spaces, so both are given.
      expect(link!.atTo).toBeDefined()
    }
  })

  it('reaches every room of an apartment from its entrance hall', () => {
    for (let n = 1; n <= 14; n++) {
      const number = String(1000 + n)
      const prefix = `tier-1-royal-residential-sector-room-${number}`
      const plan = ship.plans.get(`interior-room-${number}`)!

      const reached = new Set([`${prefix}-entrance`])
      const queue = [`${prefix}-entrance`]
      while (queue.length) {
        for (const next of ship.adjacency.get(queue.shift()!) ?? []) {
          if (reached.has(next) || !next.startsWith(prefix)) continue
          reached.add(next)
          queue.push(next)
        }
      }
      for (const room of plan.spaces) {
        expect(reached.has(room.id), `${room.id} is walled off inside its own apartment`).toBe(true)
      }
    }
  })

  it('keeps the walls the apartment plan draws solid', () => {
    for (let n = 1; n <= 14; n++) {
      const prefix = `tier-1-royal-residential-sector-room-${String(1000 + n)}`
      const neighbours = (id: string) => new Set(ship.adjacency.get(id) ?? [])
      expect(neighbours(`${prefix}-bedroom`).has(`${prefix}-bathroom`)).toBe(false)
      expect(neighbours(`${prefix}-servants`).has(`${prefix}-entrance`)).toBe(false)
      expect(neighbours(`${prefix}-entrance`).has(`${prefix}-kitchen`)).toBe(false)
      expect(neighbours(`${prefix}-living`).has(`${prefix}-bedroom`)).toBe(true)
    }
  })
})

/**
 * A cell is not a room with a door in it. Every detention plan the archive
 * publishes draws the whole front of every cell as bars — and a tour that
 * walls that front in and cuts a three-metre doorway through it draws a store
 * room, whoever is named on the door.
 */
describe('the cells', () => {
  /** Each cell, and the space its bars front onto. */
  const cells: Array<[string, string]> = [
    ['tier-1-vip-jail-cell-first-class', 'tier-1-vip-jail-corridor'],
    ['tier-1-vip-jail-cell-vip', 'tier-1-vip-jail-corridor'],
    ['tier-1-vip-jail-cell-standard', 'tier-1-vip-jail-corridor'],
    ['tier-1-vip-jail-cell-standard-2', 'tier-1-vip-jail-corridor'],
    ['tier-1-vvip-prison-beyond-cell', 'tier-1-vvip-prison-beyond-watch'],
  ]

  it('opens the whole front of every cell, and stands a grille in it', () => {
    for (const [cellId, outside] of cells) {
      const cell = ship.spaces.get(cellId)!
      const plan = ship.plans.get(cell.tierId)!
      const front = longestSharedWall(cell.footprint, ship.spaces.get(outside)!.footprint)!

      const opening = plan.doorways.find(
        (door) => [door.a, door.b].includes(cellId) && [door.a, door.b].includes(outside),
      )
      expect(opening, `${cellId} does not front onto ${outside}`).toBeDefined()
      expect(opening!.width, `${cellId} is fronted in wall`).toBeCloseTo(front.to - front.from, 2)

      const grille = plan.structures.filter(
        (structure) => structure.spaceId === cellId && structure.kind === 'bars',
      )
      expect(grille, `${cellId} has no bars`).toHaveLength(2)
      for (const run of grille) {
        for (const bar of grilleBars(run)) {
          for (const corner of bar) {
            expect(pointInPolygon(corner, cell.footprint), `${run.id} is in a wall`).toBe(true)
          }
        }
      }
    }
  })

  it('holds Beyond Netero behind the bars, and the watch in front of them', () => {
    const inside = ship.structures.filter(
      (structure) => structure.spaceId === 'tier-1-vvip-prison-beyond-cell',
    )
    // Ch. 359: bunk, wall restraint and drink table. The urinal is map evidence.
    expect(inside.map((structure) => structure.kind).sort()).toEqual([
      'bars',
      'bars',
      'basin',
      'bed',
      'manacle',
      'table',
    ])

    const watch = ship.structures.filter(
      (structure) => structure.spaceId === 'tier-1-vvip-prison-beyond-watch',
    )
    expect(watch.filter(({ kind }) => kind === 'counter')).toHaveLength(0)
    expect(watch.filter(({ id }) => id.includes('-cushion-'))).toHaveLength(2)
    expect(watch).toHaveLength(6)
  })

  it('leaves nothing but the plan box on the deck itself', () => {
    // The cell is drawn on its own level now, so the deck may only claim what
    // the cross-section claims: a box, and the plan it comes from.
    const box = ship.spaces.get('tier-1-vvip-prison-beyond')!
    expect(box.provenance).toBe('plan')
    expect(ship.structures.filter((structure) => structure.spaceId === box.id)).toEqual([])
  })
})
