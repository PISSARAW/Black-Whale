import { GUARDIAN_PRESENTATION } from './nenAppearance'
import { type Ship } from './blueprint'
import { distanceToBoundary, pointInPolygon } from './geometry'
import { centroid, solidNow, type TourWorld } from './hatsu'
import { type Space, type Vec2 } from '@black-whale/scene-kit/tour/types'
import { type Apparition, type ApparitionKind } from '@black-whale/scene-kit/tour/apparition'
import { room, type Footing } from './wormTunnel'

/**
 * Stations spread over the whole of a room, each with its own stretch of water.
 *
 * A grid over the footprint's box, kept where it falls inside the room itself —
 * which is what makes this work on the L-shaped rooms and the ones whose middle
 * is outside them. `water` is how far that station is from the nearest wall,
 * less a margin, so whatever swims about it stays in the room. Deterministic:
 * the same room gives the same stations every time it is asked, or the shoal
 * would be somewhere else on every frame.
 */
export function stationsIn(
  space: Space,
  wanted: number,
  near?: Vec2,
): { index: number; at: Vec2; water: number }[] {
  const xs = space.footprint.map((corner) => corner[0])
  const zs = space.footprint.map((corner) => corner[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minZ = Math.min(...zs)
  const maxZ = Math.max(...zs)

  // Enough of a grid to have somewhere to put everyone even when half of it
  // falls outside an awkward footprint, and laid along the room's long axis.
  // A grid fine enough to have somewhere to put everyone even when half of it
  // falls outside an awkward footprint — and, on a room the size of a
  // promenade, fine enough that the nearest of them is somewhere the visitor
  // can actually see from where they cast.
  const across = Math.max(4, Math.round(Math.sqrt(wanted * 6)))
  const found: { index: number; at: Vec2; water: number }[] = []
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < across; j++) {
      // Offset rows, so the shoal is not a lattice.
      const u = (i + 0.5 + (j % 2) * 0.25) / across
      const v = (j + 0.5) / across
      const at: Vec2 = [minX + (maxX - minX) * u, minZ + (maxZ - minZ) * v]
      if (!pointInPolygon(at, space.footprint)) continue
      const water = Math.min(4, distanceToBoundary(at, space.footprint) - 0.6)
      if (water <= 0.3) continue
      found.push({ index: found.length, at, water })
    }
  }
  // A room too narrow for a single station still gets one fish, on the spot.
  if (!found.length) return [{ index: 0, at: centroid(space), water: 0.4 }]
  // The ones nearest where the aura came down: a shoal loosed at the far end of
  // a hundred and forty metres of promenade is a shoal nobody ever sees.
  const sorted = near
    ? [...found].sort(
        (a, b) =>
          Math.hypot(a.at[0] - near[0], a.at[1] - near[1]) -
          Math.hypot(b.at[0] - near[0], b.at[1] - near[1]),
      )
    : found
  return sorted.slice(0, wanted).map((station, index) => ({ ...station, index }))
}

/**
 * The way out of a room, as one point on its own boundary.
 *
 * The walk does not model the leaf of a door — a doorway is a gap the deck's
 * derivation leaves in a wall — so "the door" has to be answered from the
 * footprint alone. The honest answer is the point of the boundary nearest the
 * middle of the room: on a cabin it is the near wall, on anything long it is
 * the middle of a side, and on every room it is somewhere a person leaving
 * would actually have to pass. Deterministic, because a beast that stood
 * somewhere else on every frame would not be barring anything.
 */
