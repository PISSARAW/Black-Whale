import type { Apparition } from './apparitions'
import type { Ship } from './blueprint'
import type { Post } from './cast/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { standingSurface } from './standingSurface'
import type { TourSimulationV1 } from './simulation/state'
import type { AppliedNenTransition } from './simulation/systemicNen'

export interface Echo {
  id: string
  dx: number
  dz: number
  dy: number
  distance: number
}
interface Origin {
  at: Vec2
  spaceId: string | null
  radius: number
}

function skipPost(post: Post, tierId: string, origin: Origin) {
  return (
    post.projection ||
    post.tierId !== tierId ||
    Math.hypot(post.at[0] - origin.at[0], post.at[1] - origin.at[1]) > origin.radius
  )
}
export function spatialEchoes(ship: Ship, posts: readonly Post[], origin: Origin): Echo[] {
  if (!origin.spaceId || origin.radius <= 0) return []
  const room = ship.spaces.get(origin.spaceId)
  const plan = room && ship.plans.get(room.tierId)
  if (!room || !plan) return []
  const y = standingSurface(plan, origin.at, room)
  const echoes: Echo[] = []
  for (const post of posts) {
    if (skipPost(post, room.tierId, origin)) continue
    const dx = post.at[0] - origin.at[0],
      dz = post.at[1] - origin.at[1]

    const dy =
      standingSurface(plan, post.at, ship.spaces.get(post.spaceId)) + (post.floorOffset ?? 0) - y
    const distance = Math.hypot(dx, dz, dy)
    if (distance <= origin.radius)
      echoes.push({ id: post.member.characterId, dx, dz, dy, distance })
  }
  return echoes.sort((a, b) => a.distance - b.distance)
}

export function bearing(echo: Echo, heading: number, radius: number) {
  const c = Math.cos(heading),
    s = Math.sin(heading)
  const scale = 43 / Math.max(0.01, radius)
  return {
    x: 50 + (echo.dx * c - echo.dz * s) * scale,
    y: 50 + (echo.dx * s + echo.dz * c) * scale,
  }
}

export interface TrailSite {
  spaceId: string
  at: Vec2
  event: string
}
const lifetime = 90
export function imprint(state: TourSimulationV1, applied: AppliedNenTransition, site: TrailSite) {
  const { action } = applied
  const shu = action.type === 'SHU' && action.on
  if (!shu && !applied.pressureRising) return
  const traces = state.nenEnvironment.traces
  const existing = Object.values(traces)
    .filter((t) => t.site)
    .sort((a, b) => b.createdAt - a.createdAt)
  for (const [index, t] of existing.entries()) {
    if (index >= 31 || (t.expiresAt !== null && t.expiresAt <= state.clock)) delete traces[t.id]
  }
  const id = 'walk:' + state.revision + ':' + state.clock
  traces[id] = {
    id,
    spaceId: site.spaceId,
    site: { ...site, at: [...site.at] },
    sourceActionId: action.type,
    ownerId: 'visitor',
    hiddenWithIn: applied.nen.in,
    createdAt: state.clock,
    expiresAt: state.clock + lifetime,
    detectedBy: [],
  }
}

export function activeTrails(
  state: TourSimulationV1,
  where: { room: string | null; event: string },
) {
  return Object.values(state.nenEnvironment.traces).filter(
    (t) =>
      t?.site &&
      t.site.event === where.event &&
      t.spaceId === where.room &&
      (t.expiresAt ?? Infinity) > state.clock,
  )
}

export function localResidues(
  ship: Ship,
  state: TourSimulationV1,
  where: { room: string | null; event: string },
): Apparition[] {
  const space = where.room && ship.spaces.get(where.room)
  if (!space) return []
  const plan = ship.plans.get(space.tierId)
  if (!plan) return []
  return activeTrails(state, where).flatMap<Apparition>((trace) => {
    const at = trace.site?.at
    if (!Array.isArray(at) || at.length !== 2 || !at.every(Number.isFinite)) return []
    return [
      {
        id: 'echo:' + trace.id,
        kind: 'residue',
        spaceId: space.id,
        tierId: space.tierId,
        at,
        y: standingSurface(plan, at, space) + 0.85,
        size: 0.38,
        colour: 0x74e3cf,
        stage: 0,
        hidden: true,
      },
    ]
  })
}

export function crowdEchoes(
  people: readonly import('./crowdFlow').Passenger[],
  origin: { at: Vec2; floor: number; radius: number },
): Echo[] {
  return people.flatMap((person) => {
    const dx = person.at[0] - origin.at[0],
      dz = person.at[1] - origin.at[1],
      dy = person.floor - origin.floor
    const distance = Math.hypot(dx, dz, dy)
    return distance <= origin.radius
      ? [{ id: 'passenger:' + person.room + ':' + person.seed, dx, dz, dy, distance }]
      : []
  })
}
