/**
 * Moving the visitor through the reconstruction.
 *
 * The walls the visitor collides with are the walls `geometry.ts` produced for
 * the renderer, doorways already cut out of them. There is no second, simpler
 * collision model to drift out of step with what is on screen: if you can see
 * through an opening, you can walk through it.
 */
import { EPSILON, closestPointOnSegment } from './geometry'
import type { Link, Tier, Vec2, WallSegment } from './types'
import { isCasinoSpiralLink } from './casinoSpiralLayout'
import { CASINO_APPROACH } from './casinoLayout'

/** Shoulder width of the visitor, in metres. */
export const VISITOR_RADIUS = 0.4

/** How close to a stairwell you have to stand for it to offer the other deck. */
export const LINK_REACH = 6

/**
 * How fast the visitor walks and runs, in metres per second.
 *
 * These are the same argument as the scale in `data/ship/README.md`. The plans
 * are read at 0,35 m per unit rather than at 1 m because a banquet hall 450 m
 * long is a volume nobody can cross — the case for the scale is that these are
 * rooms a person walks. A visitor moving at 6 m/s is covering ground four times
 * faster than a person does, and a sprint at 16 m/s is 58 km/h: at those speeds
 * the hall shrinks back to the size the scale was chosen to deny, and every
 * measurement the reconstruction publishes stops meaning anything on screen.
 *
 * So: 2,1 m/s, a brisk walk, and 6 m/s for the run, which is a hard run and
 * still the pace the whole ship can be crossed at in a couple of minutes.
 */
export const WALK_SPEED = 2.1
export const SPRINT_SPEED = 6

/**
 * How hard the visitor can start and stop, in metres per second squared.
 *
 * Until these existed the position was rewritten at full speed every frame: the
 * visitor reached 2,1 m/s in the frame the key went down and stood still in the
 * frame it came up, which is not a body, it is a cursor. A person leans into a
 * walk and takes about a fifth of a second to reach it, and stops rather more
 * sharply than they start — you can put a foot down to stop, and there is nothing
 * you can do to be already walking.
 *
 * Small enough to be under the threshold anyone would name, which is the point:
 * what is felt is not the ramp, it is that the ship has weight and you have some
 * too. Large enough that a doorway taken at a run is still taken at a run.
 */
export const ACCEL = 9
export const FRICTION = 12

function acceleration(wanted: Vec2) {
  return Math.hypot(...wanted) > STILL ? ACCEL : FRICTION
}

/** Integrate the ramp up to the exact instant we reach the requested speed,
 * then cruise for the remainder. The braking frame can end at rest yet cover ground. */
export function walkStep(start: Vec2, wanted: Vec2, delta: number) {
  const dt = Math.max(0, delta)
  const velocity = glide(start, wanted, dt)
  const ramp = Math.min(
    dt,
    Math.hypot(wanted[0] - start[0], wanted[1] - start[1]) / acceleration(wanted),
  )
  const distance = (axis: 0 | 1) =>
    velocity[axis] * dt + ((start[axis] - velocity[axis]) * ramp) / 2
  const movement: Vec2 = [distance(0), distance(1)]
  return { velocity, movement }
}

/**
 * The velocity a frame later, leaning towards what the visitor is asking for.
 *
 * Kept here rather than in the render loop, and pure, because it is the one part
 * of the walk that is arithmetic rather than three.js: it is what `WALK_SPEED`
 * means in practice, and it can be checked without a canvas.
 *
 * `wanted` at rest is the whole of stopping — there is no separate branch for
 * letting go of the keys, only a target of nothing and a harder rate at which to
 * reach it.
 */
export function glide(velocity: Vec2, wanted: Vec2, delta: number): Vec2 {
  const rate = acceleration(wanted) * Math.max(0, delta)
  const dx = wanted[0] - velocity[0]
  const dz = wanted[1] - velocity[1]
  const gap = Math.hypot(dx, dz)
  // Straight to the target once it is within a frame's reach, so the velocity
  // settles exactly rather than approaching it forever — a walk that is always
  // a thousandth off its own speed makes the gait drift against the footsteps.
  if (gap <= rate || gap < STILL) return wanted
  return [velocity[0] + (dx / gap) * rate, velocity[1] + (dz / gap) * rate]
}

