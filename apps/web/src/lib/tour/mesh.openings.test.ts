import { describe, expect, it } from 'vitest'
import { buildShip, ceilingOf, floorOf } from './blueprint'
import {
  JAMB_DEPTH,
  PLATE_PITCH,
  doorJambs,
  doorSoffit,
  polygonArea,
  sealKey,
  signedArea,
} from './geometry'
import { VISITOR_RADIUS } from './navigation'
import { buildTierMesh, type TierMesh } from './mesh'
import { openingHeights } from './openingHeights'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'

const ship = buildShip()

function cheekFaces(mesh: TierMesh, cheek: WallSegment, head: number) {
  const mid: Vec2 = [(cheek.start[0] + cheek.end[0]) / 2, (cheek.start[1] + cheek.end[1]) / 2]
  let standing = 0
  let above = 0
  for (let i = 0; i < mesh.positions.length; i += 9) {
    const cx = (mesh.positions[i] + mesh.positions[i + 3] + mesh.positions[i + 6]) / 3
    const cz = (mesh.positions[i + 2] + mesh.positions[i + 5] + mesh.positions[i + 8]) / 3
    if (Math.hypot(cx - mid[0], cz - mid[1]) > JAMB_DEPTH) continue
    if (Math.abs(mesh.normals[i + 1]) > 1e-6) continue
    standing++
    const top = Math.max(mesh.positions[i + 1], mesh.positions[i + 4], mesh.positions[i + 7])
    // A wall of the room passes through here too, and it does go to the
    // ceiling; what must not is anything standing on the cheek's own line.
    const onTheCheek =
      Math.abs(mesh.normals[i] * (cheek.end[0] - cheek.start[0])) < 1e-3 &&
      Math.abs(mesh.normals[i + 2] * (cheek.end[1] - cheek.start[1])) < 1e-3
    if (onTheCheek && top > head + 0.001) above++
  }
  return { mid, standing, above }
}

describe('the deck plating', () => {
  it('lays a course under every room with a floor', () => {
    const plan = ship.plans.get('tier-1')!
    const mesh = buildTierMesh(plan)
    expect(mesh.seams.length).toBeGreaterThan(0)
    // Six floats to a segment, and every one of them on the floor of the room
    // it is clipped to — the deck itself for all but the rooms drawn with a step.
    expect(mesh.seams.length % 6).toBe(0)
    const floors = new Set(
      plan.spaces.map((space) => Number((floorOf(space, plan.tier) + 0.03).toFixed(5))),
    )
    for (let i = 1; i < mesh.seams.length; i += 3) {
      expect(floors.has(Number(mesh.seams[i].toFixed(5)))).toBe(true)
    }
  })

  it('cuts a lantern out of the ceiling and lifts its panel clear', () => {
    const plan = ship.plans.get('interior-police-station')!
    const atrium = plan.spaces.find((space) => space.lantern)!
    const mesh = buildTierMesh(plan)
    const top = floorOf(atrium, plan.tier) + ceilingOf(atrium, plan.tier)
    const group = mesh.groups.find((entry) => entry.spaceId === atrium.id)!

    let border = 0
    let panel = 0
    for (let i = group.start * 3; i < (group.start + group.count) * 3; i += 3) {
      const y = mesh.positions[i + 1]
      if (Math.abs(y - top) < 0.001) border++
      if (Math.abs(y - top - atrium.lantern!.rise) < 0.001) panel++
    }
    // Both, or it is not a lantern: a ceiling with nothing lifted out of it, or
    // a panel floating over a ceiling that was never cut.
    expect(border).toBeGreaterThan(0)
    expect(panel).toBeGreaterThan(0)
  })

  it('draws the riser where one room steps down to the next', () => {
    const plan = ship.plans.get('tier-1')!
    const end = plan.spaces.find((space) => space.id === 'tier-1-banquet-hall-service-end')!
    const mesh = buildTierMesh(plan)
    const lower = floorOf(end, plan.tier)
    const hall = mesh.groups.find((entry) => entry.spaceId === 'tier-1-banquet-hall')!

    // The step is drawn from the higher side, so the hall itself carries the
    // geometry that reaches down to the floor of the room below it.
    let reaches = 0
    for (let i = hall.start * 3; i < (hall.start + hall.count) * 3; i += 3) {
      if (Math.abs(mesh.positions[i + 1] - lower) < 0.001) reaches++
    }
    expect(reaches).toBeGreaterThan(0)
  })

  it('cuts the plating into the same rooms as the geometry', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      let points = 0
      for (const group of mesh.groups) {
        expect(group.seamStart, `${group.spaceId} plating is out of order`).toBe(points)
        points += group.seamCount
      }
      expect(points, `${tierId} has plating belonging to no room`).toBe(mesh.seams.length / 3)
    }
  })

  it('cuts the audited floor patterns into the same rooms as the geometry', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      let points = 0
      for (const group of mesh.groups) {
        expect(group.patternStart, `${group.spaceId} floor pattern is out of order`).toBe(points)
        points += group.patternCount
      }
      expect(points, `${tierId} has floor pattern belonging to no room`).toBe(
        mesh.patterns.length / 3,
      )
    }
  })

  it('passes underfoot about once a stride', () => {
    const plan = ship.plans.get('tier-1')!
    const hall = plan.spaces.find((space) => space.id === 'tier-1-banquet-hall')!
    const mesh = buildTierMesh(plan)
    const group = mesh.groups.find((entry) => entry.spaceId === hall.id)!
    const xs = hall.footprint.map(([x]) => x)
    const zs = hall.footprint.map(([, z]) => z)
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs))
    // Count courses against the current hall footprint rather than its former length.
    expect(group.seamCount / 2).toBeGreaterThan(span / PLATE_PITCH)
  })
})

