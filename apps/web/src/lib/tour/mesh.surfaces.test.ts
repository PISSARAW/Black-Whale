import { describe, expect, it } from 'vitest'
import { buildShip, floorOf } from './blueprint'
import {
  COLUMN_HALF_WIDTH,
  columnWalls,
  distanceToBoundary,
  grilleBars,
  pointInPolygon,
  structureFootprint,
  toClockwise,
} from './geometry'
import { PATCH, buildSolidMesh, buildTierMesh, type TierMesh } from './mesh'
import { openingHeights } from './openingHeights'
import type { Doorway, Provenance, Vec2 } from '@black-whale/scene-kit/tour/types'

const ship = buildShip()

function lintelFaces(mesh: TierMesh, door: Doorway, bottom: number) {
  const dx = door.end[0] - door.start[0]
  const dz = door.end[1] - door.start[1]
  const length = Math.hypot(dx, dz)
  if (length < 0.5) return
  // The two faces a lintel over this opening must have, either way round.
  const nx = -dz / length
  const nz = dx / length
  const middle = [(door.start[0] + door.end[0]) / 2, (door.start[1] + door.end[1]) / 2]

  let front = false
  let back = false
  for (let i = 0; i < mesh.positions.length; i += 9) {
    if (Math.abs(mesh.normals[i + 1]) > 1e-6) continue
    const cy = (mesh.positions[i + 1] + mesh.positions[i + 4] + mesh.positions[i + 7]) / 3
    if (cy < bottom) continue
    const cx = (mesh.positions[i] + mesh.positions[i + 3] + mesh.positions[i + 6]) / 3
    const cz = (mesh.positions[i + 2] + mesh.positions[i + 5] + mesh.positions[i + 8]) / 3
    // On the opening's own line, within its own span.
    if (Math.abs((cx - middle[0]) * nx + (cz - middle[1]) * nz) > 0.05) continue
    if (Math.abs((cx - middle[0]) * -nz + (cz - middle[1]) * nx) > length / 2) continue

    const facing = mesh.normals[i] * nx + mesh.normals[i + 2] * nz
    if (facing > 0.99) front = true
    if (facing < -0.99) back = true
  }
  return { front, back }
}

/**
 * Which way every surface faces, now that the deck is drawn `FrontSide`.
 *
 * Under `DoubleSide` this could not be tested and did not need to be: a quad
 * wound backwards was drawn anyway, with its normal flipped for the light, and
 * looked exactly like the quad beside it. Culled to the front it is a hole, so
 * the winding is load-bearing and belongs in a test.
 *
 * Note what is *not* tested here, having been tried and found worthless: that
 * every triangle's centroid nudged along its normal lands inside some room. It
 * passes with every solid on the ship inside out, because a bed's faces turned
 * inward still point into the room the bed stands in. The probe has to be against
 * the outline the surface belongs to, which is what these three do.
 */
