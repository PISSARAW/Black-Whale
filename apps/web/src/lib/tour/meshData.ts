/**
 * One room's stretch of the deck's buffers.
 *
 * The deck is still extruded into a single pair of typed arrays — one upload,
 * one material — but it is no longer a single indivisible thing to draw. Each
 * room's triangles are contiguous, so the renderer can hand the same buffer to
 * one mesh per room with its own draw range and its own bounding sphere, and
 * then draw only the rooms `$lib/tour/visibility` names. Without this the whole
 * of Tier 1 is rasterised from inside a broom cupboard.
 *
 * `start` and `count` are in vertices, `edgeStart` and `edgeCount` in
 * line-segment endpoints: both index the arrays in units of three floats.
 */
export interface MeshGroup {
  spaceId: string
  start: number
  count: number
  edgeStart: number
  edgeCount: number
  /** The room's stretch of the plating, in line-segment endpoints. */
  seamStart: number
  seamCount: number
  /** The room's audited tile, board or radial joints. */
  patternStart: number
  patternCount: number
  /** The room's stretch of the ceiling fittings, in vertices. */
  fittingStart: number
  fittingCount: number
  /**
   * And of the window glass, which is zero for 312 of the 314 spaces.
   *
   * Its own range rather than more of the fittings' because the glass is the one
   * surface on the deck whose colour is not settled at bake time: it is the hour
   * of the voyage, and the hour changes with the event the walk projects. See
   * `panes`.
   */
  paneStart: number
  paneCount: number
  /** The room's own bounding sphere, so the renderer never scans the buffer. */
  centre: readonly [number, number, number]
  radius: number
}

export interface TierMesh {
  positions: Float32Array
  normals: Float32Array
  colors: Float32Array
  /** Share of the structural steel sheen, aligned one value per vertex. */
  sheens: Float32Array
  /**
   * Line-segment pairs tracing where surfaces meet: the foot and head of every
   * wall, and the arrises of every column.
   *
   * Unlit steel under flat light reads as one continuous smear — a wall twelve
   * metres off is the same value as the floor in front of it. Drawing the edges
   * is what makes the room legible, and it is the same gold outline the deck
   * plans are drawn in.
   */
  edges: Float32Array
  /**
   * The seams between the deck plates, as line-segment pairs.
   *
   * Its own buffer rather than more entries in `edges`, because it is not the
   * gold outline of the plans: it is riveted steel, and it is drawn in the dim
   * material `TourScene` gives it. See `PLATE_PITCH` in `geometry.ts` for why a
   * bare floor needs it at all.
   */
  seams: Float32Array
  /** Attested floor joints, brighter than the generic deck plating. */
  patterns: Float32Array
  /**
   * The ceiling fittings, as downward-facing quads.
   *
   * Its own buffer and its own material, for the reason the plating has one: it
   * is not steel, and it must not take the light. A fitting is the one surface on
   * the deck that *is* a light, and `MeshLambertMaterial` has no per-vertex way
   * to say so — an emissive is a uniform, not an attribute. So these go up in a
   * `MeshBasicMaterial` whose colour sits above 1 and let the filmic curve roll
   * it off, which is what a lamp looks like and what no lit quad can imitate.
   */
  fittings: Float32Array
  /**
   * What each fitting burns at, per vertex.
   *
   * Above 1 on purpose — see `LAMP_PEAK` — and per vertex rather than a
   * uniform on the material because the glow is the room's, not the deck's:
   * the row of lamps over a Tier 1 corridor is a warmer, harder row than the
   * one five decks down, and a fitting must burn at exactly the strength the
   * pool under it was computed from, or the lamp and its light drift apart.
   */
  fittingColors: Float32Array
  /**
   * The glass of the two windows, in its own buffer.
   *
   * It used to be in `fittings`, which was right as long as the only question
   * that buffer answered was *which surfaces are sources*. It is not right once
   * the sky has an hour: a fitting burns at a value the bake settled — the
   * room's own filament, dimmed by what an invented room may claim — and the
   * glass burns at whatever is outside it, which is a fact about the voyage
   * clock and not about the deck. Two claims, two buffers, and the one that
   * changes is the small one: a few dozen triangles in two rooms.
   */
  panes: Float32Array
  /**
   * What each pane vertex is worth **relative to the sky**: 1 above the horizon,
   * `SEA_FRACTION` below it.
   *
   * Relative and not absolute, which is the whole of chantier C. The material's
   * own colour carries the hour — `skyOf(...).glow` — and this carries the one
   * thing about the glass the hour does not change: that the water gives back
   * 45 % of whatever the sky is doing. So the bake stays pure and deterministic,
   * midnight and noon are the same buffer, and changing the hour is one
   * `material.color.set` rather than a rebuild of the deck.
   */
  paneColors: Float32Array
  /**
   * The daylight's share of each vertex's light, on the two decks that have an
   * opening — and empty on the other three.
   *
   * The pool a window throws used to be summed into `colors` with the
   * lamplight, which made it indissociable at run time: one number, and no way
   * to say that half of it comes from a sky whose hour the walk now knows. This
   * is that half, lifted out — see `RoomLight.skyShare` for the algebra, which
   * is exact rather than approximate: at the drawn state of ch. 380 the shader
   * puts back precisely what the bake used to write.
   *
   * Full deck length where it exists, because a room is a draw range into the
   * deck's buffers and an attribute has to line up with the positions it goes
   * with. Bound in the two rooms that read it and in no others: 4 bytes a
   * vertex on two decks of five, and nothing at all on the rest of the ship.
   */
  skies: Float32Array
  /** Triangle count, for a sanity check and for the debug read-out. */
  triangles: number
  /** Where each room's geometry sits in the buffers above, in plan order. */
  groups: MeshGroup[]
}
/** A point in the world, in metres: `[x, y, z]`, `y` up. */
export type Vec3 = readonly [number, number, number]
/** What a vertex of a surface is multiplied by. Baked once, per `RoomLight`. */
export type Shade = (x: number, y: number, z: number) => number
