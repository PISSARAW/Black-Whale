import { type Vec3, type Shade } from './meshData'
import { LIGHT, WINDOW_REACH, WINDOW_WEIGHT, clamp01, windowSources } from './meshLighting'
import { distanceToBoundary } from './geometry'
import { ceilingOf, floorOf } from './blueprint'
import { lampFalloff, lamplightOf, lampsOf, type Lamplight } from './light'
import { fittingHeight } from './fittingHeight'
import {
  type Polygon,
  type Space,
  type Structure,
  type Tier,
} from '@black-whale/scene-kit/tour/types'

/** Two grid indices in one number, so the fittings are not keyed by strings. */
const cellKey = (i: number, j: number) => i * 4096 + j

/** A room as its light reads it: its outline, its two heights, and its sky. */
interface LitRoom {
  footprint: Polygon
  floorY: number
  ceilingY: number
  /** The grid it hangs its lamps on, and what they burn at: see `light.ts`. */
  lamplight: Lamplight
  sky?: readonly Vec3[]
}

/**
 * The light of one room, baked rather than lit.
 *
 * There is no second light in the scene and no shadow map: what a fitting does
 * to a floor, and what a corner does to the light reaching it, are computed here
 * once per vertex and multiplied into the `color` attribute the deck already
 * uploads. That is why it costs nothing to draw — it is the same buffer, the same
 * material and the same draw call as before — and why it varies room by room,
 * which a scene light of any number could not do at 314 rooms.
 */
export class RoomLight {
  /** The fittings, bucketed by the grid cell they hang in. */
  private readonly cells = new Map<number, [number, number, number][]>()
  private readonly lamps: number
  /**
   * The floor and the ceiling already shaded, keyed to a decimetre of plan.
   *
   * The lattice is shared: an interior vertex is written once for each triangle
   * that meets there, which is six times on a regular grid, and every one of
   * those writes would otherwise walk all the walls of the room and sum all the
   * fittings over it again. The floor and the ceiling are each at one height, so
   * two coordinates settle the answer — the walls, where the height is the whole
   * point, are not cached and do not need to be, being a tenth of the vertices.
   *
   * Rounding to a decimetre is far below anything the eye can find in a gradient,
   * and this is most of the difference between a deck that builds in half a
   * second and one that builds in well under a tenth.
   */
  private readonly shaded: [Map<number, number>, Map<number, number>] = [new Map(), new Map()]
  private readonly floorY: number
  private readonly ceilingY: number

  private readonly footprint: Polygon
  /**
   * The sky, where the room has any: `windowSources` of every window in it.
   *
   * Empty for 312 of the 314 spaces, which is why it is a plain array walked in
   * full rather than bucketed on the fitting grid — the two rooms that do have
   * one have a single window each, and the cost of the loop is the cost of the
   * two of them.
   */
  private readonly sky: readonly Vec3[]

  /**
   * The grid this room's lamps hang on, how far they throw and how hard.
   *
   * The whole of the class system arrives through this one field: a cell on Tier
   * 5 and the King's living room run the same code and come out looking nothing
   * alike, because `lamplightOf` gave them a different grid and a different burn.
   */
  private readonly lamplight: Lamplight

  /**
   * How far from a wall *this* room is fully open, in metres.
   *
   * `LIGHT.openReach` capped by the room's own half-width, estimated at the
   * lamps — they are the points of the room furthest from its walls by
   * construction, being the centres of a grid laid inside it, so the widest of
   * them is a free and close-enough inradius. A hall is unchanged at 2,4 m; a
   * corridor four metres across gets 2 m, and reads open down its middle instead
   * of creased from wall to wall.
   */
  private readonly openReach: number

  constructor(room: LitRoom) {
    const { footprint, floorY, ceilingY, lamplight, sky = [] } = room
    this.footprint = footprint
    this.sky = sky
    this.lamplight = lamplight
    // Nothing about where the room came from reaches this class any more —
    // neither the lamps nor the fill. A room is lit by its deck and by what it
    // is for; see the note above `LIGHT`.
    this.lamps = lamplight.power
    this.floorY = floorY
    this.ceilingY = ceilingY

    const hang = fittingHeight(floorY, ceilingY, lamplight.drop)
    const { spacing } = lamplight
    let inradius = 0
    for (const [x, z] of lampsOf(footprint, lamplight)) {
      inradius = Math.max(inradius, distanceToBoundary([x, z], footprint))
      const key = cellKey(Math.round(x / spacing), Math.round(z / spacing))
      const held = this.cells.get(key)
      if (held) held.push([x, hang, z])
      else this.cells.set(key, [[x, hang, z]])
    }
    this.openReach = Math.min(LIGHT.openReach, Math.max(LIGHT.minOpenReach, inradius))
  }

