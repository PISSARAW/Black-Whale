import { describe, expect, it } from 'vitest'
import { buildShip, ceilingOf, floorOf } from './blueprint'
import { structureFootprint } from './geometry'
import { buildTierMesh } from './mesh'

const ship = buildShip()

/**
 * The reveal repaints the ship; it must never rebuild it. A visitor who turns
 * the evidence on has to be looking at the same walls, in the same places, or
 * the overlay has stopped being an overlay and become a second reconstruction.
 */
describe('the reveal', () => {
  it('changes what every level says and not one triangle of it', () => {
    for (const [tierId, plan] of ship.plans) {
      const plain = buildTierMesh(plan)
      const shown = buildTierMesh(plan, { reveal: true })

      expect(shown.triangles, `${tierId} was rebuilt`).toBe(plain.triangles)
      expect([...shown.positions], `${tierId} moved`).toEqual([...plain.positions])
      expect([...shown.edges], `${tierId} was redrawn`).toEqual([...plain.edges])
      expect(shown.groups.map((group) => group.spaceId)).toEqual(
        plain.groups.map((group) => group.spaceId),
      )
      // Only the colours, and on any level worth revealing they do differ.
      if (plan.spaces.length > 1) {
        expect([...shown.colors], `${tierId} says the same thing revealed`).not.toEqual([
          ...plain.colors,
        ])
      }
    }
  })

  it('paints the walls a seal keeps blind, on the levels that have them', () => {
    // 0xef3340 through the same sRGB transfer the mesh applies to every colour.
    const toLinear = (channel: number) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    const blind = [0xef, 0x33, 0x40].map((channel) => toLinear(channel / 255))

    const sealed = [...ship.plans.values()].filter((plan) => plan.blind.length > 0)
    expect(sealed.length, 'no level declares a blind wall').toBeGreaterThan(0)

    for (const plan of sealed) {
      const colors = buildTierMesh(plan, { reveal: true }).colors
      let found = false
      for (let i = 0; i < colors.length; i += 3) {
        if (
          Math.abs(colors[i] - blind[0]) < 1e-6 &&
          Math.abs(colors[i + 1] - blind[1]) < 1e-6 &&
          Math.abs(colors[i + 2] - blind[2]) < 1e-6
        ) {
          found = true
          break
        }
      }
      expect(found, `${plan.tier.id} declares a blind wall and does not show it`).toBe(true)
    }
  })
})

