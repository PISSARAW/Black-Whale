import { describe, expect, it } from 'vitest'
import { buildShip, ceilingOf, floorOf, spawnPoint, validateBlueprint } from './blueprint'
import { blocksTheFloor, pointInPolygon, structureFootprint } from './geometry'
import type { Blueprint, Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'

const ship = buildShip()

describe('what stands in the rooms', () => {
  const inRoom = (spaceId: string) =>
    ship.structures.filter((structure) => structure.spaceId === spaceId)

  it('stands everything it draws in a room that exists', () => {
    for (const structure of ship.structures) {
      expect(ship.spaces.get(structure.spaceId), `${structure.id} stands nowhere`).toBeDefined()
    }
  })

  it('sets the ring of coffins the burial chamber is drawn as', () => {
    const rotunda = ship.spaces.get('tier-1-princes-burial-chamber-rotunda')!
    const standing = inRoom(rotunda.id)
    expect(standing.filter((structure) => structure.id.includes('coffin'))).toHaveLength(14)

    // Every one of them radial, inside the chamber, and clear of its walls.
    for (const coffin of standing) {
      for (const corner of structureFootprint(coffin)) {
        expect(pointInPolygon(corner, rotunda.footprint), `${coffin.id} is in a wall`).toBe(true)
      }
    }
  })

  it('leaves the way into the burial chamber open', () => {
    const way = ship.plans
      .get('tier-1-c')!
      .doorways.find(
        (door) =>
          door.a === 'tier-1-princes-burial-chamber-rotunda' ||
          door.b === 'tier-1-princes-burial-chamber-rotunda',
      )
    expect(way, 'the burial chamber cannot be entered').toBeDefined()

    // Step in through the doorway: a coffin on that axis would seal the room.
    const arrival: Vec2 = [(way!.start[0] + way!.end[0]) / 2, way!.start[1]]
    for (const step of [0, 1.5, 3]) {
      const inside: Vec2 = [arrival[0], arrival[1] - step]
      for (const coffin of inRoom('tier-1-princes-burial-chamber-rotunda')) {
        expect(
          pointInPolygon(inside, structureFootprint(coffin)),
          `${coffin.id} blocks the way in`,
        ).toBe(false)
      }
    }
  })

  it('carries the springs the hull holds the ship on', () => {
    const springs = inRoom('tier-5-hull-suspension-bay')
    expect(springs.length).toBeGreaterThan(1)
    for (const spring of springs) {
      expect(spring.kind).toBe('spring')
      // Taller than a deck: the reason the bay is a level of its own.
      expect(spring.height).toBeGreaterThan(ship.decks[0].ceiling)
    }
  })

  it('collides with everything it draws standing on the floor', () => {
    for (const plan of ship.plans.values()) {
      for (const structure of plan.structures) {
        if (!blocksTheFloor(structure)) continue
        const faces = plan.walls.filter((wall) => wall.spaceId === structure.spaceId)
        const outline = structureFootprint(structure)
        for (const corner of outline) {
          expect(
            faces.some(
              (wall) =>
                Math.hypot(wall.start[0] - corner[0], wall.start[1] - corner[1]) < 0.01 ||
                Math.hypot(wall.end[0] - corner[0], wall.end[1] - corner[1]) < 0.01,
            ),
            `${structure.id} can be walked through`,
          ).toBe(true)
        }
      }
    }
  })

  it('lets the visitor walk under what hangs over head height', () => {
    // A mezzanine, a theatre box, a curtain across a proscenium: drawn where
    // they hang, and no obstacle on the floor they hang over. Collide with
    // those and the room fences off the very places they are drawn above.
    const hung = [...ship.plans.values()].flatMap((plan) =>
      plan.structures.filter((structure) => !blocksTheFloor(structure)),
    )
    expect(hung.length).toBeGreaterThan(0)

    for (const plan of ship.plans.values()) {
      for (const structure of plan.structures) {
        if (blocksTheFloor(structure)) continue
        expect(
          plan.walls.some((wall) => wall.structureId === structure.id),
          `${structure.id} hangs at ${structure.base} m and is still walked into`,
        ).toBe(false)
      }
    }
  })

  it('never drops the visitor inside a solid, and is happy to drop them under one', () => {
    let underSomething = 0
    for (const plan of ship.plans.values()) {
      for (const space of plan.spaces) {
        const at = spawnPoint(space, plan.structures)
        for (const structure of plan.structures) {
          if (structure.spaceId !== space.id) continue
          // What hangs clear of the head is something you arrive under: the
          // service run crosses the princes' court over the very point the
          // visitor lands on, and that is not a room you cannot be put in.
          if (!blocksTheFloor(structure)) {
            if (pointInPolygon(at, structureFootprint(structure))) underSomething++
            continue
          }
          expect(
            pointInPolygon(at, structureFootprint(structure)),
            `${space.id} spawns inside ${structure.id}`,
          ).toBe(false)
        }
      }
    }
    expect(underSomething).toBeGreaterThan(0)
  })

  /** Two rooms sharing a wall, under a four-metre ceiling. */
  const sandbox = (structures: Structure[]): Blueprint => {
    const room = (id: string, footprint: Vec2[]): Space => ({
      id,
      tierId: 'tier',
      locationId: null,
      name: id,
      nameFr: id,
      category: 'room',
      provenance: 'plan',
      source: 'a source long enough',
      sourceFr: 'une source assez longue',
      ceiling: null,
      envelope: null,
      footprint,
    })

    return {
      meta: { unit: 'metre', scale: '', origin: '', note: '' },
      tiers: [
        {
          id: 'tier',
          kind: 'deck',
          parentTierId: null,
          parentSpaceId: null,
          locationId: null,
          name: 'Tier',
          nameFr: 'Pont',
          elevation: 0,
          ceiling: 4,
          provenance: 'plan',
          source: 'a source long enough',
          sourceFr: 'une source assez longue',
          hull: [
            [-20, -20],
            [20, -20],
            [20, 20],
            [-20, 20],
          ],
        },
      ],
      spaces: [
        room('west', [
          [-10, -5],
          [0, -5],
          [0, 5],
          [-10, 5],
        ]),
        room('east', [
          [0, -5],
          [10, -5],
          [10, 5],
          [0, 5],
        ]),
      ],
      links: [],
      seals: [],
      doors: [],
      structures,
    }
  }

  const solid = (overrides: Partial<Structure> = {}): Structure => ({
    id: 'counter',
    spaceId: 'east',
    kind: 'counter',
    name: 'Counter',
    nameFr: 'Comptoir',
    at: [1, 0],
    size: [2, 4],
    rotation: 0,
    base: 0,
    height: 1.1,
    sides: null,
    provenance: 'plan',
    source: 'a source long enough',
    sourceFr: 'une source assez longue',
    ...overrides,
  })

  it('refuses a solid set down in front of a doorway', () => {
    // The room stays connected on paper and shut in practice, which is the
    // failure the rule exists to catch: nothing in the room knows the doorway
    // is there, since it is derived from the shared wall.
    expect(validateBlueprint(sandbox([solid()]))).toContain(
      'structure counter: stands in the doorway west | east',
    )

    // Slid off the axis of the door, the same counter is fine.
    expect(validateBlueprint(sandbox([solid({ at: [2, 2.5] })]))).toEqual([])

    // Hung clear of the head, it is a canopy over the door rather than a wall
    // across it — the same exemption the mezzanine over the casino shops has.
    expect(validateBlueprint(sandbox([solid({ base: 2.4, height: 0.6 })]))).toEqual([])
  })

  // ── The levels within a level ────────────────────────────────────────────
  //
  // A deck is one plane wherever nothing says otherwise, and that is almost
  // everywhere. These are the two exceptions the panels force: a floor drawn at
  // two heights, and a ceiling drawn open over the middle of a room.

  const levelled = (floor: number, lantern?: Space['lantern']) => {
    const source = sandbox([])
    source.spaces[1].floor = floor
    if (lantern) source.spaces[0].lantern = lantern
    return validateBlueprint(source)
  }

  it('takes a step between two floors, and refuses a climb', () => {
    expect(levelled(-0.6)).toEqual([])
    // Past a stride it is a fall dressed as a door: that is what a stair is for.
    expect(levelled(-1.2)).toContain('doorway west | east: 1.2 m is a climb, not a step')
  })

  it('refuses a floor a storey off the deck rather than a step', () => {
    expect(levelled(-4)).toContain('space east: a floor -4 m off the deck is a storey, not a step')
  })

  it('hangs a lantern inside the room it is cut out of, and nowhere else', () => {
    expect(levelled(0, { at: [-5, 0], size: [4, 4], rise: 1 })).toEqual([])
    expect(levelled(0, { at: [-5, 0], size: [4, 4], rise: 0 })).toContain(
      'space west: a lantern rising 0 m is a flat ceiling',
    )
    expect(levelled(0, { at: [-9, 0], size: [6, 4], rise: 1 })).toContain(
      'space west: its lantern hangs outside the room',
    )
  })

  it('holds the two rooms the ship actually draws them in', () => {
    const end = ship.spaces.get('tier-1-banquet-hall-service-end')!
    const tier = ship.tiers.find((candidate) => candidate.id === end.tierId)!
    // The buffet end is a step down, and its ceiling is raised by as much so the
    // ceiling runs level over both halves — which is what the panel draws.
    expect(end.floor).toBeLessThan(0)
    expect(floorOf(end, tier) + ceilingOf(end, tier)).toBeCloseTo(
      floorOf(ship.spaces.get('tier-1-banquet-hall')!, tier) +
        ceilingOf(ship.spaces.get('tier-1-banquet-hall')!, tier),
      5,
    )

    const atrium = ship.spaces.get('tier-3-central-police-station-atrium')!
    expect(atrium.lantern?.rise).toBeGreaterThan(0)
  })

  it('hangs a painting off the floor, and refuses one hung through the ceiling', () => {
    const canvas = (base: number, height: number) =>
      solid({ id: 'canvas', kind: 'painting', at: [2, 2.5], size: [0.2, 1.6], base, height })

    expect(validateBlueprint(sandbox([canvas(1.4, 1.8)]))).toEqual([])
    expect(validateBlueprint(sandbox([canvas(1.4, 3)]))).toContain(
      'structure canvas: goes through the ceiling of east',
    )
    expect(validateBlueprint(sandbox([canvas(-0.5, 1.8)]))).toContain(
      'structure canvas: hangs below the floor',
    )
  })

  it('states every structure source in both languages', () => {
    for (const structure of ship.structures) {
      expect(structure.sourceFr.trim(), `${structure.id} has no French source`).not.toBe('')
      expect(structure.sourceFr, `${structure.id} was not translated`).not.toBe(structure.source)
      expect(structure.nameFr, `${structure.id} was not translated`).not.toBe('')
    }
  })
})