describe('which way the surfaces face', () => {
  /** The point 2 cm off the middle of `a`→`b`, along the face's own normal. */
  const probe = (a: Vec2, b: Vec2): Vec2 => {
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const length = Math.hypot(dx, dz) || 1
    return [(a[0] + b[0]) / 2 - (dz / length) * 0.02, (a[1] + b[1]) / 2 + (dx / length) * 0.02]
  }

  it('faces every wall of a room into the room it belongs to', () => {
    const wrong: string[] = []
    for (const plan of ship.plans.values()) {
      const spaces = new Map(plan.spaces.map((space) => [space.id, space]))
      const columns = plan.columns
      for (const wall of plan.walls) {
        // A doorway's cheek faces across the opening rather than into either room
        // — it is checked on its own terms below.
        if (wall.structureId || wall.jambOf) continue
        const space = spaces.get(wall.spaceId)
        if (!space) continue
        // A column's four faces come down this same list and want the opposite
        // answer; they are checked below, and told apart by sitting on one.
        const middle: Vec2 = [(wall.start[0] + wall.end[0]) / 2, (wall.start[1] + wall.end[1]) / 2]
        const onAColumn = (columns.get(space.id) ?? []).some(
          (centre) =>
            Math.abs(centre[0] - middle[0]) <= COLUMN_HALF_WIDTH + 1e-6 &&
            Math.abs(centre[1] - middle[1]) <= COLUMN_HALF_WIDTH + 1e-6,
        )
        if (onAColumn) continue
        if (!pointInPolygon(probe(wall.start, wall.end), space.footprint)) wrong.push(space.id)
      }
    }
    // Three of the ship's footprints are written clockwise, and their walls were
    // built inside out until `wallSegments` started walking them the other way.
    expect(wrong, `${wrong.length} walls turn their back on their own room`).toEqual([])
  })

  it('faces a column out at the hall rather than in at itself', () => {
    let faces = 0
    const wrong: string[] = []
    for (const plan of ship.plans.values()) {
      for (const [spaceId, centres] of plan.columns) {
        for (const centre of centres) {
          for (const face of columnWalls(spaceId, centre)) {
            faces++
            const [x, z] = probe(face.start, face.end)
            const inside =
              Math.abs(x - centre[0]) < COLUMN_HALF_WIDTH - 1e-3 &&
              Math.abs(z - centre[1]) < COLUMN_HALF_WIDTH - 1e-3
            if (inside) wrong.push(spaceId)
          }
        }
      }
    }
    expect(faces, 'no level lays a column grid').toBeGreaterThan(0)
    expect(wrong, `${wrong.length} column faces look inward`).toEqual([])
  })

  it('faces every side of a solid away from the solid, and caps it upward', () => {
    const inward: string[] = []
    let sides = 0
    let capped = 0

    for (const plan of ship.plans.values()) {
      const spaces = new Map(plan.spaces.map((space) => [space.id, space]))
      for (const structure of plan.structures) {
        const room = spaces.get(structure.spaceId)
        if (!room) continue
        // A run of bars is a row of uprights inside one outline, so each upright
        // is probed against itself: 2 cm out of a 6 cm bar is still inside the
        // 14 cm run, and probing against the run would clear a backwards bar.
        const outlines =
          structure.kind === 'bars'
            ? grilleBars(structure).map(toClockwise)
            : [toClockwise(structureFootprint(structure))]

        const mesh = buildSolidMesh(structure, { room, tier: plan.tier })
        for (let i = 0; i < mesh.positions.length; i += 9) {
          const x =
            (mesh.positions[i] + mesh.positions[i + 3] + mesh.positions[i + 6]) / 3 +
            mesh.normals[i] * 0.02
          const z =
            (mesh.positions[i + 2] + mesh.positions[i + 5] + mesh.positions[i + 8]) / 3 +
            mesh.normals[i + 2] * 0.02

          if (Math.abs(mesh.normals[i + 1]) < 1e-6) {
            sides++
            // Outside every one of its own outlines: the rail over a grille is
            // drawn from the run, the uprights under it from their own bars.
            if (outlines.every((outline) => pointInPolygon([x, z], outline))) {
              inward.push(structure.id)
            }
          } else if (mesh.normals[i + 1] > 0.9) {
            capped++
          }
        }
      }
    }

    expect(sides, 'no solid has a side').toBeGreaterThan(0)
    expect(capped, 'nothing on the ship has a top you can see').toBeGreaterThan(0)
    expect(inward, `${inward.length} solid faces look into the solid`).toEqual([])
  })

  it('gives a lintel a face in both of the rooms it spans', () => {
    // A wall is emitted twice over, once by each of the two rooms that share it,
    // so both of its sides exist without anyone arranging it. A lintel belongs to
    // `door.a` alone, and drawn once it is a hole in the ceiling of `door.b`.
    let checked = 0
    const missing: string[] = []

    for (const plan of ship.plans.values()) {
      const mesh = buildTierMesh(plan)

      for (const door of plan.doorways) {
        const space = plan.spaces.find(({ id }) => id === door.a)!
        const other = plan.spaces.find(({ id }) => id === door.b)!
        const opening = openingHeights({ space, other, tier: plan.tier })
        // A continuous room's change of floor level has no lintel to face.
        if (opening.bottom >= opening.top) continue
        const faces = lintelFaces(mesh, door, opening.bottom)
        if (!faces) continue
        const { front, back } = faces
        checked++
        if (!(front && back)) missing.push(`${door.a}|${door.b}`)
      }
    }

    expect(checked, 'no opening was checked').toBeGreaterThan(300)
    expect(missing, `${missing.length} openings have a lintel on one side only`).toEqual([])
  })
})