describe('buildTierMesh', () => {
  it('builds a mesh for every deck', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      expect(mesh.triangles, `${tierId} produced no geometry`).toBeGreaterThan(0)
      expect(mesh.positions.length).toBe(mesh.triangles * 9)
      expect(mesh.normals.length).toBe(mesh.positions.length)
      expect(mesh.colors.length).toBe(mesh.positions.length)
      expect(mesh.sheens.length).toBe(mesh.positions.length / 3)
    }
  })

  it('never emits a coordinate that is not a number', () => {
    for (const plan of ship.plans.values()) {
      const mesh = buildTierMesh(plan)
      expect(mesh.positions.every(Number.isFinite)).toBe(true)
      expect(mesh.normals.every(Number.isFinite)).toBe(true)
      // Every buffer, not just the two the deck is built from: a NaN in a
      // position is a triangle the driver rasterises to anything it likes, and
      // one in the fittings would be a lamp that fills the screen.
      expect(mesh.edges.every(Number.isFinite)).toBe(true)
      expect(mesh.seams.every(Number.isFinite)).toBe(true)
      expect(mesh.patterns.every(Number.isFinite)).toBe(true)
      expect(mesh.fittings.every(Number.isFinite)).toBe(true)
      expect(mesh.fittingColors.every(Number.isFinite)).toBe(true)
    }
  })

  it('keeps every vertex between the lowest floor and the tallest ceiling', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      // Not the deck's own plane any more: a room a panel draws a step into
      // sits below it, and a lantern lifts a panel of ceiling above the rest.
      const lowest = Math.min(...plan.spaces.map((space) => floorOf(space, plan.tier)))
      const tallest = Math.max(
        ...plan.spaces.map(
          (space) =>
            floorOf(space, plan.tier) + ceilingOf(space, plan.tier) + (space.lantern?.rise ?? 0),
        ),
      )

      let below = 0
      let above = 0
      for (let i = 1; i < mesh.positions.length; i += 3) {
        const y = mesh.positions[i]
        if (y < lowest - 0.001) below++
        if (y > tallest + 0.001) above++
      }
      expect(below, `${tierId} has geometry below its floor`).toBe(0)
      expect(above, `${tierId} has geometry above its ceiling`).toBe(0)
    }
  })

  /**
   * The blueprint is hand-edited, and nothing in it is bounded: a room given
   * eight hundred solids, or a grille run the length of a deck, arrives as
   * geometry with no complaint from anywhere. These are the ceilings — set at
   * roughly twice what the ship currently draws, so ordinary additions pass and
   * an order of magnitude does not.
   *
   * They were raised an order of magnitude when the deck started carrying its own
   * baked light: a lattice fine enough to hold a shadow in a corner is what costs
   * this, and `PATCH` in `mesh.ts` is the one number that moves it. The ship draws
   * about 289,000 triangles now against 24,000 before, the largest deck 57,000, and
   * a deck is built in about an eighth of a second. What did *not* change is the
   * work per frame: one material, one upload per deck, and `visibleSpaces` drawing
   * only the rooms you can see from where you stand.
   */
  const MAX_DECK_TRIANGLES = 120_000
  const MAX_DECK_BYTES = 13_000_000
  /**
   * One room, which is one draw call and one bounding sphere. The screening room
   * — 3,600 m² of deck under a lattice two metres across — is the largest at
   * about 8,300.
   */
  const MAX_ROOM_TRIANGLES = 20_000

  it('keeps every deck within the budget the walk is built for', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      const bytes =
        mesh.positions.byteLength +
        mesh.normals.byteLength +
        mesh.colors.byteLength +
        mesh.edges.byteLength

      expect(mesh.triangles, `${tierId} extrudes too much`).toBeLessThanOrEqual(MAX_DECK_TRIANGLES)
      expect(bytes, `${tierId} is too many bytes of buffer`).toBeLessThanOrEqual(MAX_DECK_BYTES)

      for (const group of mesh.groups) {
        expect(
          group.count / 3,
          `${group.spaceId} is too much geometry for one room`,
        ).toBeLessThanOrEqual(MAX_ROOM_TRIANGLES)
      }
    }
  })

  it('cuts every deck into rooms that tile its buffers exactly', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      const ids = new Set(plan.spaces.map((space) => space.id))

      let vertices = 0
      let edgePoints = 0
      for (const group of mesh.groups) {
        expect(ids, `${tierId} groups geometry under an unknown room`).toContain(group.spaceId)
        // Contiguous and in order: a room drawn by a draw range cannot have its
        // triangles scattered through the buffer.
        expect(group.start, `${group.spaceId} does not follow the room before it`).toBe(vertices)
        expect(group.edgeStart).toBe(edgePoints)
        vertices += group.count
        edgePoints += group.edgeCount
      }
      expect(vertices, `${tierId} has geometry belonging to no room`).toBe(
        mesh.positions.length / 3,
      )
      expect(edgePoints).toBe(mesh.edges.length / 3)
    }
  })

  it('measures each room its own bounding sphere rather than the whole deck', () => {
    const plan = ship.plans.get('tier-1')!
    const mesh = buildTierMesh(plan)

    for (const group of mesh.groups) {
      // Every vertex of the room is inside the sphere the renderer culls with.
      for (let i = group.start * 3; i < (group.start + group.count) * 3; i += 3) {
        const distance = Math.hypot(
          mesh.positions[i] - group.centre[0],
          mesh.positions[i + 1] - group.centre[1],
          mesh.positions[i + 2] - group.centre[2],
        )
        expect(
          distance,
          `${group.spaceId} has geometry outside its own sphere`,
        ).toBeLessThanOrEqual(group.radius + 0.001)
      }
    }

    // And no room's sphere is the deck's: a bounding sphere around all of Tier 1
    // is what could not be culled in the first place.
    const deckRadius = Math.max(...mesh.groups.map((group) => group.radius))
    const median = [...mesh.groups.map((group) => group.radius)].sort((a, b) => a - b)[
      Math.floor(mesh.groups.length / 2)
    ]
    expect(median).toBeLessThan(deckRadius / 2)
  })

  it('gives the tallest hall on Tier 1 a ceiling above the corridors', () => {
    const plan = ship.plans.get('tier-1')!
    const mesh = buildTierMesh(plan)
    let highest = -Infinity
    for (let i = 1; i < mesh.positions.length; i += 3)
      highest = Math.max(highest, mesh.positions[i])
    expect(highest).toBeCloseTo(plan.tier.elevation + 9)
  })
})

