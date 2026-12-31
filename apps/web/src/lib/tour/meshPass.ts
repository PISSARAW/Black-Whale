import { type MeshGroup, type Vec3, type Shade } from './meshData'
import { lifted, revealed, LIGHT, FITTING_SIZE, SEA_FRACTION, HORIZON } from './meshLighting'
import { lightOf } from './meshRoomLight'
import { MeshBuilder } from './meshSolids'
import { EPSILON, iterateEdges, structureFootprint, toClockwise, triangulate } from './geometry'
import { ceilingOf, floorOf, type TierPlan } from './blueprint'
import { hex, type Rgb } from './light'
import { appearanceOf } from './roomAppearance'
import {
  type Doorway,
  type Space,
  type Structure,
  type Vec2,
  type WallSegment,
} from '@black-whale/scene-kit/tour/types'

function wallsAndStructures(plan: TierPlan) {
  // Room walls and column faces arrive in the same list, which is the point:
  // the visitor collides with exactly what is drawn here. The faces of a solid
  // standing in a room are in that list too, for the same reason, but they are
  // raised by the structure pass below: extruded to the ceiling like a wall, a
  // bed would be a partition.
  //
  // They are taken exactly as they come, ends included: `wallSegments` hands a
  // room's walls over counter-clockwise and `columnWalls` hands a pillar's faces
  // over clockwise, which is what makes both of them face the hall out of the
  // same builder. Reordering this list would turn a wall inside out.
  const wallsOf = new Map<string, WallSegment[]>()
  for (const wall of plan.walls) {
    // A solid's face is raised by the structure pass and a doorway's cheek by the
    // doorway pass; extruded to the ceiling here, the first would be a partition
    // and the second would wall the opening up.
    if (wall.structureId || wall.jambOf) continue
    const held = wallsOf.get(wall.spaceId)
    if (held) held.push(wall)
    else wallsOf.set(wall.spaceId, [wall])
  }

  const standingIn = new Map<string, Structure[]>()
  for (const structure of plan.structures) {
    const held = standingIn.get(structure.spaceId)
    if (held) held.push(structure)
    else standingIn.set(structure.spaceId, [structure])
  }
  return { wallsOf, standingIn }
}
function openings(plan: TierPlan) {
  // A lintel belongs to one of the two rooms it spans, and either would do: the
  // rooms are adjacent by construction, so a visibility set that holds one
  // holds the other.
  const lintelsOf = new Map<string, Doorway[]>()
  for (const door of plan.doorways) {
    const held = lintelsOf.get(door.a)
    if (held) held.push(door)
    else lintelsOf.set(door.a, [door])
  }

  // The cheeks, taken back out of the collision list rather than recomputed, so
  // the segments drawn are the very objects the visitor is stopped by.
  const jambsOf = new Map<string, WallSegment[]>()
  for (const wall of plan.walls) {
    if (!wall.jambOf) continue
    const held = jambsOf.get(wall.jambOf)
    if (held) held.push(wall)
    else jambsOf.set(wall.jambOf, [wall])
  }
  return { lintelsOf, jambsOf }
}
export function deckPass(plan: TierPlan, options: { reveal?: boolean }) {
  const builder = new MeshBuilder()
  const { tier } = plan
  const reveal = options.reveal ?? false
  const spaces = new Map(plan.spaces.map((space) => [space.id, space]))
  const heightOf = (space: Space) => floorOf(space, tier) + ceilingOf(space, tier)

  const edges: number[] = []
  const seams: number[] = []
  const patterns: number[] = []
  const fittings: number[] = []
  const fittingColors: number[] = []
  const panes: number[] = []
  const paneColors: number[] = []
  // Pulled a hair off the surface so the line is not fighting the polygon it
  // sits on for the same depth value.
  const OFFSET = 0.03
  const horizontal = (a: Vec2, b: Vec2, y: number) => edges.push(a[0], y, a[1], b[0], y, b[1])
  const vertical = (point: Vec2, bottom: number, top: number) =>
    edges.push(point[0], bottom, point[1], point[0], top, point[1])

  /**
   * One fitting: a square hung flat, facing the floor.
   *
   * Wound so the normal comes out downward, because that is the only side of it
   * anyone stands on. The 35 cm `fittingHeight` leaves under the ceiling is what
   * keeps this off the ceiling plane — a quad coplanar with the surface above it
   * would fight for the depth buffer, which is the thing `FrontSide` was brought
   * in to stop.
   */
  const fitting = ([x, y, z]: Vec3, glow: Rgb) => {
    const h = FITTING_SIZE / 2
    const corners: Vec2[] = [
      [x - h, z - h],
      [x + h, z - h],
      [x + h, z + h],
      [x - h, z + h],
    ]
    for (const [a, b, c] of [
      [corners[0], corners[1], corners[2]],
      [corners[0], corners[2], corners[3]],
    ]) {
      fittings.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1])
      for (let vertex = 0; vertex < 3; vertex++) {
        fittingColors.push(glow[0], glow[1], glow[2])
      }
    }
  }

  /**
   * The glass of one window: its long faces, drawn as light rather than as steel.
   *
   * In a buffer of its own, with a material that refuses to be lit — the same
   * reason a lamp has one. A pane run through the Lambert material would take the
   * headlamp like any other surface and come out as a pale rectangle, which is a
   * wall, and the ship has 157 842 m² of those.
   *
   * Its own buffer rather than the fittings', because a fitting's value is
   * settled here and the glass's is not: what is outside is the hour of the
   * voyage. So what is baked is the *relation* between the two bands — the sky
   * at 1, the water at `SEA_FRACTION` — and the hour is a colour on the
   * material. At the drawn state of ch. 380 the product is `WINDOW_GLOW` and
   * `SEA_GLOW` exactly, which is the test.
   *
   * Both long faces, and the outboard one is never seen — you cannot get outside
   * the hull. Cheaper than deciding which side of the glass the room is on.
   *
   * Each face is cut at the horizon and drawn twice: the sky above it and the sea
   * below it — see `SEA_GLOW` and `HORIZON`. A window on this ship looks at water,
   * and the one thing a view of water has that a view of nothing has is a line
   * across it. Where the horizon falls outside the opening — a sill above your eye,
   * a head below it — the cut does not happen and the pane is one value, which is
   * also what you would see.
   *
   * Wound and offset the way `extrudeSolid` winds a solid: `toClockwise`, so each
   * face looks out of the frame, and lifted 2 cm off it so the pane is not fighting
   * the frame it sits in for the same depth value.
   */
  const pane = (structure: Structure, floorY: number) => {
    const outline = toClockwise(structureFootprint(structure))
    const bottom = tier.elevation + structure.base
    const top = bottom + structure.height
    // Clamped into the opening, so a window whose sill is already above the eye
    // is all sky and one whose head is below it is all water, without a band of
    // either being drawn outside the frame it belongs to.
    const horizon = Math.min(Math.max(floorY + HORIZON, bottom), top)
    const edgesOf = [...iterateEdges(outline)]
    const runs = edgesOf.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]))
    const longest = Math.max(...runs)

    for (const [index, [start, end]] of edgesOf.entries()) {
      // The glass, not the reveal of the frame: a window is a thin rectangle laid
      // along its wall, so only the faces that run its length are panes.
      if (runs[index] < longest - EPSILON) continue
      const run = runs[index]
      const nx = -(end[1] - start[1]) / run
      const nz = (end[0] - start[0]) / run
      const a: Vec2 = [start[0] + nx * 0.02, start[1] + nz * 0.02]
      const b: Vec2 = [end[0] + nx * 0.02, end[1] + nz * 0.02]

      const band = (low: number, high: number, share: number) => {
        if (high - low < EPSILON) return
        for (const [p, q, r] of [
          [
            [a, low],
            [b, low],
            [b, high],
          ],
          [
            [a, low],
            [b, high],
            [a, high],
          ],
        ] as [[Vec2, number], [Vec2, number], [Vec2, number]][]) {
          panes.push(p[0][0], p[1], p[0][1], q[0][0], q[1], q[0][1], r[0][0], r[1], r[0][1])
          for (let vertex = 0; vertex < 3; vertex++) {
            paneColors.push(share, share, share)
          }
        }
      }

      band(bottom, horizon, SEA_FRACTION)
      band(horizon, top, 1)
    }
  }
  const { wallsOf, standingIn } = wallsAndStructures(plan)
  const { lintelsOf, jambsOf } = openings(plan)
  const groups: MeshGroup[] = []
  return {
    plan,
    builder,
    tier,
    reveal,
    spaces,
    heightOf,
    edges,
    seams,
    patterns,
    fittings,
    fittingColors,
    panes,
    paneColors,
    OFFSET,
    horizontal,
    vertical,
    fitting,
    pane,
    wallsOf,
    standingIn,
    lintelsOf,
    jambsOf,
    groups,
  }
}
export type DeckPass = ReturnType<typeof deckPass>
export function roomPass(deck: DeckPass, space: Space) {
  const { builder, tier, reveal, heightOf, edges, seams, patterns, fittings, panes, standingIn } =
    deck
  // Everything in this pass hangs off the floor of this room, which is the
  // deck everywhere but the handful of rooms a panel draws a step into.
  const base = floorOf(space, tier)
  const start = builder.positions.length / 3
  const edgeStart = edges.length / 3
  const seamStart = seams.length / 3
  const patternStart = patterns.length / 3
  const fittingStart = fittings.length / 3
  const paneStart = panes.length / 3

  const appearance = appearanceOf(space, tier)
  const floorColour = reveal ? revealed(space.provenance, 0.62) : lifted(hex(appearance.floor))
  const ceilingColour = reveal ? revealed(space.provenance, 0.82) : lifted(hex(appearance.ceiling))
  const top = heightOf(space)
  const indices = triangulate(space.footprint)
  // Every surface of this room is shaded by this one object: the fittings of
  // the room, the corners of the room, and how much light a room the
  // reconstruction invented is allowed to claim.
  const light = lightOf(space, tier, standingIn.get(space.id))
  /**
   * The bake, unless the reveal is on.
   *
   * Under the reveal a surface is not a surface any more, it is a badge: the
   * colour *is* the claim, and a legend read through a light gradient is a
   * legend you have to allow for. So the doctrine view takes the colours flat
   * and exact — which is also what lets it be checked, colour for colour,
   * against the palette the sources page publishes.
   */
  const bake = (shade: Shade): Shade | undefined => (reveal ? undefined : shade)

  /**
   * And the daylight's share, in the two rooms that have any.
   *
   * `undefined` everywhere else and under the reveal, which is what keeps the
   * attribute out of 312 spaces: `MeshBuilder` writes nothing at all when
   * there is no sky to write. One closure per surface kind per room rather
   * than one per vertex — see `RoomLight.skyShare`.
   */
  const sky = reveal
    ? { floor: undefined, ceiling: undefined, wall: undefined }
    : {
        floor: light.skyShare(LIGHT.floor),
        ceiling: light.skyShare(LIGHT.ceiling),
        wall: light.skyShare(LIGHT.wall),
      }
  return {
    space,
    base,
    start,
    edgeStart,
    seamStart,
    patternStart,
    fittingStart,
    paneStart,
    appearance,
    floorColour,
    ceilingColour,
    top,
    indices,
    light,
    bake,
    sky,
  }
}
export type RoomPass = ReturnType<typeof roomPass>