export function doorwayOf(space: Space): Vec2 {
  const middle = centroid(space)
  let best: Vec2 = middle
  let nearest = Infinity
  const corners = space.footprint
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i]
    const b = corners[(i + 1) % corners.length]
    // The point of this wall nearest the middle: the projection, clamped to
    // the segment so it never falls off the end of a wall.
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const length = dx * dx + dz * dz
    const t = length
      ? Math.max(0, Math.min(1, ((middle[0] - a[0]) * dx + (middle[1] - a[1]) * dz) / length))
      : 0
    const on: Vec2 = [a[0] + dx * t, a[1] + dz * t]
    const gap = Math.hypot(on[0] - middle[0], on[1] - middle[1])
    if (gap < nearest) {
      nearest = gap
      best = on
    }
  }
  // Stood just inside the wall rather than in it: a beast half in the steel is
  // a beast the room is drawing through.
  const inward = Math.hypot(middle[0] - best[0], middle[1] - best[1]) || 1
  return [
    best[0] + ((middle[0] - best[0]) / inward) * 0.9,
    best[1] + ((middle[1] - best[1]) / inward) * 0.9,
  ]
}

/** The state of the walk that an apparition may depend on. */
export interface Walk {
  /**
   * Where the walk currently is. Two things read it: Kacho's double, which does
   * not stand in a room at all — it stays beside the person it is protecting,
   * and follows them off the deck it was raised on — and Secret Window's
   * shoulder bird, which does the same at a bird's height.
   */
  visitor?: Footing
  /**
   * The walk's clock, for the marks that ride something that will not hold
   * still: a bomb drawn where its thing used to stand is a bomb that lies.
   */
  seconds?: number
}
/** How one apparition is drawn, over and above where it stands. */
type Drawn = Partial<Apparition> & {
  kind: ApparitionKind
  /** How high off the room's floor it hangs, in metres. */
  height: number
  size: number
  colour: number
}
export function placement(ship: Ship, world: TourWorld, walk: Walk) {
  const { visitor, seconds = 0 } = walk
  const found: Apparition[] = []

  /**
   * Where in a room a thing stands: where the aura came down, if the cast
   * remembered, and the middle of the room otherwise.
   */
  const landing = (space: Space) => world.landed[space.id] ?? centroid(space)

  const place = (id: string, space: Space, drawn: Drawn) => {
    const { kind, height, size, colour, ...extra } = drawn
    const measured = room(ship, space)
    if (!measured) return
    const body = GUARDIAN_PRESENTATION[kind]
    const fitted = body
      ? Math.min(size, (measured.ceiling - measured.floor - 0.2) / body.height)
      : size
    found.push({
      id,
      kind,
      spaceId: space.id,
      tierId: space.tierId,
      at: landing(space),
      // Never through the deckhead: a cabin with 2,2 m of headroom gets its owl
      // under the beam rather than in the deck above it.
      y: body
        ? measured.floor - body.bottom * fitted
        : Math.min(measured.floor + height, measured.ceiling - 0.25),
      size: fitted,
      colour,
      stage: 0,
      hidden: false,
      ...extra,
    })
  }

  const spaceOf = (id: string | null | undefined) => (id ? (ship.spaces.get(id) ?? null) : null)

  /**
   * Where a Guardian Spirit Beast that comes up beside the visitor stands.
   *
   * Six of the ten do. `world.summoned` is where the caster was standing at the
   * moment of the cast — not where they are now, and not where they were
   * pointing — so the beast turns up with them and then stays put, which is
   * what the drawings show and what the reticle could never give: a beast
   * placed down the reticle came up at the far end of a promenade, or inside a
   * bulkhead, depending on what the visitor happened to be looking at.
   *
   * The room it belongs to is still the room it was cast *on* — that is where
   * its effect is — so this answers only the point, and only when the caster's
   * room is the one being asked about or the walk has nothing better. A beast
   * whose target room is somewhere else entirely falls back to that room's own
   * landing point, because standing it beside a visitor three decks away would
   * put it through a deckhead.
   */
  const beside = (space: Space): Vec2 => {
    const summoned = world.summoned
    if (!summoned || summoned.spaceId !== space.id) return landing(space)
    return inFrontOf(summoned, space.footprint, 1.8)
  }
  // Everything standing in a room, as the aura currently leaves it: the dolls
  // stick to it and the fish eat it, so both have to see what is actually there
  // rather than what the blueprint says was.
  const standingIn = (spaceId: string) =>
    [...ship.structures, ...world.copies]
      .filter((solid) => solid.spaceId === spaceId && !world.solids[solid.id]?.gone)
      .map((solid) => solidNow(solid, world.solids[solid.id]))
  return { ship, world, visitor, seconds, found, place, landing, spaceOf, beside, standingIn }
}
export type Placement = ReturnType<typeof placement>
/**
 * A spot the caster can actually see, a couple of paces off.
 *
 * Everything called up beside the visitor used to be stepped off along the
 * ship's own axes — two metres east, or north if east was in a bulkhead — which
 * has nothing to do with where the visitor is looking: half the time the beast
 * came up behind them, and a beast behind you is one you never saw arrive.
 *
 * So it is stepped off along the heading the cast was made on, which is the
 * camera's own axis: it looks along (-sin yaw, -cos yaw), the same reading the
 * reticle uses. Straight ahead first, then wider and wider off the shoulder,
 * then shorter — a visitor casting with their nose against a bulkhead still
 * gets a body in the room rather than one in the steel — and only if the room
 * refuses every one of those does it land on the visitor's own spot.
 */