describe('the solids standing in the rooms', () => {
  it('raises the springs to their own height, not the room floor', () => {
    const plan = ship.plans.get('interior-hull-suspension')!
    const mesh = buildTierMesh(plan)
    const tallest = Math.max(...plan.structures.map((structure) => structure.height))

    let highest = -Infinity
    for (let i = 1; i < mesh.positions.length; i += 3)
      highest = Math.max(highest, mesh.positions[i])
    expect(highest).toBeGreaterThanOrEqual(plan.tier.elevation + tallest)
  })

  it('never extrudes a solid to the ceiling the way it does a wall', () => {
    // The faces of a structure are in `plan.walls` so the visitor collides
    // with them. Drawn by the wall pass as well, a bed would come out as a
    // partition from floor to ceiling — which is what a deck full of
    // furniture looked like before the renderer learned to skip them.
    //
    // A solid drawn as a partition would put geometry at its own corners all the
    // way up: the floor of the room, then its own top, then a run of vertices
    // above that, then the ceiling. So what is looked for is a vertex standing
    // *between* the solid's top and the room's ceiling — the two planes
    // themselves are excluded, because the floor and the ceiling of the room are
    // tessellated for the light bake and their lattice can put a vertex over any
    // point of the deck, including a corner of a coffin.
    for (const plan of ship.plans.values()) {
      if (!plan.structures.length) continue

      for (const structure of plan.structures) {
        const room = plan.spaces.find((space) => space.id === structure.spaceId)!
        // Isolate each solid and its collision faces. Adjacent stair treads
        // share corners but legitimately have different top heights.
        const mesh = buildTierMesh({
          ...plan,
          spaces: [room],
          structures: [structure],
          walls: plan.walls.filter((wall) => wall.structureId === structure.id),
          doorways: [],
          columns: new Map(),
          blind: [],
        })
        const roof = floorOf(room, plan.tier) + ceilingOf(room, plan.tier)
        const top =
          floorOf(room, plan.tier) +
          Math.min(structure.base + structure.height, ceilingOf(room, plan.tier))

        for (const corner of structureFootprint(structure)) {
          for (let i = 0; i < mesh.positions.length; i += 3) {
            const onCorner =
              Math.abs(mesh.positions[i] - corner[0]) < 0.001 &&
              Math.abs(mesh.positions[i + 2] - corner[1]) < 0.001
            if (!onCorner) continue
            const y = mesh.positions[i + 1]
            if (y >= roof - 0.001) continue
            expect(y, `${structure.id} is drawn as a wall`).toBeLessThanOrEqual(top + 0.001)
          }
        }
      }
    }
  })

  it('draws a run of bars as uprights you can see between', () => {
    const plan = ship.plans.get('interior-beyond-cell')!
    const grille = plan.structures.filter((structure) => structure.kind === 'bars')
    expect(grille.length).toBeGreaterThan(0)

    const asBars = buildTierMesh(plan).triangles
    const asSlabs = buildTierMesh({
      ...plan,
      // The same runs, told they are cabinets: one box each.
      structures: plan.structures.map((structure) =>
        structure.kind === 'bars' ? { ...structure, kind: 'cabinet' as const } : structure,
      ),
    }).triangles

    // What the room draws with no grille in it at all, so the comparison is
    // between the two ways of drawing the runs and not between two rooms.
    const withoutGrille = buildTierMesh({
      ...plan,
      structures: plan.structures.filter((structure) => structure.kind !== 'bars'),
    }).triangles

    // Two boxes against fifty uprights and the rail over them.
    expect(asBars - withoutGrille).toBeGreaterThan((asSlabs - withoutGrille) * 4)
  })

  it('draws more geometry for a room with something in it', () => {
    const withCoffins = buildTierMesh(ship.plans.get('tier-1')!).triangles
    const empty = buildTierMesh({
      ...ship.plans.get('tier-1')!,
      structures: [],
    }).triangles
    expect(withCoffins).toBeGreaterThan(empty)
  })
})
