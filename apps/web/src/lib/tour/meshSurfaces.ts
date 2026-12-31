import { lifted, BLIND_COLOUR, revealed } from './meshLighting'
import { extrudeSolid } from './meshSolids'
import { type DeckPass, type RoomPass } from './meshPass'
import { runsAlong } from './meshSeals'
import { COLUMN_HALF_WIDTH, EPSILON, iterateEdges, lanternRect, plateSeams } from './geometry'
import { floorOf } from './blueprint'
import { hex, lamplightOf, fittingLampsOf, type Rgb } from './light'
import { floorPatternOf } from './floorPattern'
import { fittingHeight } from './fittingHeight'
import { type Vec2 } from '@black-whale/scene-kit/tour/types'

export function* floorAndCeiling(deck: DeckPass, room: RoomPass) {
  const { builder } = deck
  const { space, base, floorColour, ceilingColour, top, indices, light, bake, sky } = room
  for (let i = 0; i < indices.length; i += 3) {
    yield
    const a = space.footprint[indices[i]]
    const b = space.footprint[indices[i + 1]]
    const c = space.footprint[indices[i + 2]]

    // Floor faces up, ceiling faces down: the winding is simply reversed.
    builder.patch(
      [a, b, c],
      { y: base, up: true },
      { colour: floorColour, shade: bake(light.floor), sky: sky.floor },
    )
    // A lantern has its own ceiling pass; the quay has open sky.
    if (space.lantern || space.openAir) continue
    builder.patch(
      [a, b, c],
      // Left whole: see `PATCH` for why a lattice up here buys nothing.
      { y: top, up: false, spacing: Infinity },
      { colour: ceilingColour, shade: bake(light.ceiling), sky: sky.ceiling },
    )
  }
}
export function lantern(deck: DeckPass, room: RoomPass) {
  const { builder, OFFSET, horizontal } = deck
  const { space, ceilingColour, top, light, bake, sky } = room
  /**
   * The lantern: the ceiling cut open over the middle of the room and lifted.
   *
   * The border stays where the ceiling was, the panel goes up by its rise, and
   * the four sides between them are the whole point — they are what the eye
   * measures the room against from underneath. Drawn here rather than derived
   * as a solid because it is a *void*: nothing is added to the collision list,
   * and a visitor walks under it exactly as they walked under a flat ceiling.
   */
  if (space.lantern) {
    const shade = bake(light.ceiling)
    const xs = space.footprint.map((corner) => corner[0])
    const zs = space.footprint.map((corner) => corner[1])
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)]
    const [z0, z1] = [Math.min(...zs), Math.max(...zs)]
    const rect = lanternRect(space.lantern)
    const [lx0, lz0] = rect[0]
    const [lx1, lz1] = rect[2]
    const panelTop = top + space.lantern.rise

    const band = (a: Vec2, c: Vec2, y: number) => {
      if (Math.abs(c[0] - a[0]) < EPSILON || Math.abs(c[1] - a[1]) < EPSILON) return
      const b: Vec2 = [c[0], a[1]]
      const d: Vec2 = [a[0], c[1]]
      builder.patch(
        [a, b, c],
        { y, up: false, spacing: Infinity },
        { colour: ceilingColour, shade, sky: sky.ceiling },
      )
      builder.patch(
        [a, c, d],
        { y, up: false, spacing: Infinity },
        { colour: ceilingColour, shade, sky: sky.ceiling },
      )
    }
    band([x0, z0], [x1, lz0], top)
    band([x0, lz1], [x1, z1], top)
    band([x0, lz0], [lx0, lz1], top)
    band([lx1, lz0], [x1, lz1], top)
    band([lx0, lz0], [lx1, lz1], panelTop)

    // Wound like a room's walls rather than like a column's: the sides of a
    // coffer are seen from inside it.
    for (const [start, end] of iterateEdges(rect)) {
      builder.quad(
        [start, end],
        { bottom: top, top: panelTop },
        { colour: ceilingColour, shade, sky: sky.ceiling },
      )
      horizontal(start, end, top + OFFSET)
      horizontal(start, end, panelTop - OFFSET)
    }
  }
}
export function floorLines(deck: DeckPass, room: RoomPass) {
  const { edges, seams, patterns, OFFSET } = deck
  const { space, base } = room
  // A panel-shown finish replaces the generic deck plating in the handful of
  // rooms where the audit names one. The royal inlay takes the architectural
  // gold line; tile, boards and radial joints stay in the subdued seam line.
  const pattern = floorPatternOf(space)
  const floorLines = pattern?.segments ?? plateSeams(space.footprint)
  const floorBuffer = pattern ? (pattern.style === 'inlay' ? edges : patterns) : seams
  for (const [from, to] of floorLines) {
    floorBuffer.push(from[0], base + OFFSET, from[1], to[0], base + OFFSET, to[1])
  }
}
export function* fixtures(deck: DeckPass, room: RoomPass) {
  const { tier, reveal, fitting, pane, standingIn } = deck
  const { space, base, top } = room
  /**
   * The fittings, which the bake has been reading off the same grid all along
   * and which nothing has drawn until now.
   *
   * A lit room with no visible lamp is a box that happens to be bright: the
   * pool on the floor says *that* there is light and never *where from*, and
   * the eye has nothing to measure the room against. Two triangles a fitting
   * fixes that, and it is the cheapest thing on this list by a long way — 2 489
   * fittings on the whole ship, 4 978 triangles against the 341 035 it already
   * draws, and one more draw call per room.
   *
   * How many of them a deck gets is now the plainest statement the walk makes
   * about the ship: 662 over Tier 1 and 83 over Tier 5, off nothing but the
   * elevation the blueprint gives and what the rooms are for.
   *
   * Not under the reveal, for the reason the bake is not: there, every surface
   * has to say what it is worth as evidence, and a quad drawn as a light says
   * nothing about the sources. The fittings are derived — the plans no more draw
   * a lamp than they draw a pillar — so they belong to the walk, not the
   * doctrine.
   */
  if (!reveal && !space.openAir) {
    // The room's own lamp, not the ship's: a fitting is drawn in the colour and
    // at the strength the bake under it was computed from, so the row of lamps
    // over a Tier 1 corridor is visibly a warmer and closer row than the one
    // over the same corridor five decks down. Draw one glow for all of them and
    // the class system would be in the floor and denied by the ceiling.
    const lamplight = lamplightOf(space, tier)
    const hang = fittingHeight(base, top, lamplight.drop)
    const glow: Rgb = lamplight.glow
    for (const [x, z] of fittingLampsOf(space.footprint, lamplight)) fitting([x, hang, z], glow)

    // And the sky, in the two rooms that have any: a buffer of its own,
    // because a fitting burns at a value this bake settles and the glass burns
    // at the hour of the voyage, which it does not.
    for (const structure of standingIn.get(space.id) ?? []) {
      yield
      if (structure.kind === 'window') pane(structure, floorOf(space, tier))
    }
  }
}
export function* walls(deck: DeckPass, room: RoomPass) {
  const { plan, builder, reveal, OFFSET, horizontal, wallsOf } = deck
  const { space, base, appearance, top, light, bake, sky } = room
  for (const wall of wallsOf.get(space.id) ?? []) {
    yield
    // Under the reveal a wall says one of two things: what the room is worth
    // as evidence, or — where the blueprint declared it blind — that the walk
    // shut it on purpose, which is a claim about the ship in its own right.
    const declaredBlind = reveal && plan.blind.some((seal) => runsAlong(wall, seal))
    const wallColour = declaredBlind
      ? BLIND_COLOUR
      : reveal
        ? revealed(space.provenance, 0.45)
        : lifted(hex(appearance.wall))
    // The badge takes the baked light like any other albedo: the reveal is a
    // change of what the surfaces mean, not of how the room is lit, and a
    // doctrine painted in flat colour would lose the very corners and creases
    // that let you see which surface you are being shown.
    //
    // `run` is how far along the wall a point is from the nearer end of it, so
    // a corner and a door jamb both darken.
    const run = Math.hypot(wall.end[0] - wall.start[0], wall.end[1] - wall.start[1])
    builder.quad(
      [wall.start, wall.end],
      { bottom: base, top },
      {
        colour: wallColour,
        shade: bake(
          light.wall(base, top, (x, z) => {
            const along = Math.hypot(x - wall.start[0], z - wall.start[1])
            return Math.min(along, run - along)
          }),
        ),
        sky: sky.wall,
      },
    )
    horizontal(wall.start, wall.end, base + OFFSET)
    horizontal(wall.start, wall.end, top - OFFSET)
  }
}
export function columns(deck: DeckPass, room: RoomPass) {
  const { plan, builder, reveal, vertical } = deck
  const { space, base, appearance, top, light, bake, sky } = room
  // Columns get a cap so you are not looking up an open shaft, and a brighter
  // face than the walls so they read as structure at a distance.
  const colour = reveal ? revealed(space.provenance, 0.3) : lifted(hex(appearance.column))
  const h = COLUMN_HALF_WIDTH
  for (const centre of plan.columns.get(space.id) ?? []) {
    const corners: Vec2[] = [
      [centre[0] - h, centre[1] - h],
      [centre[0] + h, centre[1] - h],
      [centre[0] + h, centre[1] + h],
      [centre[0] - h, centre[1] + h],
    ]
    const cap = bake(light.ceiling)
    builder.patch(
      [corners[0], corners[1], corners[2]],
      { y: top, up: false },
      { colour, shade: cap, sky: sky.ceiling },
    )
    builder.patch(
      [corners[0], corners[2], corners[3]],
      { y: top, up: false },
      { colour, shade: cap, sky: sky.ceiling },
    )
    // A column's faces are in the wall list, so they are drawn by the pass
    // above; what is left is the cap and the arrises.
    for (const corner of corners) vertical(corner, base, top)
  }
}
export function* solids(deck: DeckPass, room: RoomPass) {
  const { builder, tier, edges, standingIn } = deck
  const { space, light, sky } = room
  // What stands in the room. Its sides are already in `plan.walls`, so this
  // only has to raise them: the same outline, extruded to its own height and
  // capped, and never taller than the room it stands in.
  for (const structure of standingIn.get(space.id) ?? []) {
    yield
    extrudeSolid({ builder, edges }, structure, {
      room: space,
      tier,
      light,
      sky: { sides: sky.wall, facing: sky.floor },
    })
  }
}
