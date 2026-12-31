import { describe, expect, it } from 'vitest'
import { buildShip, ceilingOf, floorOf } from './blueprint'
import { pointInPolygon } from './geometry'
import { lamplightOf, lampsOf, fittingLampsOf } from './light'
import { buildTierMesh, fittingHeight, type MeshGroup } from './mesh'
import { standsUp } from './mesh.fixtures'

const ship = buildShip()

/** How many triangles of the fittings buffer a room holds. */
const fittingTriangles = (group: MeshGroup): number => group.fittingCount / 3

/**
 * The fittings, which are the visible half of what the bake has been reading off
 * `ceilingLamps` since it landed.
 *
 * The one thing worth guarding here is not the geometry — it is two triangles —
 * but the agreement: a fitting the visitor can see has to be the fitting that is
 * lighting the floor under it. Derive the two heights separately and the ship
 * gets lamps that glow where nothing brightens, and no picture would show it.
 */
describe('the ceiling fittings', () => {
  it('draws fallback fittings on the light grid and leaves modelled fixtures to their room', () => {
    let total = 0
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      for (const group of mesh.groups) {
        const space = plan.spaces.find((entry) => entry.id === group.spaceId)!
        const light = lamplightOf(space, plan.tier)
        const lamps = lampsOf(space.footprint, light)
        const drawn = fittingLampsOf(space.footprint, light)
        // Two triangles, six vertices, one fitting — and nothing else in the
        // buffer, now that the glass has one of its own.
        expect(
          fittingTriangles(group) / 2,
          `${group.spaceId} draws a different number of fittings than it lights by`,
        ).toBe(drawn.length)
        expect(lamps.length, `${group.spaceId} has no light in it`).toBeGreaterThan(0)
        total += drawn.length
      }
      expect(mesh.fittings.length % 18, `${tierId} has a fitting that is not a quad`).toBe(0)
    }
    // Detailed rooms model their own fixtures, while the rest of the ship still
    // carries well over two thousand fallback fittings.
    expect(total).toBeGreaterThan(2000)
  })

  it('hangs each one at the height its own light comes from', () => {
    for (const plan of ship.plans.values()) {
      const mesh = buildTierMesh(plan)
      for (const group of mesh.groups) {
        const space = plan.spaces.find((entry) => entry.id === group.spaceId)!
        const base = floorOf(space, plan.tier)
        const top = base + ceilingOf(space, plan.tier)
        const hang = fittingHeight(base, top)
        // Below the ceiling — a quad coplanar with it would fight for the depth
        // buffer — and above the head of anyone walking under it.
        expect(hang).toBeLessThan(top)
        expect(hang).toBeGreaterThanOrEqual(base + 2)

        const from = group.fittingStart * 3
        const to = (group.fittingStart + group.fittingCount) * 3
        for (let i = from; i < to; i += 9) {
          // Nothing in this buffer stands up any more: the glass left it when
          // its colour stopped being something the bake could settle.
          expect(standsUp(mesh.fittings, i), `${group.spaceId} has glass in its lamps`).toBe(false)
          for (let vertex = 0; vertex < 9; vertex += 3) {
            // Four places, not more: the buffer is `Float32Array`, and 78,65 m
            // comes back out of it as 78,650002.
            expect(
              mesh.fittings[i + vertex + 1],
              `${group.spaceId} hangs a fitting off its own light`,
            ).toBeCloseTo(hang, 4)
          }
        }
      }
    }
  })

  it('faces every fitting at the floor', () => {
    let checked = 0
    for (const plan of ship.plans.values()) {
      const f = buildTierMesh(plan).fittings
      for (let i = 0; i < f.length; i += 9) {
        // The winding has to give a downward normal: the only side of a lamp
        // anyone is ever on is underneath it.
        const ux = f[i + 3] - f[i]
        const uz = f[i + 5] - f[i + 2]
        const vx = f[i + 6] - f[i]
        const vz = f[i + 8] - f[i + 2]
        // For a flat quad, u × v is (0, uz·vx − ux·vz, 0) — the negative of the
        // plan-view cross product, which is why a counter-clockwise square in
        // [x, z] comes out facing *down*. See `MeshBuilder.quad`.
        expect(uz * vx - ux * vz).toBeLessThan(0)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(4000)
  })

  it('sits each one inside the room that hangs it', () => {
    const plan = ship.plans.get('tier-1')!
    const mesh = buildTierMesh(plan)
    for (const group of mesh.groups) {
      const space = plan.spaces.find((entry) => entry.id === group.spaceId)!
      for (const [x, z] of lampsOf(space.footprint, lamplightOf(space, plan.tier))) {
        expect(
          pointInPolygon([x, z], space.footprint),
          `${group.spaceId} hangs a fitting outside itself`,
        ).toBe(true)
      }
    }
  })

  it('burns above white, so a fitting reads as a source and not a pale square', () => {
    const mesh = buildTierMesh(ship.plans.get('tier-1')!)
    expect(mesh.fittingColors.length).toBe(mesh.fittings.length)
    // The brightest fitting on the deck is over 1 — nothing else in the ship's
    // buffers is, and that is what makes it clip while the steel around it does
    // not. A vertex attribute is a float and carries it; the albedos, which are
    // checked for the 0…1 range elsewhere, are a different buffer.
    expect(Math.max(...mesh.fittingColors)).toBeGreaterThan(1)
  })

  it('burns each room’s lamps at what that room’s lamps are worth', () => {
    const plan = ship.plans.get('tier-1')!
    const mesh = buildTierMesh(plan)
    let invented = 0

    for (const group of mesh.groups) {
      const space = plan.spaces.find((entry) => entry.id === group.spaceId)!
      // Room by room rather than deck by deck, which is the whole change: the
      // lamps of a Tier 1 corridor and of the King’s living room are no longer
      // the same lamp, so a brightest-on-the-deck comparison would be measuring
      // the categories against each other rather than the provenances.
      let brightest = 0
      const from = group.fittingStart * 3
      const to = (group.fittingStart + group.fittingCount) * 3
      for (let i = from; i < to; i += 9) {
        // A pane is in this buffer too and is not a lamp: it burns the sky.
        if (standsUp(mesh.fittings, i)) continue
        for (let channel = i; channel < i + 9; channel++) {
          brightest = Math.max(brightest, mesh.fittingColors[channel])
        }
      }
      if (!brightest) continue

      const full = Math.max(...lamplightOf(space, plan.tier).glow)
      // At exactly the strength the bake used — provenance no longer docks the
      // lamps (see `LIGHT.inferredFill`), so an invented corridor's fitting
      // burns like its deck's, and the lamp and the light cannot drift apart.
      expect(brightest / full, `${group.spaceId} draws a lamp it is not lit by`).toBeCloseTo(1, 5)
      if (space.provenance === 'inferred') invented++
    }

    expect(invented, 'no invented room on Tier 1').toBeGreaterThan(0)
  })

  it('draws none of them under the reveal', () => {
    // The doctrine view asks every surface what it is worth as evidence, and a
    // quad drawn as a light answers nothing: the fittings are derived, like the
    // columns, and they belong to the walk rather than to the sources.
    for (const [tierId, plan] of ship.plans) {
      const normal = buildTierMesh(plan).fittings.length
      const allFixturesModelled = plan.spaces.every(
        (space) => lamplightOf(space, plan.tier).modelled,
      )
      expect(normal > 0 || allFixturesModelled, `${tierId} lights nothing`).toBe(true)
      expect(
        buildTierMesh(plan, { reveal: true }).fittings.length,
        `${tierId} lights the doctrine`,
      ).toBe(0)
    }
  })

  it('cuts the fittings into the same rooms as the geometry', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      let vertices = 0
      for (const group of mesh.groups) {
        expect(group.fittingStart, `${group.spaceId} fittings are out of order`).toBe(vertices)
        vertices += group.fittingCount
      }
      expect(vertices, `${tierId} has a fitting belonging to no room`).toBe(
        mesh.fittings.length / 3,
      )
    }
  })

  /**
   * The glass, in its own buffer and in two rooms out of 314. What is worth
   * guarding is the cost of the split: every other room has to pay nothing at
   * all for a window it does not have.
   */
  it('leaves the glass buffer empty in every room without a window', () => {
    let glazed = 0
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      let vertices = 0
      for (const group of mesh.groups) {
        expect(group.paneStart, `${group.spaceId} glass is out of order`).toBe(vertices)
        vertices += group.paneCount
        const space = plan.spaces.find((entry) => entry.id === group.spaceId)!
        const hasWindow = plan.structures.some(
          (entry) => entry.spaceId === space.id && entry.kind === 'window',
        )
        if (hasWindow) glazed++
        else expect(group.paneCount, `${group.spaceId} draws glass it has no window for`).toBe(0)
      }
      expect(vertices, `${tierId} has glass belonging to no room`).toBe(mesh.panes.length / 3)
      // One value per vertex, written to three channels: the relation, not a colour.
      expect(mesh.paneColors.length).toBe(mesh.panes.length)
    }
    // The observation deck and Marayam's dining room have panel-sourced glazing.
    // The large rectangle behind Nasubi remains the battle painting on pp. 29–30.
    expect(glazed).toBe(2)
  })
})
