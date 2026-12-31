import { describe, expect, it } from 'vitest'
import { buildShip, floorOf } from './blueprint'
import { structureFootprint } from './geometry'
import {
  HORIZON,
  SEA_FRACTION,
  SEA_GLOW,
  WINDOW_GLOW,
  WINDOW_REACH,
  WINDOW_SAMPLE,
  buildTierMesh,
  windowSources,
  type MeshGroup,
  type TierMesh,
} from './mesh'
import { REFERENCE_HOUR, skyOf } from './sky'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { standsUp } from './mesh.fixtures'

const ship = buildShip()

/**
 * The panel-sourced windows where the outside exists.
 *
 * Every other source on board is a filament on a ceiling grid, derived. These are
 * declared: `kind: 'window'` in `blueprint.json`, on the structure a panel draws.
 * So what is worth guarding is what the kind buys — that the pane is drawn as a
 * light and not as lacquer, that it is drawn where the light is computed from, and
 * that being the exception costs every other room nothing.
 */
describe('the ship windows', () => {
  const windows = ship.structures.filter((entry) => entry.kind === 'window')

  /** The room a window stands in, and the deck that room is on. */
  const roomOf = (structure: Structure) => {
    for (const plan of ship.plans.values()) {
      const space = plan.spaces.find((entry) => entry.id === structure.spaceId)
      if (space) return { plan, space }
    }
    throw new Error(`${structure.id} stands in no room`)
  }

  it('types every panel-sourced opening', () => {
    expect(windows.map((entry) => entry.id).sort()).toEqual([
      'tier-1-royal-residential-sector-room-1013-dining-glazed-panels',
      'tier-3-observation-deck-window',
    ])
    for (const entry of windows) {
      expect(entry.provenance, `${entry.id} is not drawn`).toBe('panel')
      // Hung off the floor and substantial: these are bays, not portholes.
      expect(entry.base).toBeGreaterThan(0)
      expect(entry.height).toBeGreaterThan(1.5)
    }
  })

  it('samples the pane along its length, at the height of the glass', () => {
    for (const structure of windows) {
      const { plan } = roomOf(structure)
      const sources = windowSources(structure, plan.tier.elevation)
      const span = Math.max(...structure.size)
      // A point source at the middle of 36 m of glass would light the centre of
      // the observation deck and leave both ends of the same window dark.
      expect(sources.length, `${structure.id} is lit by too few sources`).toBe(
        Math.round(span / WINDOW_SAMPLE),
      )
      const y = plan.tier.elevation + structure.base + structure.height / 2
      for (const source of sources) expect(source[1]).toBeCloseTo(y, 6)

      if (sources.length > 1) {
        // Long panes spread their samples rather than piling them at one end.
        const spread = Math.hypot(
          sources[0][0] - sources[sources.length - 1][0],
          sources[0][2] - sources[sources.length - 1][2],
        )
        expect(spread).toBeGreaterThan(span * 0.7)
        expect(spread).toBeLessThan(span)
      }
    }
  })

  it('draws the glass in a buffer of its own, in two bands relative to the sky', () => {
    for (const structure of windows) {
      const { plan, space } = roomOf(structure)
      const mesh = buildTierMesh(plan)
      const group = mesh.groups.find((entry) => entry.spaceId === space.id)!
      const bottom = plan.tier.elevation + structure.base
      const top = bottom + structure.height

      const horizon = floorOf(space, plan.tier) + HORIZON
      expect(horizon, `${structure.id} has its horizon outside the glass`).toBeGreaterThan(bottom)
      expect(horizon).toBeLessThan(top)

      const from = group.paneStart * 3
      const to = (group.paneStart + group.paneCount) * 3
      let panes = 0
      for (let i = from; i < to; i += 9) {
        // Every triangle in this buffer is glass, and glass stands up.
        expect(standsUp(mesh.panes, i), `${structure.id} lays a pane flat`).toBe(true)
        panes++
        let above = 0
        for (let vertex = 0; vertex < 9; vertex += 3) {
          const y = mesh.panes[i + vertex + 1]
          // The blueprint's own height for the opening, or the cut across it: a
          // pane is not hung from the ceiling grid and must not be moved to it,
          // and nothing but the horizon may divide it.
          expect(
            Math.min(Math.abs(y - bottom), Math.abs(y - horizon), Math.abs(y - top)),
          ).toBeLessThan(1e-4)
          if (y > horizon + 1e-4) above++
        }
        // What is baked is the relation between the two bands and not their
        // value: a triangle is wholly on one side of the cut or the other, and
        // it takes the share of the side it is on — the cloud gets all the sky
        // there is, the water gets 45 % of it, at whatever hour the material's
        // own colour says it is.
        const share = above > 0 ? 1 : SEA_FRACTION
        for (let channel = 0; channel < 3; channel++) {
          // Six places: the buffer is `Float32Array`, so 0,45 comes back 0,4500000.
          expect(mesh.paneColors[i + channel]).toBeCloseTo(share, 6)
        }

        // And at the drawn state of ch. 380 the product is the walk exactly as
        // it was rendered before the hour existed — which is the whole licence
        // for the other six rows of the table.
        const band = above > 0 ? WINDOW_GLOW : SEA_GLOW
        const drawn = skyOf(REFERENCE_HOUR).glow
        for (let channel = 0; channel < 3; channel++) {
          expect(mesh.paneColors[i + channel] * drawn[channel]).toBeCloseTo(band[channel], 6)
        }
        expect(band[2], 'the sky of the Dark Continent is not warm').toBeGreaterThan(band[0])
        if (above > 0) expect(band[2], 'the sky does not burn above white').toBeGreaterThan(1)
        // The sea is bright against the steel of the room and dark against the
        // cloud over it, which is the whole reason there is a line to see.
        else expect(band[2], 'the water burns like the sky').toBeLessThan(1)
      }
      // Two faces of glass, two bands each, two triangles a band. The outboard
      // face is never seen, and deciding which that is costs more than drawing it.
      expect(panes, `${structure.id} draws no glass`).toBe(8)
    }
  })

  it('puts the sea under the horizon and keeps it the colour of the sky', () => {
    // The water is the sky reflected off something that swallows most of it, so
    // the hue is the sky's — the ratios hold to a rounding error — and only the
    // value falls. A sea drawn in its own colour would be a green rectangle in
    // the one part of the ship that is not the ship.
    for (let channel = 0; channel < 3; channel++) {
      expect(SEA_GLOW[channel]).toBeLessThan(WINDOW_GLOW[channel])
      expect(SEA_GLOW[channel] / WINDOW_GLOW[channel]).toBeCloseTo(SEA_GLOW[2] / WINDOW_GLOW[2], 6)
    }
    // Below white, where the sky is above it: the line across the glass is the
    // difference between the two, and it is the whole feature.
    expect(Math.max(...SEA_GLOW)).toBeLessThan(1)
    expect(Math.max(...WINDOW_GLOW)).toBeGreaterThan(1)

    // The horizon meets the pane at the eye and nowhere else, so it is the walk's
    // own eye height. `TourScene` holds the other copy of this number.
    expect(HORIZON).toBe(1.7)

    // And it falls inside both openings, which is what makes them views rather
    // than lamps: a sill above the eye would draw all sky, a head below it all
    // water, and the blueprint puts neither window there.
    for (const structure of windows) {
      const { plan, space } = roomOf(structure)
      const sill = plan.tier.elevation + structure.base
      const horizon = floorOf(space, plan.tier) + HORIZON
      expect(horizon, `${structure.id} sees no water`).toBeGreaterThan(sill)
      expect(horizon, `${structure.id} sees no sky`).toBeLessThan(sill + structure.height)
    }
  })

  it('faces each pane out of the frame it sits in', () => {
    for (const structure of windows) {
      const { plan, space } = roomOf(structure)
      const mesh = buildTierMesh(plan)
      const group = mesh.groups.find((entry) => entry.spaceId === space.id)!
      const from = group.paneStart * 3
      const to = (group.paneStart + group.paneCount) * 3

      for (let i = from; i < to; i += 9) {
        const ax = mesh.panes[i]
        const az = mesh.panes[i + 2]
        const u = [
          mesh.panes[i + 3] - ax,
          mesh.panes[i + 4] - mesh.panes[i + 1],
          mesh.panes[i + 5] - az,
        ]
        const v = [
          mesh.panes[i + 6] - ax,
          mesh.panes[i + 7] - mesh.panes[i + 1],
          mesh.panes[i + 8] - az,
        ]
        const normal = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ]
        const length = Math.hypot(...normal)
        expect(length).toBeGreaterThan(0)
        // Vertical glass: whichever way it looks, it does not look up or down.
        expect(Math.abs(normal[1]) / length).toBeLessThan(1e-6)
        // And it looks away from the frame's own centre — the material is drawn
        // `FrontSide`, so a pane wound the other way is not a dark pane, it is a
        // missing one.
        const out = normal[0] * (ax - structure.at[0]) + normal[2] * (az - structure.at[1])
        expect(out, `${structure.id} draws its glass inside out`).toBeGreaterThan(0)
      }
    }
  })

  /**
   * The pool, which since chantier D is an attribute rather than a colour.
   *
   * The point of the split is that the bake stops carrying the daylight at all:
   * the colours of a room with a window and of the same room with the window
   * called a canvas are now *identical*, and the whole difference between them
   * lives in `skies`. That is what makes the bake deterministic at every hour —
   * midnight and noon are the same buffer — and it is what the shader puts back
   * with `colour × (1 + aSky × lift)`.
   */
  it('takes the daylight out of the colours and puts it in the sky share', () => {
    for (const structure of windows) {
      const { plan, space } = roomOf(structure)
      const blinded = {
        ...plan,
        structures: plan.structures.map((entry) =>
          entry.id === structure.id ? { ...entry, kind: 'painting' as const } : entry,
        ),
      }
      const lit = buildTierMesh(plan)
      const dark = buildTierMesh(blinded)
      const room = lit.groups.find((entry) => entry.spaceId === space.id)!

      // Everything but the solid itself, which is drawn in the colour of its
      // own kind and is a different colour once it is called a canvas. The
      // light on every other surface of the room has to be identical, bit for
      // bit: the two bakes ran the same arithmetic and the window is no longer
      // part of it.
      const outline = structureFootprint(structure)
      const xs = outline.map((corner) => corner[0])
      const zs = outline.map((corner) => corner[1])
      const inFrame = (x: number, z: number) =>
        x > Math.min(...xs) - 0.1 &&
        x < Math.max(...xs) + 0.1 &&
        z > Math.min(...zs) - 0.1 &&
        z < Math.max(...zs) + 0.1

      let compared = 0
      for (let i = room.start; i < room.start + room.count; i++) {
        if (inFrame(lit.positions[i * 3], lit.positions[i * 3 + 2])) continue
        compared++
        for (let channel = 0; channel < 3; channel++) {
          expect(
            lit.colors[i * 3 + channel],
            `${space.id} still bakes the sky into its colour`,
          ).toBe(dark.colors[i * 3 + channel])
        }
      }
      expect(compared, `${space.id} compared nothing`).toBeGreaterThan(100)

      // And the daylight is all still there, in the attribute, on the surfaces
      // the pane actually reaches.
      let reached = 0
      let strongest = 0
      for (let i = room.start; i < room.start + room.count; i++) {
        expect(lit.skies[i], `${space.id} has a share that is not a number`).toBeGreaterThanOrEqual(
          0,
        )
        if (lit.skies[i] > 1e-6) reached++
        strongest = Math.max(strongest, lit.skies[i])
      }
      expect(reached, `${space.id} takes no daylight at all`).toBeGreaterThan(0)
      // Felt walking in, rather than a rounding error: the sky lifts the
      // brightest of its surfaces by a good few per cent.
      expect(strongest, `${space.id} takes daylight nobody could see`).toBeGreaterThan(0.05)
    }
  })

  it('writes no sky share anywhere but the two rooms with a window', () => {
    for (const [tierId, plan] of ship.plans) {
      const mesh = buildTierMesh(plan)
      const glazed = new Set(
        plan.structures.filter((entry) => entry.kind === 'window').map((entry) => entry.spaceId),
      )
      if (!glazed.size) {
        // Three decks of five have no opening: no attribute is made at all.
        expect(mesh.skies.length, `${tierId} carries a sky it has no window for`).toBe(0)
        continue
      }
      // Where it exists it lines up with the positions, because a room is a draw
      // range into the deck's buffers and an attribute has to agree with them.
      expect(mesh.skies.length).toBe(mesh.positions.length / 3)
      for (const group of mesh.groups) {
        if (glazed.has(group.spaceId)) continue
        for (let i = group.start; i < group.start + group.count; i++) {
          expect(mesh.skies[i], `${group.spaceId} takes daylight through a bulkhead`).toBe(0)
        }
      }
    }
  })

  /** The reveal is a repaint, and a repaint has no light in it to share. */
  it('writes no sky share under the reveal', () => {
    for (const structure of windows) {
      const { plan } = roomOf(structure)
      expect(buildTierMesh(plan, { reveal: true }).skies.length).toBe(0)
    }
  })

  it('lights the room it stands in, and only that room', () => {
    for (const structure of windows) {
      const { plan, space } = roomOf(structure)
      // The same deck with the glass called a canvas, which is what the two of
      // them were until now: same geometry, same collision, no daylight.
      const blinded = {
        ...plan,
        structures: plan.structures.map((entry) =>
          entry.id === structure.id ? { ...entry, kind: 'painting' as const } : entry,
        ),
      }
      const lit = buildTierMesh(plan)
      const dark = buildTierMesh(blinded)

      const mean = (mesh: TierMesh, group: MeshGroup) => {
        let total = 0
        const from = group.start * 3
        const to = (group.start + group.count) * 3
        for (let i = from; i < to; i++) total += mesh.colors[i]
        return total / (to - from)
      }

      for (const group of lit.groups) {
        const other = dark.groups.find((entry) => entry.spaceId === group.spaceId)!
        expect(group.count, `${group.spaceId} changed shape`).toBe(other.count)
        if (group.spaceId === space.id) continue
        // Every other room on the deck is lit exactly as it was: the window is a
        // source in its own room and nowhere else, which is what `WINDOW_REACH`
        // says and what keeps this affordable at 314 rooms.
        expect(mean(lit, group), `${group.spaceId} took light from another room`).toBeCloseTo(
          mean(dark, group),
          10,
        )
      }

      // And the room itself is brighter for having a window in it — which since
      // chantier D is a claim about the share rather than about the colours,
      // the colours of the two being identical by construction. What the shader
      // multiplies back is `1 + aSky`, so the mean of that is the lift.
      const room = lit.groups.find((entry) => entry.spaceId === space.id)!
      let lift = 0
      for (let i = room.start; i < room.start + room.count; i++) lift += lit.skies[i]
      lift = 1 + lift / room.count
      // Not a rounding error: the daylight is meant to be felt walking in.
      expect(lift, `${space.id} is no brighter for having a window in it`).toBeGreaterThan(1.01)
    }
  })

  it('throws further than a lamp, because the opening is not a lamp', () => {
    // 6 m of glass over the observation deck stopping at a fitting's 9 m would
    // read as a lamp hung against the window rather than as the sky behind it.
    expect(WINDOW_REACH).toBeGreaterThan(9)
  })
})