/**
 * Length of one pace, in metres.
 *
 * At `WALK_SPEED` this is a cadence of about 2,7 steps a second, which is what
 * a person walking briskly does. It is also what the head's rise and fall and
 * the footsteps are both counted in, so the two cannot drift apart: they are
 * the same number read twice.
 */
export const STRIDE = 0.78

/** How far the eye rises and falls over one pace, in metres. */
export const BOB_RISE = 0.022

/** How far the head leans at the far end of a pace, in radians. */
export const BOB_ROLL = 0.006

/**
 * Where the head is within the pace, given the distance walked.
 *
 * Keyed to distance and not to time, which is the whole point: a camera that
 * bobs on a clock keeps bobbing when the visitor walks into a wall, and slides
 * out of step with the ground the moment anything changes the pace — the aura
 * that quickens it, a stick pushed half way. Read off the metres covered, the
 * dip lands where the foot lands, at every speed, and stops when the walking
 * stops because the distance stops growing.
 *
 * The rise is lowest on the whole paces, so `stepsIn` counting a step and the
 * camera reaching the bottom of its dip are the same instant. The lean has
 * twice the period, because a person leans on alternate feet.
 */
export function bobOf(walked: number, amplitude = 1): { rise: number; roll: number } {
  const pace = walked / STRIDE
  return {
    rise: -BOB_RISE * amplitude * Math.cos(2 * Math.PI * pace),
    roll: BOB_ROLL * amplitude * Math.sin(Math.PI * pace),
  }
}

/**
 * How far the chest lifts the eye, in metres, and how often.
 *
 * Eight millimetres at a fifth of a hertz: a slow breath, and a movement smaller
 * than the head's rise over a single pace. It is only ever seen standing still,
 * which is exactly why it is worth having — a visitor who stops walking to read
 * a caption is otherwise looking through a tripod, and every other cue the walk
 * has built stops at the same moment.
 */
export const BREATH_RISE = 0.008
export const BREATH_HZ = 0.22

/** Where in the breath the visitor is, given the clock. */
export function breathOf(seconds: number, amplitude = 1): number {
  return Math.sin(seconds * BREATH_HZ * 2 * Math.PI) * BREATH_RISE * amplitude
}

/** How many paces the given distance is, for the footstep the last one made. */
export function stepsIn(walked: number): number {
  return Math.floor(walked / STRIDE)
}

const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]]
const len = (a: Vec2) => Math.hypot(a[0], a[1])

/**
 * Below this, in metres, the visitor asked for no move at all.
 *
 * Its own threshold, and a hair rather than a tolerance, because a *frame* of
 * walking is not the same kind of quantity as a coordinate. `EPSILON` is 5 cm and
 * means "these two points are the same point", which is the right tolerance for
 * deciding whether two footprints share a wall. Used here it silently ate the
 * whole of walking: at `WALK_SPEED` a frame covers 3,5 cm at 60 Hz, so every
 * frame was discarded as no move and the visitor could only look around. It was
 * hidden before only because the old 6 m/s cleared 5 cm by luck, and it would
 * have come back for a sprint on a 144 Hz display.
 */
const STILL = 1e-6

/** The walls a mover cannot cross, and how far from them it has to stay. */
export interface Clearance {
  walls: WallSegment[]
  radius: number
}

/**
 * What a move happens among: bare walls when the mover is the visitor, whose
 * radius is the only one the tour has ever needed, or a full clearance when
 * something narrower or wider has to get through.
 */
export type Obstacles = WallSegment[] | (Partial<Clearance> & { walls: WallSegment[] })

const clearance = (obstacles: Obstacles): Clearance =>
  Array.isArray(obstacles)
    ? { walls: obstacles, radius: VISITOR_RADIUS }
    : { walls: obstacles.walls, radius: obstacles.radius ?? VISITOR_RADIUS }

