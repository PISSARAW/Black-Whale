import { type TierMesh } from './meshData'
import { deckPass, type DeckPass, roomPass, type RoomPass } from './meshPass'
import {
  floorAndCeiling,
  lantern,
  floorLines,
  fixtures,
  walls,
  columns,
  solids,
} from './meshSurfaces'
import { openingsForRoom } from './meshOpenings'
import { boundsOf } from './meshBounds'
import { finishDeckSteps } from './deckBuildSteps'
import { type TierPlan } from './blueprint'

/**
 * Extrudes a deck into triangles: floors, ceilings, walls and door lintels.
 *
 * The output is plain typed arrays rather than three.js objects, so the whole
 * pipeline from `data/ship/blueprint.json` to the vertices on screen can be
 * tested without a WebGL context. The Svelte component does nothing but hand
 * these buffers to a `BufferGeometry`.
 */
export { fittingHeight } from './fittingHeight'
export type { MeshGroup, TierMesh } from './meshData'
export {
  PATCH,
  FITTING_SIZE,
  WINDOW_GLOW,
  SEA_FRACTION,
  SEA_GLOW,
  HORIZON,
  WINDOW_REACH,
  WINDOW_SAMPLE,
  windowSources,
} from './meshLighting'
export { buildSolidMesh } from './meshSolids'
function group(deck: DeckPass, room: RoomPass) {
  const { builder, edges, seams, patterns, fittings, panes, groups } = deck
  const { space, start, edgeStart, seamStart, patternStart, fittingStart, paneStart } = room
  const count = builder.positions.length / 3 - start
  const edgeCount = edges.length / 3 - edgeStart
  const seamCount = seams.length / 3 - seamStart
  const patternCount = patterns.length / 3 - patternStart
  const fittingCount = fittings.length / 3 - fittingStart
  const paneCount = panes.length / 3 - paneStart
  if (!count && !edgeCount) return
  groups.push({
    spaceId: space.id,
    start,
    count,
    edgeStart,
    edgeCount,
    seamStart,
    seamCount,
    patternStart,
    patternCount,
    fittingStart,
    fittingCount,
    paneStart,
    paneCount,
    ...boundsOf(
      { data: builder.positions, start, count },
      { data: edges, start: edgeStart, count: edgeCount },
    ),
  })
}
/**
 * Builds every triangle of one deck, room by room.
 *
 * The passes used to run over the whole deck at a time — every floor, then
 * every wall, then every column — which put one room's geometry in half a dozen
 * places in the buffer. Grouping by room instead costs nothing at build time
 * and is what makes each room drawable on its own: see `MeshGroup`.
 */
export function buildTierMesh(plan: TierPlan, options: { reveal?: boolean } = {}): TierMesh {
  return finishDeckSteps(buildTierMeshSteps(plan, options))
}

export function* buildTierMeshSteps(
  plan: TierPlan,
  options: { reveal?: boolean } = {},
): Generator<void, TierMesh> {
  const deck = deckPass(plan, options)
  for (const space of plan.spaces) {
    yield
    const room = roomPass(deck, space)
    yield* floorAndCeiling(deck, room)
    lantern(deck, room)
    floorLines(deck, room)
    yield* fixtures(deck, room)
    yield* walls(deck, room)
    columns(deck, room)
    yield* solids(deck, room)
    yield* openingsForRoom(deck, room)
    group(deck, room)
  }
  const { builder, edges, seams, patterns, fittings, fittingColors, panes, paneColors, groups } =
    deck
  // The tail of the deck, after the room the window is in. Padded once here
  // rather than vertex by vertex, and left empty outright on the three decks of
  // five with no opening at all: an attribute of zeros is one nobody needed.
  const vertices = builder.positions.length / 3
  if (builder.skies.length) while (builder.skies.length < vertices) builder.skies.push(0)

  yield
  return {
    positions: new Float32Array(builder.positions),
    normals: new Float32Array(builder.normals),
    colors: new Float32Array(builder.colors),
    sheens: new Float32Array(builder.sheens),
    edges: new Float32Array(edges),
    seams: new Float32Array(seams),
    patterns: new Float32Array(patterns),
    fittings: new Float32Array(fittings),
    fittingColors: new Float32Array(fittingColors),
    panes: new Float32Array(panes),
    paneColors: new Float32Array(paneColors),
    skies: new Float32Array(builder.skies),
    triangles: builder.positions.length / 9,
    groups,
  }
}