/**
 * The depth of an opening, which is the one place on the ship a partition is
 * allowed to have any.
 *
 * The invariant that matters is the repo's own — what stops you is what is drawn.
 * The cheeks live in `plan.walls`, which is what collision reads, and `mesh.ts`
 * raises those very objects rather than recomputing them; so the way to break
 * this is not to draw a cheek in the wrong place but to let one list have a cheek
 * the other does not.
 */
describe('the depth of a doorway', () => {
  it('gives every opening two cheeks, in the list collision reads', () => {
    let doors = 0
    let cheeks = 0
    for (const plan of ship.plans.values()) {
      doors += plan.doorways.length
      const found = new Map<string, number>()
      for (const wall of plan.walls) {
        if (!wall.jambOf) continue
        cheeks++
        found.set(wall.jambOf, (found.get(wall.jambOf) ?? 0) + 1)
      }
      for (const door of plan.doorways) {
        expect(found.get(sealKey(door.a, door.b)), `${door.a}|${door.b} has no cheeks`).toBe(2)
      }
    }
    expect(doors).toBeGreaterThan(0)
    expect(cheeks).toBe(doors * 2)
  })

  it('faces the cheeks at each other, across the opening', () => {
    for (const plan of ship.plans.values()) {
      for (const door of plan.doorways) {
        const dx = door.end[0] - door.start[0]
        const dz = door.end[1] - door.start[1]
        const length = Math.hypot(dx, dz)
        if (length < 0.5) continue
        // The cheek at `start` must look towards `end`, and the one at `end` back
        // towards `start`: they are what you walk between.
        const [first, second] = doorJambs(door)
        const facing = (cheek: { start: Vec2; end: Vec2 }) => {
          const jx = cheek.end[0] - cheek.start[0]
          const jz = cheek.end[1] - cheek.start[1]
          const j = Math.hypot(jx, jz) || 1
          // The quad's normal, as `MeshBuilder.quad` winds it.
          return [(-jz / j) * (dx / length) + (jx / j) * (dz / length)] as const
        }
        expect(facing(first)[0], 'the near cheek looks out of the opening').toBeCloseTo(1, 6)
        expect(facing(second)[0], 'the far cheek looks out of the opening').toBeCloseTo(-1, 6)
      }
    }
  })

  it('keeps the full width of the opening walkable', () => {
    // The cheeks sit at the ends of the gap rather than inside it, so a doorway
    // stays `DOOR_WIDTH` across — the visitor is 0,8 m and a 1,2 m opening is the
    // narrowest the ship derives.
    for (const plan of ship.plans.values()) {
      for (const door of plan.doorways) {
        const [first, second] = doorJambs(door)
        // The two cheeks are wound against each other so they face across the
        // opening, so it is `first.start` to `second.end` that are the same side
        // of the partition. Pairing them the other way measures the diagonal.
        const gap = Math.min(
          Math.hypot(first.start[0] - second.end[0], first.start[1] - second.end[1]),
          Math.hypot(first.end[0] - second.start[0], first.end[1] - second.start[1]),
        )
        expect(gap, `${door.a}|${door.b} was narrowed`).toBeCloseTo(door.width, 6)
        expect(gap).toBeGreaterThan(VISITOR_RADIUS * 2)
      }
    }
  })

  it('runs each cheek across the thickness of the partition, and no further', () => {
    for (const plan of ship.plans.values()) {
      for (const door of plan.doorways) {
        for (const cheek of doorJambs(door)) {
          const run = Math.hypot(cheek.end[0] - cheek.start[0], cheek.end[1] - cheek.start[1])
          expect(run).toBeCloseTo(JAMB_DEPTH, 6)
        }
      }
    }
  })

  it('faces every soffit down at the floor', () => {
    for (const plan of ship.plans.values()) {
      for (const door of plan.doorways) {
        const soffit = doorSoffit(door)
        expect(soffit.length).toBe(4)
        // Counter-clockwise in [x, z], which is what `patch(…, up = false)` turns
        // downward — the only side of a soffit anyone stands on.
        expect(signedArea(soffit)).toBeGreaterThan(0)
        expect(polygonArea(soffit)).toBeCloseTo(door.width * JAMB_DEPTH, 5)
      }
    }
  })

  it('draws each cheek, and stops it at head height', () => {
    // Extruded to the ceiling along with the room's own walls a cheek would brick
    // the opening up, which is the whole reason `jambOf` exists. So this looks for
    // the geometry itself: triangles standing on the cheek's line, and none of
    // them above the door.
    const plan = ship.plans.get('tier-1')!
    // Exclude neighbouring walls and furniture: only the actual jamb faces
    // should be tested against door height, including on tightly packed rooms.
    const mesh = buildTierMesh({
      ...plan,
      walls: plan.walls.filter((wall) => wall.jambOf),
      structures: [],
      columns: new Map(),
    })
    const missing: string[] = []

    // Where an opening runs a wall from one corner to the other — the front of a
    // cell, the ground between two spaces the plan draws no wall between at all —
    // its cheek falls on the corner itself, and the wall that turns there does go
    // to the ceiling, as it must. That wall is collinear with the cheek, so no
    // amount of looking at the geometry tells the two apart: the corner is
    // therefore left to the walls' own invariants.
    const corners = new Set(
      plan.spaces.flatMap((space) =>
        space.footprint.map(([x, z]) => `${x.toFixed(3)}|${z.toFixed(3)}`),
      ),
    )

    for (const door of plan.doorways) {
      for (const cheek of doorJambs(door)) {
        const space = plan.spaces.find(({ id }) => id === door.a)!
        const other = plan.spaces.find(({ id }) => id === door.b)!
        const head = openingHeights({ space, other, tier: plan.tier }).bottom
        const { mid, standing, above } = cheekFaces(mesh, cheek, head)
        const onACorner = corners.has(`${mid[0].toFixed(3)}|${mid[1].toFixed(3)}`)
        if (!standing) missing.push(`${door.a}|${door.b}`)
        if (!onACorner) {
          expect(above, `${door.a}|${door.b} has a cheek past the door`).toBe(0)
        }
      }
    }
    expect(missing, `${missing.length} cheeks are collided with and not drawn`).toEqual([])
  })
})
