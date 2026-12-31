import { CHAIN, ARROW, SUN, GUST, PUNCH, CYCLOTRON, VOLLEY } from './apparitionPalette'
import { type Ship } from './blueprint'
import { solidById, solidNow, type TourReport, type TourWorld } from './hatsu'
import { type Vec2 } from '@black-whale/scene-kit/tour/types'
import { room } from './wormTunnel'

/** What a technique just did, and where it was done from. */
export interface Cast {
  report: TourReport | null
  from: Vec2
  /**
   * Which way the visitor is facing, for the one flash that leaves a hand.
   *
   * Air Blow, and the reason it is worth a field: the catalogue's entry on it
   * says almost nothing, and the one thing it does say is that the emission
   * comes out of the **left palm**. A gust drawn out of the middle of the
   * visitor would be dropping the single fact the archive gives.
   */
  heading?: number
  /** Attested design variant, independent of animation stage or heading. */
  variant?: 'slender' | 'enlarged' | 'aggressive'
  /** Presentation attachment: room apparitions must never snap to the camera. */
  carried?: boolean
  /** Original object's silhouette retained by an animal-object hybrid. */
  objectShape?: { size: Vec2; height: number; kind: string }
}

/**
 * Where the left palm is, in metres from where the visitor is standing.
 *
 * Half a metre out and a little forward, which is a hand held up rather than
 * a hand at the side: `air-blow`'s own entry has Vincent raising it to break a
 * guard. Not a measurement of anything — the archive gives no reach, no rate
 * and no force — it is only the place the one attested fact happens at.
 */
export const LEFT_PALM = 0.5

/** That palm, as a point on the deck. */
export const leftPalmOf = (at: Vec2, heading: number): Vec2 => [
  at[0] - Math.cos(heading) * LEFT_PALM,
  at[1] + Math.sin(heading) * LEFT_PALM,
]

/**
 * The two techniques that are an event rather than a thing.
 *
 * A blast and a punch leave nothing standing: they happen, they are seen, and
 * they are over. So they are not in the world at all — the page reads what the
 * cast reported and hands the scene one of these, which it plays out and
 * forgets. `from` is where the aura came out of the visitor, so the gust has a
 * direction to travel in.
 */
export interface TourFlash {
  kind:
    | 'gust'
    | 'punch'
    | 'sun'
    | 'arrow'
    | 'rewind'
    | 'lash'
    | 'blast'
    | 'swing'
    | 'volley'
    | 'jupiter'
  tierId: string
  at: Vec2
  /** The floor it comes out of, or the height it lands at, in metres. */
  y: number
  from?: Vec2
  colour: number
  /** How far it reaches: the sun's radius, in metres. */
  metres?: number
  /**
   * The line the aura took through the matter, for Remote Punch.
   *
   * Handed over rather than re-derived because the rules already walked it and
   * refused the cast if it was broken: what Gyo draws is exactly the run the
   * blow was allowed on, and a second answer worked out in the renderer could
   * disagree with the first.
   */
  through?: Vec2[]
}

/**
 * A thing broken by the arm rather than by the barrels or by the paper.
 *
 * Three techniques report the same word and the scene owes each of them a
 * different picture, which is what `by` is on the report for: this is the only
 * one of the three that is a fist.
 */
const windupShatter = (report: TourReport): report is Extract<TourReport, { kind: 'shattered' }> =>
  report.kind === 'shattered' && report.by === 'windup'

/** And the one of the three that is ten barrels. See `windupShatter`. */
const barrageShatter = (report: TourReport): report is Extract<TourReport, { kind: 'shattered' }> =>
  report.kind === 'shattered' && report.by === 'barrage'