/**
 * Slides the visitor from `from` towards `to` without letting them through a
 * wall.
 *
 * The move is cut into steps no longer than half the visitor's radius, so a sprint
 * down a corridor cannot skip over a bulkhead between two frames, and each step
 * is pushed back out of any wall it ends up inside. Pushing out repeatedly is
 * what makes corners work: the first push frees one wall, the second the other.
 */
export function resolveMovement(from: Vec2, to: Vec2, through: Obstacles): Vec2 {
  const { walls, radius } = clearance(through)
  const delta = sub(to, from)
  const distance = len(delta)
  if (distance < STILL) return from

  const steps = Math.max(1, Math.ceil(distance / (radius * 0.5)))
  let position = from

  for (let step = 0; step < steps; step++) {
    const target: Vec2 = [position[0] + delta[0] / steps, position[1] + delta[1] / steps]
    position = pushOutOfWalls(target, position, { walls, radius })
  }

  return position
}

/**
 * @param point     where the visitor wants to stand
 * @param fallback  the last position known to be clear, used to choose a side
 *                  when the visitor ends up exactly on a wall
 * @param clearance the walls to stay out of, and by how much
 */
function pushOutOfWalls(point: Vec2, fallback: Vec2, { walls, radius }: Clearance): Vec2 {
  let position = point

  for (let pass = 0; pass < 4; pass++) {
    let corrected = false

    for (const wall of walls) {
      const closest = closestPointOnSegment(position, wall.start, wall.end)
      const away = sub(position, closest)
      const distance = len(away)
      if (distance >= radius) continue

      let normal: Vec2
      if (distance > EPSILON) {
        normal = [away[0] / distance, away[1] / distance]
      } else {
        // Dead on the wall: leave on the side the visitor came from.
        const back = sub(fallback, closest)
        const backLength = len(back)
        if (backLength <= EPSILON) continue
        normal = [back[0] / backLength, back[1] / backLength]
      }

      position = [closest[0] + normal[0] * radius, closest[1] + normal[1] * radius]
      corrected = true
    }

    if (!corrected) break
  }

  return position
}

/** Only the walls that can matter for a move, so the loop stays short. */
export function wallsNear(walls: WallSegment[], point: Vec2, reach: number): WallSegment[] {
  return walls.filter((wall) => {
    const minX = Math.min(wall.start[0], wall.end[0]) - reach
    const maxX = Math.max(wall.start[0], wall.end[0]) + reach
    const minZ = Math.min(wall.start[1], wall.end[1]) - reach
    const maxZ = Math.max(wall.start[1], wall.end[1]) + reach
    return point[0] >= minX && point[0] <= maxX && point[1] >= minZ && point[1] <= maxZ
  })
}

/** How far the on-screen stick's knob travels from the middle of its base, in px. */
export const STICK_RADIUS = 46

/** Past this much of a push, the stick is running rather than walking. */
export const STICK_RIM = 0.94

/**
 * A finger on the on-screen stick, as a vector inside the unit circle: `x` to
 * the right, `z` forward, which is the screen's `y` the other way up.
 *
 * Past the rim the push saturates, so the stick reads as a direction and a pace
 * rather than as however far the finger happens to have slid across the glass.
 */
export function stickVector(dx: number, dy: number, radius = STICK_RADIUS): Vec2 {
  const distance = Math.hypot(dx, dy)
  const clamp = distance > radius ? radius / distance : 1
  return [(dx * clamp) / radius, (-dy * clamp) / radius]
}

/** What is being held down, on a keyboard or on the glass or on both at once. */
export interface WalkKeys {
  forward: boolean
  back: boolean
  left: boolean
  right: boolean
  sprint: boolean
}

/**
 * One walking intent out of the keyboard and the stick together — a tablet with
 * a keyboard attached should not have to choose between them.
 *
 * Only an over-long vector is brought back to the unit circle: the keys are on
 * or off, so their diagonals still come out normalised, while a half push of the
 * stick stays a half pace.
 */