describe('the light baked into the deck', () => {
  const plan = ship.plans.get('tier-1')!
  const mesh = buildTierMesh(plan)

  /** Every vertex of one room's slice of a deck, with what it was shaded to. */
  const brightnessAt = (built: TierMesh, group: { start: number; count: number }) => {
    const values: { x: number; y: number; z: number; shade: number }[] = []
    for (let i = group.start * 3; i < (group.start + group.count) * 3; i += 3) {
      values.push({
        x: built.positions[i],
        y: built.positions[i + 1],
        z: built.positions[i + 2],
        // The three channels are one albedo times one shade, so any of them ranks
        // the vertices the same way. Their sum is the steadiest to read.
        shade: built.colors[i] + built.colors[i + 1] + built.colors[i + 2],
      })
    }
    return values
  }

  it('cuts every surface down to the lattice the bake is sampled on', () => {
    // Vertex to vertex within a triangle, which is what `PATCH` bounds.
    for (let i = 0; i < mesh.positions.length; i += 9) {
      const p = [0, 3, 6].map((offset) => [
        mesh.positions[i + offset],
        mesh.positions[i + offset + 1],
        mesh.positions[i + offset + 2],
      ])
      const edges = [
        Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]),
        Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1], p[2][2] - p[1][2]),
        Math.hypot(p[0][0] - p[2][0], p[0][1] - p[2][1], p[0][2] - p[2][2]),
      ]
      const horizontal = p[0][1] === p[1][1] && p[1][1] === p[2][1]
      // The ceiling is deliberately left whole — see `PATCH` — so a horizontal
      // surface is only held to the lattice when it is not up there.
      const roof = plan.tier.elevation + 9
      if (horizontal && p[0][1] > plan.tier.elevation + 0.001) continue
      if (p[0][1] >= roof - 0.001) continue
      expect(Math.max(...edges)).toBeLessThanOrEqual(PATCH * 3)
    }
  })

  it('does not give one room the same value at every one of its vertices', () => {
    // The whole point of the lattice: before it, a floor was two triangles and
    // could only be flat.
    const hall = mesh.groups.find((group) => group.spaceId === 'tier-1-banquet-hall')!
    const shades = brightnessAt(mesh, hall).map((vertex) => vertex.shade)
    expect(Math.max(...shades)).toBeGreaterThan(Math.min(...shades) * 1.5)
  })

  it('pools the fittings on the floor of a hall too tall to reach across', () => {
    // Read where the room is uniformly open — more than `LIGHT.openReach` from
    // any wall — so the occlusion is flat at 1 and the only thing left that can
    // vary is the lamps. Under a nine-metre ceiling on Tier 1's close grid this
    // used to come out perfectly even, because *every* fitting was cut off
    // before it reached the floor: the banquet hall baked to the bare fill and
    // was among the darkest rooms on the ship. See `lampFalloff`.
    const hall = mesh.groups.find((group) => group.spaceId === 'tier-1-banquet-hall')!
    const space = plan.spaces.find((room) => room.id === 'tier-1-banquet-hall')!
    // The floor itself and not the foot of a wall: a wall vertex stands at the
    // floor's height too, and its crease would supply the variation this test
    // is looking for from the lamps.
    const vertices = brightnessAt(mesh, hall)
    const open: number[] = []
    for (let i = 0; i < vertices.length; i += 3) {
      const triangle = vertices.slice(i, i + 3)
      if (!triangle.every((vertex) => Math.abs(vertex.y - plan.tier.elevation) < 0.001)) continue
      for (const vertex of triangle) {
        if (distanceToBoundary([vertex.x, vertex.z], space.footprint) > 3) open.push(vertex.shade)
      }
    }

    // A shallow margin on purpose: nine metres of ceiling is a weak pool on the
    // floor and ought to be. What is being held to is that there is one — the
    // old bake gave this stretch of floor the same value to the last bit.
    expect(open.length).toBeGreaterThan(100)
    expect(Math.max(...open)).toBeGreaterThan(Math.min(...open) * 1.03)
  })

  it('darkens the corners of a room against the middle of it', () => {
    const hall = mesh.groups.find((group) => group.spaceId === 'tier-1-banquet-hall')!
    const space = plan.spaces.find((room) => room.id === 'tier-1-banquet-hall')!
    const floor = brightnessAt(mesh, hall).filter(
      (vertex) => Math.abs(vertex.y - plan.tier.elevation) < 0.001,
    )
    expect(floor.length).toBeGreaterThan(100)

    const near = floor.filter(
      (vertex) => distanceToBoundary([vertex.x, vertex.z], space.footprint) < 0.6,
    )
    const open = floor.filter(
      (vertex) => distanceToBoundary([vertex.x, vertex.z], space.footprint) > 4,
    )
    const mean = (values: { shade: number }[]) =>
      values.reduce((sum, vertex) => sum + vertex.shade, 0) / values.length
    expect(near.length).toBeGreaterThan(0)
    expect(open.length).toBeGreaterThan(0)
    expect(mean(near)).toBeLessThan(mean(open))
  })

  it('builds the same room the same whatever the evidence for it', () => {
    // The end of the argument `inferredLamps` opened, `inferredFill` inherited
    // and the `colourFor` tint carried on: nothing about where a room came from
    // may change what it looks like to stand in it. Read off one room built four
    // times over, once per badge, and held to the byte — a walk should look like
    // a ship, and a ship does not tint its decks by how well a panel supports
    // them. Provenance is still said, and said louder: in the reveal, in the
    // badge `exhibit.ts` writes, in the panel a visitor opens on a room.
    //
    // What settled it was which way the levelling went. The tint was worth ×6 on
    // panel geometry alone, so taking it out left the whole ship at the near
    // black the other three badges had been rendered at all along — the fault
    // spread rather than removed. Every surface takes the lift now: see `LIFT`.
    const built = (provenance: Provenance) => {
      const space = plan.spaces.find((room) => room.id === 'tier-1-banquet-hall')!
      return buildTierMesh({ ...plan, spaces: [{ ...space, provenance }] }).colors
    }
    const reference = built('panel')
    expect(reference.length).toBeGreaterThan(1000)
    for (const provenance of ['plan', 'map', 'inferred'] as const) {
      const other = built(provenance)
      let differing = 0
      for (let i = 0; i < reference.length; i++) {
        if (reference[i] !== other[i]) differing++
      }
      expect(differing, `${provenance} is not built like panel`).toBe(0)
    }
  })

  it('still paints the reveal by provenance and nothing but', () => {
    // The other half of the same decision: taking the badge out of the walk must
    // not take it out of the ship. The reveal is where it lives now, so it has
    // to keep working — four badges, four distinct colours on the same room.
    const shown = new Set<string>()
    for (const provenance of ['panel', 'plan', 'map', 'inferred'] as const) {
      const space = plan.spaces.find((room) => room.id === 'tier-1-banquet-hall')!
      const built = buildTierMesh({ ...plan, spaces: [{ ...space, provenance }] }, { reveal: true })
      shown.add([...built.colors.slice(0, 3)].map((value) => value.toFixed(6)).join(','))
    }
    expect(shown.size, 'the reveal stopped telling the badges apart').toBe(4)
  })

  it('never emits a colour a vertex attribute cannot carry', () => {
    // Counted rather than asserted per float: a deck carries a couple of million
    // of them, and `expect` on each is a minute of test suite for one fact.
    let bad = 0
    for (const value of mesh.colors) {
      if (!Number.isFinite(value) || value < 0 || value > 1) bad++
    }
    expect(bad, 'colours outside the range a vertex attribute carries').toBe(0)
  })

  /**
   * The floor of every room on the ship, read for evenness rather than for level.
   *
   * A vertex colour is one albedo times one shade, so it ranks two points of the
   * *same* floor exactly but says nothing across two rooms that are painted
   * differently. Which is why what is held to here is a ratio inside one room,
   * and a comparison only between rooms the deck plans made identical.
   */
  const floorsOfShip = () => {
    const rooms = new Map<string, { min: number; max: number; mean: number }>()
    for (const [, deck] of ship.plans) {
      const built = buildTierMesh(deck)
      for (const group of built.groups) {
        const space = deck.spaces.find((room) => room.id === group.spaceId)
        if (!space) continue
        const vertices = brightnessAt(built, group)
        const floor: number[] = []
        for (let i = 0; i < vertices.length; i += 3) {
          const triangle = vertices.slice(i, i + 3)
          // Horizontal, and at the deck's own height: not the foot of a wall,
          // which stands there too and carries its crease and its own albedo,
          // and not the cap of a solid standing in the room.
          if (!triangle.every((v) => Math.abs(v.y - floorOf(space, deck.tier)) < 0.001)) continue
          for (const vertex of triangle) {
            // Clear of the walls, so what is left to vary is the lamps. The
            // corners are meant to be darker; that is `openness`, and it has its
            // own test above.
            if (distanceToBoundary([vertex.x, vertex.z], space.footprint) > 1.5) {
              floor.push(vertex.shade)
            }
          }
        }
        if (floor.length < 8) continue
        rooms.set(space.id, {
          min: Math.min(...floor),
          max: Math.max(...floor),
          mean: floor.reduce((sum, value) => sum + value, 0) / floor.length,
        })
      }
    }
    return rooms
  }

  it('leaves no room with a floor the lamps never reach', () => {
    // The failure this is here for is not a dim room, which the hold is supposed
    // to be. It is a *hole*: a stretch of floor at the bare fill, because the
    // lamp grid was the ship's and this room's walls happened to fall between
    // two of its cells. Ninety-three of the 318 spaces used to fall through that
    // way and take one fallback lamp for the whole of themselves, and the two
    // largest of them were corridors of over 1 700 m². Read as the darkest
    // corner of a room against its brightest point, which is albedo-free.
    const thin: string[] = []
    for (const [id, floor] of floorsOfShip()) {
      if (floor.min < floor.max * 0.25) thin.push(`${id} (${(floor.min / floor.max).toFixed(2)})`)
    }
    expect(thin, `${thin.length} rooms have a floor the lamps never reach`).toEqual([])
  })

  it('lights the screening rooms the plans drew alike alike', () => {
    // The cineplex's eight screening rooms: 7 m by 20 m each, one category,
    // one provenance, drawn from one panel. Under the ship's grid they were lit by
    // where they stood — screens 3 and 6 straddled no cell centre and took the
    // single fallback lamp while the other six took a grid — and a visitor
    // walking the row could see it with nothing about the ship explaining it.
    const floors = floorsOfShip()
    const row = [...floors.entries()].filter(([id]) => /^tier-3-cineplex-screen-\d+$/.test(id))
    expect(row).toHaveLength(8)

    // Read as the shape of each floor's own distribution and not as its level:
    // a vertex colour is an albedo times a shade, and dividing the mean out is
    // what leaves the light on its own whatever the albedo turns out to be.
    for (const measure of [
      ([, floor]: [string, { min: number; mean: number }]) => floor.min / floor.mean,
      ([, floor]: [string, { max: number; mean: number }]) => floor.max / floor.mean,
    ]) {
      const values = row.map(measure)
      expect(Math.max(...values), `${row.map(([id]) => id)} are not lit alike`).toBeCloseTo(
        Math.min(...values),
        6,
      )
    }
  })
})