  /**
   * How much fitting-light reaches a point.
   *
   * Only the cells around the point are looked in, so a promenade with two
   * hundred fittings costs a vertex no more than a cabin with one: the grid is
   * regular, and a lamp more than one cell away is out of reach by construction.
   *
   * What one lamp is worth once it is found is `lampFalloff`, and it is measured
   * on the plan and on the drop separately rather than on the line between them
   * — see the note there for the six rooms that used to bake to nothing.
   */
  private pool(x: number, y: number, z: number): number {
    let total = 0
    const { spacing, reach } = this.lamplight
    const gx = Math.round(x / spacing)
    const gz = Math.round(z / spacing)

    // Two cells either side, and the symmetry is the point. The window used to
    // be `-1…+2`, which was right only while the lamps sat at a known phase in
    // the ship's grid — `(i + 0.5) * spacing`, so a lamp's cell was always
    // `i + 1`. `ceilingLamps` centres its grid on the room now, so a lamp lands
    // anywhere in its cell and the window has to cover the rounding on both
    // sides. It still is not an approximation: `REACH_RATIO` is 1,125, so two
    // points within reach differ by at most 1,125 cells before rounding and at
    // most 2 after it, on a royal deck's 5,6 m grid and in the hold's 22 m one
    // alike.
    for (let i = gx - 2; i <= gx + 2; i++) {
      for (let j = gz - 2; j <= gz + 2; j++) {
        const held = this.cells.get(cellKey(i, j))
        if (!held) continue
        // Squared falloff, cut off at the reach rather than trailing to zero: a
        // lamp two rooms down a corridor must not light this floor at all.
        for (const [lx, ly, lz] of held) {
          total += lampFalloff(Math.hypot(x - lx, z - lz), y - ly, reach)
        }
      }
    }
    return total
  }

  /**
   * How much daylight reaches a point, summed over the pane.
   *
   * Outside `this.lamps` on purpose: what a fitting throws answers to the
   * deck and the room's category, and a window answers to neither — it is
   * declared in the blueprint, and the two that exist stand in rooms a panel
   * draws. The sky is not on the ship's mains, so it does not take the ship's
   * multipliers.
   */
  private daylight(x: number, y: number, z: number): number {
    let total = 0
    for (const [sx, sy, sz] of this.sky) {
      const distance = Math.hypot(x - sx, y - sy, z - sz)
      if (distance >= WINDOW_REACH) continue
      const fall = 1 - distance / WINDOW_REACH
      total += fall * fall
    }
    return total * WINDOW_WEIGHT
  }

  /**
   * How much fitting-light arrives at a point, weighted by what a room the
   * reconstruction invented is allowed to claim.
   *
   * Kept apart from the albedo so that the multiplier itself — `openness *
   * (fill + gain * sources)` — is written where the surface's own `gain` is
   * already in hand, and no call has to carry both a point and a surface.
   *
   * The sky used to be summed in here, and it is not any more: it is the one
   * source on the ship whose value is not settled at bake time. See `skyShare`.
   */
  private sourcesAt(x: number, y: number, z: number): number {
    return this.lamps * this.pool(x, y, z)
  }

  /** Whether this room has any daylight at all, which two of 314 do. */
  get glazed(): boolean {
    return this.sky.length > 0
  }

  /**
   * How much of the room a point on the floor or the ceiling can see.
   *
   * Ambient occlusion, from the one measurement a footprint can give cheaply: the
   * distance to the nearest wall. It is not a hemisphere integral and does not
   * pretend to be — but the thing it gets right is the thing that matters, which
   * is that corners are darker than the middle of the room, and that is what tells
   * the eye a room has a shape.
   *
   * Measured against `this.openReach` rather than the flat 2,4 m, so what it says
   * is *this corner is darker than the middle of this room* and not *this room is
   * narrow*. The middle of a corridor is the middle of a corridor.
   */
  private openness(x: number, z: number): number {
    const reach = clamp01(distanceToBoundary([x, z], this.footprint) / this.openReach)
    return LIGHT.openFloor + (1 - LIGHT.openFloor) * reach ** 0.7
  }