export function walkInput(
  keys: WalkKeys,
  stick: Vec2 | null,
): { strafe: number; advance: number; moving: boolean; running: boolean } {
  const push = stick ? Math.hypot(stick[0], stick[1]) : 0
  const strafe = Number(keys.right) - Number(keys.left) + (stick?.[0] ?? 0)
  const advance = Number(keys.forward) - Number(keys.back) + (stick?.[1] ?? 0)
  const magnitude = Math.hypot(strafe, advance)
  const scale = Math.max(magnitude, 1)
  return {
    strafe: strafe / scale,
    advance: advance / scale,
    moving: magnitude > EPSILON,
    running: keys.sprint || push > STICK_RIM,
  }
}

function linksAtSpace(link: Link, spaceId: string): boolean {
  return (
    ((!link.viewOnly && link.from === spaceId) || link.to === spaceId) && !isCasinoSpiralLink(link)
  )
}

function withinLinkReach(link: Link, spaceId: string, point: Vec2): boolean {
  const isCasinoPassage = link.from === CASINO_APPROACH
  if (link.kind === 'door' && !isCasinoPassage) return true
  const here = link.from === spaceId ? link.at : (link.atTo ?? link.at)
  return len(sub(point, here)) <= (isCasinoPassage ? 1.8 : LINK_REACH)
}

/**
 * The vertical link the visitor is standing on, if any, together with the space
 * it leads to from where they are.
 */
export function linkUnderfoot(
  links: Link[],
  spaceId: string | null,
  point: Vec2,
): { link: Link; to: string } | null {
  if (!spaceId) return null

  let nearest: Link | undefined
  let best = Infinity
  for (const link of links) {
    if (!linksAtSpace(link, spaceId)) continue
    // Measure against the end the visitor is actually standing on: the two
    // ends of a door into an interior are in different coordinate spaces.
    // A door into a room's interior is offered from anywhere in that room:
    // the whole space is the threshold, and hunting for a spot on the floor of
    // a sixty-metre block would be a puzzle, not a tour. A stairwell still has
    // to be stood on.
    if (!withinLinkReach(link, spaceId, point)) continue
    const at = link.from === spaceId ? link.at : (link.atTo ?? link.at)
    const distance = len(sub(point, at))
    if (distance < best) {
      nearest = link
      best = distance
    }
  }
  return nearest
    ? { link: nearest, to: nearest.from === spaceId ? nearest.to : nearest.from }
    : null
}

/**
 * The way out of an interior, offered from anywhere inside it.
 *
 * An interior is a level of its own, reached by one door from the room it is the
 * inside of. `linkUnderfoot` finds that door from the space it lands in — the
 * entrance hall — and from nowhere else, which is fine for an apartment you
 * walked into and hopeless everywhere else: a prince's suite is seven rooms and
 * the cineplex is fourteen, nothing marks which of them the way out is in, and a
 * visitor who jumped straight to the master bedroom never saw the vestibule at
 * all. So the whole interior is the threshold, the same concession the door into
 * one already makes at the deck end.
 *
 * The destination is the room on the deck, not the vestibule: stepping out of an
 * apartment puts you in the corridor, whichever of its rooms you were standing
 * in.
 */
export function wayOutOfInterior(
  links: Link[],
  tier: Pick<Tier, 'kind' | 'parentSpaceId'>,
): { link: Link; to: string } | null {
  const parentSpaceId = tier.parentSpaceId
  if (tier.kind !== 'interior' || !parentSpaceId) return null
  const joinsParent = (candidate: Link) =>
    candidate.from === parentSpaceId || candidate.to === parentSpaceId
  // A mezzanine is an interior reached by stairs rather than an apartment door.
  const link =
    links.find((candidate) => candidate.kind === 'door' && joinsParent(candidate)) ??
    links.find(joinsParent)
  return link ? { link, to: parentSpaceId } : null
}
