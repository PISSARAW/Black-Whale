import { type TierMesh, type Vec3, type Shade } from './meshData'
import { lifted, PATCH, PATCH_EDGE, COARSE } from './meshLighting'
import { RoomLight, lightOf } from './meshRoomLight'
import { boundsOf } from './meshBounds'
import {
  BAR_RAIL,
  grilleBars,
  iterateEdges,
  structureFootprint,
  subdivideTriangle,
  toClockwise,
  triangulate,
} from './geometry'
import { ceilingOf, floorOf } from './blueprint'
import { hex, type Rgb } from './light'
import { structureSheenOf } from './surfaceFinish'
import { appearanceOf, authoredStructureColourOf } from './roomAppearance'
import {
  type Segment,
  type Space,
  type Structure,
  type Tier,
  type Triangle,
  type Vec2,
} from '@black-whale/scene-kit/tour/types'

/** Three corners of one written triangle, in the order they are wound. */
type Corners = readonly [Vec3, Vec3, Vec3]

/**
 * How a surface is coloured: its albedo, and the bake that varies it per
 * vertex. `shade` is left out under the reveal, where the colour *is* the claim
 * and a gradient over it would be something to allow for.
 */
interface Paint {
  colour: Rgb
  shade?: Shade
  /** Share of the structural steel sheen. Defaults to one for the hull. */
  sheen?: number
  /**
   * The daylight's share of this surface's light, where there is any — see
   * `RoomLight.skyShare`. Absent everywhere but the two rooms with a window,
   * and absent under the reveal along with the rest of the bake.
   */
  sky?: Shade
}

/** The height a horizontal surface sits at, and which way it faces. */
interface Plane {
  y: number
  /**
   * Up for a floor, down for a ceiling: the two are the same triangulated
   * footprint at two heights, wound opposite ways.
   */
  up: boolean
  /** The longest edge a piece may keep. `Infinity` writes it whole. */
  spacing?: number
}

/** The bottom and top a vertical surface runs between, in metres. */
interface Span {
  bottom: number
  top: number
}

/**
 * The two buffers a solid is written into: the shaded triangles, and the plain
 * line list that draws its outline over them. They are filled together and by
 * the same pass, so they travel together.
 */
interface Surfaces {
  builder: MeshBuilder
  edges: number[]
}

/** Where a solid stands, and by whose light it is therefore lit. */
interface Standing {
  room: Space
  tier: Tier
  light: RoomLight
  /**
   * The daylight's share on this solid's faces, in the two rooms that have any.
   *
   * Handed in rather than asked of `light`, because the one caller that must
   * not write it is the one that cannot say so itself: a solid lifted out of
   * the deck by Nen — see `buildSolidMesh` — gets a mesh and a material of its
   * own, and an attribute nothing reads is bytes for nothing. Absent under the
   * reveal for the reason the rest of the bake is.
   */
  sky?: { sides?: Shade; facing?: Shade }
}

/**
 * Where a lifted solid came from.
 *
 * `standing` is the rest of what is in the room, and it is optional for the same
 * reason it is on `lightOf`: it only changes the answer in the two rooms with a
 * window in them.
 */
interface SolidPlacement {
  room: Space
  tier: Tier
  standing?: readonly Structure[]
}

export class MeshBuilder {
  readonly positions: number[] = []
  readonly normals: number[] = []
  readonly colors: number[] = []
  readonly sheens: number[] = []

  /**
   * The daylight's share, per vertex, in the two rooms that have any.
   *
   * Grown only from the first vertex that has a sky and backfilled with zeros
   * to that point, so a deck with no window never allocates it at all: 312
   * spaces of 314 pay nothing for this, which is the bargain of chantier D.
   * `buildTierMesh` pads the tail once the deck is finished.
   */
  readonly skies: number[] = []

  triangle([a, b, c]: Corners, { colour, shade, sky, sheen = 1 }: Paint): void {
    const ux = b[0] - a[0]
    const uy = b[1] - a[1]
    const uz = b[2] - a[2]
    const vx = c[0] - a[0]
    const vy = c[1] - a[1]
    const vz = c[2] - a[2]

    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const length = Math.hypot(nx, ny, nz) || 1
    nx /= length
    ny /= length
    nz /= length

    for (const vertex of [a, b, c]) {
      this.positions.push(vertex[0], vertex[1], vertex[2])
      this.normals.push(nx, ny, nz)
      const light = shade ? shade(vertex[0], vertex[1], vertex[2]) : 1
      this.colors.push(colour[0] * light, colour[1] * light, colour[2] * light)
      this.sheens.push(sheen)
      if (!sky) continue
      // The vertex just written, so the backfill lands on the one before it.
      const index = this.positions.length / 3
      while (this.skies.length < index - 1) this.skies.push(0)
      this.skies.push(sky(vertex[0], vertex[1], vertex[2]))
    }
  }