function inFrontOf(
  summoned: { at: Vec2; heading: number },
  footprint: Vec2[],
  metres: number,
): Vec2 {
  const quarter = Math.PI / 2
  for (const reach of [metres, metres * 0.6]) {
    for (const turn of [0, quarter / 2, -quarter / 2, quarter, -quarter, Math.PI]) {
      const angle = summoned.heading + turn
      const spot: Vec2 = [
        summoned.at[0] - Math.sin(angle) * reach,
        summoned.at[1] - Math.cos(angle) * reach,
      ]
      if (pointInPolygon(spot, footprint)) return spot
    }
  }
  return summoned.at
}

/**
 * Where the coin off Zhang Lei's wheel is hanging, or nothing.
 *
 * The same shape and the same reasoning as `wormMouths`: a thing the visitor
 * has to be able to *walk into* cannot be drawn in one place and tested for in
 * another, so there is one function that says where it is and both the picture
 * and the pickup read it.
 */
export function coinSpot(
  ship: Ship,
  world: TourWorld,
): { spaceId: string; tierId: string; at: Vec2; y: number } | null {
  const wheel = world.wheel
  const space = wheel ? (ship.spaces.get(wheel.spaceId) ?? null) : null
  const measured = space ? room(ship, space) : null
  if (!space || !measured) return null
  // Where the wheel was called up, which is where the visitor was standing: the
  // coin is put out where they can reach it rather than wherever they happened
  // to be pointing. Two metres along their own line of sight, so it is in front
  // of them rather than through them or at their back, and kept inside the room.
  const summoned = world.summoned?.spaceId === space.id ? world.summoned : null
  const reach: Vec2 = summoned
    ? inFrontOf(summoned, space.footprint, 2)
    : (world.landed[space.id] ?? measured.at)
  return {
    spaceId: space.id,
    tierId: space.tierId,
    at: reach,
    // Chest height: it came out of the wheel's mouth and it is hanging where a
    // hand would close on it.
    y: Math.min(measured.floor + 1.35, measured.ceiling - 0.3),
  }
}

/** How close the visitor has to get to have taken it, in metres. */
export const COIN_REACH = 1.1

/** Whether the visitor is standing near enough the coin to have taken it. */
export function coinAt(ship: Ship, world: TourWorld, standing: Footing): string | null {
  const { at, tierId } = standing
  const spot = coinSpot(ship, world)
  if (!spot || spot.tierId !== tierId) return null
  return Math.hypot(spot.at[0] - at[0], spot.at[1] - at[1]) <= COIN_REACH ? spot.spaceId : null
}
