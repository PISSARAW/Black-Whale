import { type Match, type Side } from './razor'
export type CourtPoint = { x: number; z: number }
export type CourtActor = CourtPoint & { name: string; side: Side; outside: boolean }
export type CourtThrow = 'direct' | 'jajanken' | 'pass'
export type FlightKind = CourtThrow | 'pirate' | 'return' | 'bungie' | 'drop'
export type Flight = {
  kind: FlightKind
  side: Side
  from: CourtPoint
  to: CourtPoint
  at: number
  duration: number
  heavy?: boolean
  contact?: string
  sample?: CourtPoint
}

export const line = 4.25
export const edge = 3.65
export const readyDelay = 1.15
export const insideSlots = [0, -1.02, 1.02, -2.02, 2.02, -3.03, 3.03, 0]
export const direction = (side: Side) => (side === 'pirates' ? -1 : 1)
export const beyond = (side: Side) => -direction(side) * 5.05
export const distance = (a: CourtPoint, b: CourtPoint) => Math.hypot(a.x - b.x, a.z - b.z)
export const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value))
export const point = ({ x, z }: CourtPoint): CourtPoint => ({ x, z })

export function initialActors(match: Match) {
  const actors = new Map<string, CourtActor>()
  for (const side of ['challengers', 'pirates'] as const) {
    for (const [index, name] of match[side].inside.entries())
      actors.set(name, {
        name,
        side,
        outside: false,
        x: insideSlots[index],
        z: direction(side) * (index === 7 ? 1.4 : 2.85),
      })
    for (const [index, name] of match[side].outside.entries())
      actors.set(name, { name, side, outside: true, x: insideSlots[index], z: beyond(side) })
  }
  return actors
}

export function relocate(actor: CourtActor, outside: boolean, index: number) {
  actor.outside = outside
  actor.x = insideSlots[index % insideSlots.length]
  actor.z = outside ? beyond(actor.side) : direction(actor.side) * 2.85
}

export function trajectory(flight: Flight, time: number) {
  const t = clamp((time - flight.at) / flight.duration, 0, 1)
  const { from, to } = flight
  return {
    x: from.x + (to.x - from.x) * t,
    z: from.z + (to.z - from.z) * t,
    y: flight.kind === 'drop' ? 0.9 * (1 - t * t) + 0.13 : 1 + Math.sin(Math.PI * t) * 0.35,
    t,
  }
}

export function segmentFraction(from: CourtPoint, to: CourtPoint, target: CourtPoint) {
  const x = to.x - from.x
  const z = to.z - from.z
  const span = x * x + z * z
  return span ? clamp(((target.x - from.x) * x + (target.z - from.z) * z) / span, 0, 1) : 0
}

export function aheadOfRelease(actor: CourtPoint, shot: Flight) {
  return (
    (actor.x - shot.from.x) * (shot.to.x - shot.from.x) +
      (actor.z - shot.from.z) * (shot.to.z - shot.from.z) >
    0
  )
}

export function firstContact(
  actors: CourtActor[],
  sweep: { from: CourtPoint; to: CourtPoint },
  accepts: (actor: CourtActor) => boolean,
) {
  let nearest: CourtActor | undefined
  let progress = Infinity
  for (const actor of actors) {
    if (!accepts(actor)) continue
    const t = segmentFraction(sweep.from, sweep.to, actor)
    const crossing = {
      x: sweep.from.x + (sweep.to.x - sweep.from.x) * t,
      z: sweep.from.z + (sweep.to.z - sweep.from.z) * t,
    }
    if (t >= progress || distance(actor, crossing) >= 0.37) continue
    progress = t
    nearest = actor
  }
  return nearest
}

export function moveToward(actor: CourtActor, target: CourtPoint, step: number) {
  const gap = distance(actor, target)
  if (gap <= step) Object.assign(actor, target)
  else {
    actor.x += ((target.x - actor.x) * step) / gap
    actor.z += ((target.z - actor.z) * step) / gap
  }
}