  /**
   * A horizontal triangle — a piece of floor or of ceiling — cut to the patch
   * size before it is written, so the bake has vertices to vary over.
   *
   * `up` picks which way it faces: the floor and the ceiling of a room are the
   * same triangulated footprint at two heights, wound opposite ways.
   */
  patch(triangle: Triangle, plane: Plane, paint: Paint): void {
    const { y, up, spacing = PATCH_EDGE } = plane
    for (const [p, q, r] of subdivideTriangle(triangle, spacing)) {
      const first: Vec3 = [p[0], y, p[1]]
      const second: Vec3 = up ? [r[0], y, r[1]] : [q[0], y, q[1]]
      const third: Vec3 = up ? [q[0], y, q[1]] : [r[0], y, r[1]]
      this.triangle([first, second, third], paint)
    }
  }

  /**
   * A vertical quad, cut into a grid of patches on the way.
   *
   * A nine-metre bulkhead written as two triangles cannot show the crease where it
   * meets the deck, nor the pool of the fitting hanging in front of it. Cut into
   * roughly two-metre cells, it shows both.
   *
   * **Which way it faces is the argument order.** Wound `start`→`end` and
   * bottom-up, the face normal comes out `(-dz, 0, dx)`: for a polygon wound
   * counter-clockwise in `[x, z]` that points *into* the polygon, and for one
   * wound clockwise, out of it. So a room hands over its walls counter-clockwise
   * — `wallSegments` guarantees it — and a solid, a column and a run of bars hand
   * theirs over clockwise, because the face of a bed has to look away from the
   * bed. There is no material setting that can recover this: the deck is drawn
   * `FrontSide`, and a quad wound the wrong way is not a dark quad, it is a
   * missing one, which is the only way an error here can be seen at all.
   */
  quad([start, end]: Segment, span: Span, paint: Paint): void {
    const { bottom, top } = span
    const run = Math.hypot(end[0] - start[0], end[1] - start[1])
    const rise = top - bottom
    const across = Math.max(1, Math.ceil(run / (PATCH * COARSE)))
    const up = Math.max(1, Math.ceil(Math.abs(rise) / PATCH))

    const at = (u: number, v: number): Vec3 => [
      start[0] + (end[0] - start[0]) * u,
      bottom + rise * v,
      start[1] + (end[1] - start[1]) * u,
    ]

    for (let i = 0; i < across; i++) {
      for (let j = 0; j < up; j++) {
        const u0 = i / across
        const u1 = (i + 1) / across
        const v0 = j / up
        const v1 = (j + 1) / up
        const a = at(u0, v0)
        const b = at(u1, v0)
        const c = at(u1, v1)
        const d = at(u0, v1)
        this.triangle([a, b, c], paint)
        this.triangle([a, c, d], paint)
      }
    }
  }
}

/**
 * One solid, raised off the outline the collision list already knows about.
 *
 * Kept apart from `buildTierMesh` because a solid is not always part of its
 * deck: a Hatsu that moves, shrinks or animates one lifts it out of the baked
 * deck and draws it on its own, so that pushing a coffin across the burial
 * chamber does not mean re-extruding the burial chamber.
 */