  /**
   * The shader for a horizontal surface — a floor or a ceiling — with its gain
   * and its cache bound once rather than passed per vertex.
   *
   * A shader and not a measurement because the surface's own constants are the
   * same for every one of its vertices: binding them here is what keeps the
   * per-vertex call down to the point itself, with nothing allocated to carry
   * it. Off the cache when the surface is at the height the cache is for — the
   * cap of a coffin is horizontal too and stands at its own height, so it is
   * measured rather than looked up.
   */
  private horizontal(which: 0 | 1, gain: number): Shade {
    return (x, y, z) => {
      const cacheable = y === (which === 0 ? this.floorY : this.ceilingY)
      // Two rounded coordinates in one number: the ship is 175 m long and its
      // rooms sit within a few hundred metres of the origin, so a decimetre grid
      // is nowhere near the precision a double gives up.
      const key = Math.round(x * 10) * 100000 + Math.round(z * 10)
      if (cacheable) {
        const held = this.shaded[which].get(key)
        if (held !== undefined) return held
      }

      const shade = this.openness(x, z) * (LIGHT.fill + gain * this.sourcesAt(x, y, z))
      if (cacheable) this.shaded[which].set(key, shade)
      return shade
    }
  }

  readonly floor: Shade = this.horizontal(0, LIGHT.floor)

  readonly ceiling: Shade = this.horizontal(1, LIGHT.ceiling)

  /**
   * The sky's share of a point's light, against what the fittings give it.
   *
   * This is the whole of chantier D, and it is one line of algebra. What the
   * bake used to write into the colour was
   *
   *     albedo × openness × (fill + gain × (lamps + daylight))
   *
   * and what it writes now is the same expression with the daylight taken out
   * of it. Handing the shader the ratio of the two terms —
   *
   *     share = openness × gain × daylight ÷ lit
   *
   * — lets it put the daylight back with `colour × (1 + share)`, which is the
   * first expression exactly, to the last bit. Multiply the share by how the
   * hour differs from the drawn state and the pool follows the sky: warm at
   * dusk, all but gone at night, and the walk unchanged at noon.
   *
   * Written as a share rather than as an absolute term because the surface's
   * own albedo is already in the vertex colour and cannot be recovered from it
   * — an additive term would light the deck in the sky's colour instead of in
   * the room's, which is not what the bake has ever claimed.
   *
   * The occlusion falls out of the ratio: a corner is darker for the sky and
   * for the fittings by the same factor, so `openness` cancels top and bottom
   * and the pool cannot shift by a hair when the hour changes. Which is also
   * why one function covers a floor, a ceiling and a wall — the only thing that
   * differs between them is the surface's own `gain`.
   *
   * `undefined` in the 312 spaces with no window: no attribute, no patched
   * material, and nothing added to any buffer.
   */
  skyShare(gain: number): Shade | undefined {
    if (!this.glazed) return undefined
    return (x, y, z) => {
      const lit = LIGHT.fill + gain * this.sourcesAt(x, y, z)
      return lit > 0 ? (gain * this.daylight(x, y, z)) / lit : 0
    }
  }

  /**
   * The shader for a vertical surface: a wall, a lintel, the side of a solid.
   *
   * `from` and `to` are the surface's own bottom and top, so the crease is at the
   * foot of a coffin as well as at the foot of a bulkhead. `endFalloff` gives how
   * far along the run a point is from the nearer end of it — the jamb of a
   * doorway and the corner of a room both darken by it — and is a function of the
   * point because, unlike the span, it is the one part that varies across the
   * surface. Left out, the surface has no ends to darken towards.
   */
  wall(from: number, to: number, endFalloff?: (x: number, z: number) => number): Shade {
    return (x, y, z) => {
      const low = clamp01((y - from) / LIGHT.crease)
      const high = clamp01((to - y) / LIGHT.crease)
      const ends = clamp01((endFalloff ? endFalloff(x, z) : Infinity) / LIGHT.crease)
      const shade = Math.min(low, high, ends) ** 0.8
      const openness = LIGHT.creaseFloor + (1 - LIGHT.creaseFloor) * shade
      return openness * (LIGHT.fill + LIGHT.wall * this.sourcesAt(x, y, z))
    }
  }
}
/**
 * The baked light of one room, as both the deck and a loose solid read it.
 *
 * `standing` is what the room holds, and it is here for one reason: the two
 * windows of the ship are sources, so a room's light cannot be built from its
 * footprint alone any more. Defaulted to nothing, because 312 rooms are lit by
 * their fittings and by nothing else.
 */
export function lightOf(space: Space, tier: Tier, standing: readonly Structure[] = []): RoomLight {
  const sky: Vec3[] = []
  for (const structure of standing) {
    if (structure.kind === 'window') sky.push(...windowSources(structure, floorOf(space, tier)))
  }
  return new RoomLight({
    footprint: space.footprint,
    floorY: floorOf(space, tier),
    ceilingY: floorOf(space, tier) + ceilingOf(space, tier),
    lamplight: lamplightOf(space, tier),
    sky,
  })
}