interface FlashContext {
  cast: Cast
  ship: Ship
  world: TourWorld
  report: TourReport
  from: Vec2
}
function crushing({ ship, world, report }: FlashContext): TourFlash | null {
  if (report.kind === 'crushed') {
    const solid = solidById(ship, world, report.solidId)
    const space = solid ? ship.spaces.get(solid.spaceId) : null
    const measured = space ? room(ship, space) : null
    if (!solid || !space || !measured) return null
    return {
      kind: 'jupiter',
      tierId: space.tierId,
      at: solidNow(solid, world.solids[solid.id]).at,
      y: measured.floor + Math.min(1.2, (measured.ceiling - measured.floor) / 2),
      colour: 0xc7b39a,
    }
  }
  return null
}
function airBlow({ cast, ship, world, report, from }: FlashContext): TourFlash | null {
  // Air Blow. The gust leaves the left palm and not the middle of the visitor,
  // because the emission coming out of the left palm is the whole of what the
  // catalogue concedes about this ability — everything else about it, the
  // entry says outright, remains unknown. So the walk draws the one fact it
  // has and asserts nothing over it: no reach, no rate, no measure.
  if (report.kind === 'stripped') {
    const space = ship.spaces.get(report.spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) return null
    return {
      kind: 'gust',
      tierId: space.tierId,
      at: world.landed[space.id] ?? measured.at,
      y: Math.min(measured.floor + 1.4, measured.ceiling - 0.3),
      from: cast.heading === undefined ? from : leftPalmOf(from, cast.heading),
      colour: GUST,
    }
  }
  return null
}
function detonation({ ship, world, report }: FlashContext): TourFlash | null {
  // The Sun and Moon going off, where the two of them met. The pair is already
  // gone by the time this is read — that is what the report says — but what is
  // wanted is the place they were standing when they touched, and a hold keeps
  // where it was moved to after the thing itself has stopped being there.
  if (report.kind === 'detonated') {
    const met = solidById(ship, world, report.solidId)
    const space = met ? (ship.spaces.get(met.spaceId) ?? null) : null
    const measured = space ? room(ship, space) : null
    if (!met || !space || !measured) return null
    const now = solidNow(met, world.solids[report.solidId])
    return {
      kind: 'blast',
      tierId: space.tierId,
      at: now.at,
      y: Math.min(measured.floor + now.height / 2 + 0.4, measured.ceiling - 0.3),
      colour: SUN,
      metres: 4,
    }
  }
  return null
}
function rewind({ report, from }: FlashContext): TourFlash | null {
  // Ten seconds, taken back. Nothing is drawn for it and nothing is placed:
  // what the walk does with this is rewind its own clock, which is the scene's
  // business and nobody else's — see `TourScene`. It is here because it is an
  // event rather than a thing, like the blast and the punch.
  if (report.kind === 'vision-ended') {
    return { kind: 'rewind', tierId: '', at: from, y: 0, colour: SUN }
  }
  return null
}
function arrow({ ship, world, report, from }: FlashContext): TourFlash | null {
  // Halkenburg's arrow, drawn from where it was loosed to where it fell. The
  // exchange has already happened by the time this is read — the walk is
  // standing in the far room — so the streak is the archive showing what just
  // went past, which is the only way anyone ever sees an arrow.
  if (report.kind === 'souls-swapped') {
    const space = ship.spaces.get(report.b)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) return null
    return {
      kind: 'arrow',
      tierId: space.tierId,
      at: world.landed[space.id] ?? measured.at,
      y: Math.min(measured.floor + 1.5, measured.ceiling - 0.3),
      from,
      colour: ARROW,
    }
  }
  return null
}
function sunrise({ report, from }: FlashContext): TourFlash | null {
  // The sun rises on the visitor rather than on a room: Feitan does not throw
  // it, he becomes it, so it is centred where they are standing and its radius
  // is whatever the wrapping had taken.
  if (report.kind === 'sun-risen') {
    return {
      kind: 'sun',
      tierId: '',
      at: from,
      y: 0,
      colour: SUN,
      metres: report.metres,
    }
  }
  return null
}
function emptyPunch({ ship, world, report }: FlashContext): TourFlash | null {
  // The same fist, out of bare deck: nothing was struck, so where it comes up
  // is the middle of the room it was sent to.
  if (report.kind === 'came-up-empty') {
    const space = ship.spaces.get(report.spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) return null
    return {
      kind: 'punch',
      tierId: space.tierId,
      at: world.landed[space.id] ?? measured.at,
      y: measured.floor,
      colour: PUNCH,
      through: report.through,
    }
  }
  return null
}
function selfHealing({ cast, ship, world, report, from }: FlashContext): TourFlash | null {
  // The lash is an event in the same way the punch is: the chain itself is
  // standing in the room — it is on the visitor's hand — and what this hands
  // over is where the ball has to reach and back. Read after the blow, so the
  // point is where the thing was knocked to, which is where the ball ended up.
  if (report.kind === 'mended' && report.healed && !report.solidId) {
    const space = ship.spaces.get(world.cameFrom ?? report.spaceId ?? '')
    const measured = space && room(ship, space)
    if (space && measured) {
      const yaw = cast.heading ?? 0
      return {
        kind: 'lash',
        tierId: space.tierId,
        at: [
          from[0] - Math.sin(yaw) * 0.56 - Math.cos(yaw) * 0.15,
          from[1] - Math.cos(yaw) * 0.56 + Math.sin(yaw) * 0.15,
        ],
        y: measured.floor + 1.34,
        from,
        colour: 0x66e8ad,
      }
    }
  }
  return null
}
function chainStrike({ ship, world, report, from }: FlashContext): TourFlash | null {
  if (report.kind === 'lashed' || (report.kind === 'mended' && report.solidId)) {
    const struck = solidById(ship, world, report.solidId ?? null)
    const space = struck ? ship.spaces.get(struck.spaceId) : null
    const measured = space ? room(ship, space) : null
    if (!struck || !space || !measured) return null
    const now = solidNow(struck, world.solids[struck.id])
    return {
      kind: 'lash',
      tierId: space.tierId,
      at: now.at,
      // Halfway up whatever was hit: a whip lands on the body of a thing.
      y: Math.min(measured.floor + now.base + now.height * 0.6, measured.ceiling - 0.2),
      from,
      colour: CHAIN,
    }
  }
  return null
}
function cyclotron({ ship, world, report, from }: FlashContext): TourFlash | null {
  // Ripper Cyclotron, arriving. The blow, the blow that broke what it hit, and
  // the swing that had nothing in it are one gesture drawn three ways — the arm
  // goes round either way, and the refusal is about what was *in* it — so all
  // three are the same fist, thrown from where the visitor is standing at the
  // thing they aimed at. Read after the cast, so a thing that was launched is
  // already where it was launched to, which is where the fist met it.
  if (report.kind === 'launched' || report.kind === 'not-wound' || windupShatter(report)) {
    const struck = solidById(ship, world, report.solidId)
    const space = struck ? ship.spaces.get(struck.spaceId) : null
    const measured = space ? room(ship, space) : null
    if (!struck || !space || !measured) return null
    const now = solidNow(struck, world.solids[struck.id])
    return {
      kind: 'swing',
      tierId: space.tierId,
      // Halfway up whatever was hit: a fist lands on the body of a thing.
      at: now.at,
      y: Math.min(measured.floor + now.base + now.height * 0.5, measured.ceiling - 0.3),
      from,
      colour: CYCLOTRON,
    }
  }
  return null
}
function volley({ ship, world, report, from }: FlashContext): TourFlash | null {
  // Double Machine Gun, on one thing. The rounds went out and nothing was ever
  // seen to go out: the struck thing was shoved back on its own, and on the
  // third burst it simply stopped being there. Ten tracers from the hip to what
  // was aimed at — see `HatsuVolleyEffect` for why ten — and nothing drawn where
  // they land, because the technique's own claim is that constructs do not stop
  // them: there is no impact to draw, only a thing that was hit.
  if (report.kind === 'volley' || barrageShatter(report)) {
    const struck = solidById(ship, world, report.solidId)
    const space = struck ? ship.spaces.get(struck.spaceId) : null
    const measured = space ? room(ship, space) : null
    if (!struck || !space || !measured) return null
    const now = solidNow(struck, world.solids[struck.id])
    return {
      kind: 'volley',
      tierId: space.tierId,
      at: now.at,
      // Halfway up the body of the thing: rounds go into it, not under it.
      y: Math.min(measured.floor + now.base + now.height * 0.5, measured.ceiling - 0.3),
      from,
      colour: VOLLEY,
    }
  }
  return null
}
function sweep({ ship, world, report, from }: FlashContext): TourFlash | null {
  // And across a sector, which is the same burst aimed at a room: it goes where
  // the aura came down rather than at any one thing, because what the sweep is
  // aimed at is the compartment. The empty sweep is drawn too — the barrels
  // fired, and a reader who watches the tracers cross an empty room has been
  // told something the panel then names.
  if (report.kind === 'swept' || report.kind === 'nothing-there') {
    const space = ship.spaces.get(report.spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) return null
    return {
      kind: 'volley',
      tierId: space.tierId,
      at: world.landed[space.id] ?? measured.at,
      y: Math.min(measured.floor + 1.2, measured.ceiling - 0.3),
      from,
      colour: VOLLEY,
    }
  }
  return null
}
function remotePunch({ ship, world, report }: FlashContext): TourFlash | null {
  if (report.kind === 'came-up-under') {
    const struck = solidById(ship, world, report.otherId)
    const space = struck ? ship.spaces.get(struck.spaceId) : null
    const measured = space ? room(ship, space) : null
    if (!struck || !space || !measured) return null
    return {
      kind: 'punch',
      tierId: space.tierId,
      at: solidNow(struck, world.solids[struck.id]).at,
      y: measured.floor,
      colour: PUNCH,
      through: report.through,
    }
  }
  return null
}
const projectors = [
  crushing,
  airBlow,
  detonation,
  rewind,
  arrow,
  sunrise,
  emptyPunch,
  selfHealing,
  chainStrike,
  cyclotron,
  volley,
  sweep,
  remotePunch,
]
/**
 * What the walk should show for what just happened, or nothing.
 *
 * Only the techniques whose whole substance is the moment of the cast: Air
 * Blow, which strips a room from across the ship and moves nothing, Remote
 * Punch, whose aura runs along the floor and comes up under something else, and
 * Ripper Cyclotron, which is one blow and then an empty arm.
 */
export function flashFor(cast: Cast, ship: Ship, world: TourWorld): TourFlash | null {
  const { report, from } = cast
  if (!report) return null
  const context = { cast, ship, world, report, from }
  for (const project of projectors) {
    const flash = project(context)
    if (flash) return flash
  }
  return null
}