export function extrudeSolid(into: Surfaces, structure: Structure, where: Standing): void {
  const { builder, edges } = into
  const { room, tier, light, sky } = where
  const OFFSET = 0.03
  const horizontal = (a: Vec2, b: Vec2, y: number) => edges.push(a[0], y, a[1], b[0], y, b[1])
  const vertical = (point: Vec2, bottom: number, top: number) =>
    edges.push(point[0], bottom, point[1], point[0], top, point[1])

  // Clockwise, so every face looks out at the room rather than in at the solid:
  // see `MeshBuilder.quad`. `structureWalls` is left alone — collision reads a
  // segment as a line and does not care which end is which — so this is a
  // rendering decision made where the rendering happens, and the outline the
  // visitor bumps into is still the outline that gets drawn.
  const outline = toClockwise(structureFootprint(structure))
  // The colour is the kind's own, and a forged kind is drawn in the colour of
  // the thing it is pretending to be — with nothing added. Texture Surprise
  // used to blend a pink into it, which meant a forged surface announced itself
  // to anybody with eyes: the one thing ch. 61 is explicit that it does not do.
  // See `texture.ts`.
  const colour = lifted(hex(authoredStructureColourOf(structure, appearanceOf(room, tier))))
  const bottom = floorOf(room, tier) + structure.base
  const top = Math.min(bottom + structure.height, floorOf(room, tier) + ceilingOf(room, tier))

  // The solid takes the light of the room it stands in, from its own foot to its
  // own top: the lacquer of a coffin and the steel of a spring are lit by the
  // fittings over them and creased where they meet the deck, which is the whole
  // of what tells one from the other without a second material.
  const sides = light.wall(bottom, top)
  const facing = light.floor
  const sideSky = sky?.sides
  const faceSky = sky?.facing
  const sheen = structureSheenOf(structure.kind)

  // A run of bars is one solid to walk around and a row of uprights to see
  // through: drawn as a slab it would be the wall the cell fronts are not.
  function bars() {
    const railBottom = Math.max(bottom, top - BAR_RAIL)
    for (const bar of grilleBars(structure)) {
      // Each upright is a little solid of its own, and wants the same way round.
      for (const [start, end] of iterateEdges(toClockwise(bar))) {
        builder.quad(
          [start, end],
          { bottom, top: railBottom },
          { colour, shade: sides, sky: sideSky, sheen },
        )
      }
    }

    // The rail closes the tops of the uprights and gives the run a line to
    // read at a distance, the way a lintel does over a door.
    for (const [start, end] of iterateEdges(outline)) {
      builder.quad(
        [start, end],
        { bottom: railBottom, top },
        { colour, shade: sides, sky: sideSky, sheen },
      )
      horizontal(start, end, railBottom + OFFSET)
      horizontal(start, end, top - OFFSET)
    }
    const railCap = triangulate(outline)
    for (let i = 0; i < railCap.length; i += 3) {
      const a = outline[railCap[i]]
      const b = outline[railCap[i + 1]]
      const c = outline[railCap[i + 2]]
      builder.patch([a, b, c], { y: top, up: true }, { colour, shade: facing, sky: faceSky, sheen })
    }
    for (const corner of outline) vertical(corner, bottom, top)
  }
  if (structure.kind === 'bars') return bars()
  for (const [start, end] of iterateEdges(outline)) {
    builder.quad([start, end], { bottom, top }, { colour, shade: sides, sky: sideSky, sheen })
    vertical(start, bottom, top)
    horizontal(start, end, top - OFFSET)
  }

  const cap = triangulate(outline)
  for (let i = 0; i < cap.length; i += 3) {
    const a = outline[cap[i]]
    const b = outline[cap[i + 1]]
    const c = outline[cap[i + 2]]
    builder.patch([a, b, c], { y: top, up: true }, { colour, shade: facing, sky: faceSky, sheen })
    // Hung off the floor, so it is closed underneath as well as on top. Its
    // underside is in shadow, which the crease at its own base already says.
    if (structure.base > 0) {
      builder.patch(
        [a, b, c],
        { y: bottom, up: false },
        { colour, shade: sides, sky: sideSky, sheen },
      )
    }
  }
}
/**
 * That same solid on its own, for the Hatsu layer to draw and move.
 *
 * `standing` is the rest of what is in the room, and it is optional for the same
 * reason it is on `lightOf`: it only changes the answer in the two rooms with a
 * window in them. Pass the room's structures and a coffin carried across the
 * King's living room keeps the daylight on it; pass nothing and it is lit by the
 * fittings alone, which is right everywhere else on the ship.
 */
export function buildSolidMesh(structure: Structure, where: SolidPlacement): TierMesh {
  const { room, tier, standing = [] } = where
  const builder = new MeshBuilder()
  const edges: number[] = []
  // The same light the deck baked into it, rebuilt for the room it was lifted
  // out of: a coffin carried across the burial chamber keeps the chamber's
  // fittings on it rather than turning into a flat silhouette the moment a
  // technique picks it up.
  extrudeSolid({ builder, edges }, structure, { room, tier, light: lightOf(room, tier, standing) })
  const count = builder.positions.length / 3
  const edgeCount = edges.length / 3
  return {
    positions: new Float32Array(builder.positions),
    normals: new Float32Array(builder.normals),
    colors: new Float32Array(builder.colors),
    sheens: new Float32Array(builder.sheens),
    edges: new Float32Array(edges),
    seams: new Float32Array(0),
    patterns: new Float32Array(0),
    // A solid lifted out of its deck by a technique takes the room's light with
    // it, not the room's lamps: the fittings stay on the ceiling they hang from.
    fittings: new Float32Array(0),
    fittingColors: new Float32Array(0),
    // Nor the glass, for the same reason and one more: a window is a hole in a
    // hull and cannot be picked up. And no sky share either — a lifted solid
    // gets a mesh and a material of its own, and neither reads the attribute.
    panes: new Float32Array(0),
    paneColors: new Float32Array(0),
    skies: new Float32Array(0),
    triangles: builder.positions.length / 9,
    groups: [
      {
        spaceId: room.id,
        start: 0,
        count,
        edgeStart: 0,
        edgeCount,
        seamStart: 0,
        seamCount: 0,
        patternStart: 0,
        patternCount: 0,
        fittingStart: 0,
        fittingCount: 0,
        paneStart: 0,
        paneCount: 0,
        ...boundsOf(
          { data: builder.positions, start: 0, count },
          { data: edges, start: 0, count: edgeCount },
        ),
      },
    ],
  }
}
