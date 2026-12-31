import { theShip, type Ship } from '$lib/tour/blueprint'
import { interiorPoint } from '$lib/tour/geometry'
import { distance } from '$lib/tour/floorRoute'
import type { LinkKind, Vec2, Space } from '@black-whale/scene-kit/tour/types'
import { mainSceneSpace } from '../sceneEntry'
import type { Actor, Frame, Venue } from './model'

// A link may switch between the local coordinates of an apartment and its
// envelope on the deck. Never measure the distance across that seam.
type Gate = { to: string; exit: Vec2; entry: Vec2; kind: LinkKind; rise: number }
type Gates = Map<string, Gate[]>
const networks = new WeakMap<Ship, Gates>()
export function passages(ship: Ship) {
  const saved = networks.get(ship)
  if (saved) return saved
  const graph: Gates = new Map()
  function connect(from: string, gate: Gate) {
    const peers = graph.get(from) ?? []
    peers.push(gate)
    graph.set(from, peers)
  }
  for (const plan of ship.plans.values()) {
    for (const { a, b, start, end } of plan.doorways) {
      const p: Vec2 = [(start[0] + end[0]) * 0.5, (start[1] + end[1]) * 0.5]
      const door = { kind: 'door' as const, entry: p, exit: p, rise: 0 }
      connect(a, { ...door, to: b })
      connect(b, { ...door, to: a })
    }
  }
  const altitude = (id: string) => ship.plans.get(ship.spaces.get(id)!.tierId)!.tier.elevation
  for (const { from, to, at, atTo, kind, viewOnly } of ship.links) {
    if (viewOnly) continue
    const rise = Math.abs(altitude(from) - altitude(to))
    const entry = atTo ?? at
    connect(from, { to, exit: at, entry, kind, rise })
    connect(to, { to: from, exit: entry, entry: at, kind, rise })
  }
  networks.set(ship, graph)
  return graph
}
export type Pace = 'careful' | 'normal' | 'brisk'
export const speeds = { careful: 0.85, normal: 1.35, brisk: 2.1 }
export type Policy = { pace: Pace; blocked: string; companion: string }
export type Stop = {
  future?: import('./cascade').Outcome
  space: string
  start: number
  end: number
  kind: LinkKind | null
  metres: number
  contacts: string[]
  entry: Vec2
  exit: Vec2
}
export type Journey = {
  stops: Stop[]
  arrival: number
  duration: number
  metres: number
  policy: Policy
}
type Visit = { id: string; point: Vec2; cost: number; via?: Gate; previous?: Visit }
type Search = { ship: Ship; start: Space; goal: Space; policy: Policy }
function costBetween(current: Visit, gate: Gate, policy: Policy) {
  const metres = distance(current.point, gate.exit)
  const wait = gate.kind === 'bulkhead' ? 8 : 1.5
  const vertical = gate.kind === 'stair' ? gate.rise / 0.55 : gate.rise / 2
  return { metres: metres + gate.rise, seconds: wait + vertical + metres / speeds[policy.pace] }
}
function continuations(here: Visit, graph: Gates, policy: Policy) {
  return (graph.get(here.id) ?? []).filter(
    (gate) => gate.to !== policy.blocked && gate.to !== here.previous?.id,
  )
}
function route({ ship, start, goal, policy }: Search) {
  const graph = passages(ship)
  const queue: Visit[] = [{ id: start.id, point: interiorPoint(start.footprint), cost: 0 }]
  const best = new Map<Gate, number>()
  // Cheapest arrival at each entrance, not just at each room. A long corridor
  // has very different remaining costs depending on which end was entered.
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost)
    const here = queue.pop()!
    if (here.id === goal.id) return here
    if (here.via && here.cost !== best.get(here.via)) continue
    for (const gate of continuations(here, graph, policy)) {
      const cost = here.cost + costBetween(here, gate, policy).seconds
      if (cost >= (best.get(gate) ?? Infinity)) continue
      best.set(gate, cost)
      queue.push({ id: gate.to, point: gate.entry, cost, via: gate, previous: here })
    }
  }
  return null
}
function schedule(search: Search, goal: Visit): Journey {
  const { policy } = search
  const stops: Stop[] = []
  let cursor = goal,
    metres = 0
  while (cursor.previous && cursor.via) {
    const from = cursor.previous
    const cost = costBetween(from, cursor.via, policy)
    metres += cost.metres
    stops.push({
      space: from.id,
      entry: from.point,
      exit: cursor.via.exit,
      kind: cursor.via.kind,
      metres: cost.metres,
      start: from.cost,
      end: cursor.cost,
      contacts: [],
    })
    cursor = from
  }
  stops.reverse()
  const arrival = goal.cost
  const duration = Math.ceil(arrival) + 5
  stops.push({
    space: goal.id,
    entry: goal.point,
    exit: interiorPoint(search.goal.footprint),
    start: arrival,
    end: duration,
    metres: 0,
    kind: null,
    contacts: [],
  })
  return { stops, arrival, duration, metres, policy }
}
export function planTrip(search: Search) {
  if (search.start.id === search.goal.id) return null
  const result = route(search)
  return result ? schedule(search, result) : null
}
export function onStage(actor: Actor) {
  if (!actor.shown) return null
  const ship = theShip()
  return mainSceneSpace(ship, actor.slug ?? null) ?? ship.spaces.get(actor.shown.spaceId)
}
export function simulate(frame: Frame, target: { actor: Actor; room: Venue }, policy: Policy) {
  const { actor, room } = target
  if (frame.subjective || !frame.actors.includes(actor)) return null
  const ship = theShip(),
    start = onStage(actor),
    goal = mainSceneSpace(ship, room.slug)
  if (!start || !goal) return null
  const plan = planTrip({ ship, start, goal, policy })
  if (!plan) return null
  addContacts(plan, frame, actor)
  return plan
}
function addContacts(plan: Journey, frame: Frame, actor: Actor) {
  const { policy } = plan
  const places = new Map(plan.stops.map((stop) => [stop.space, stop]))
  const cache = new Map<string, Space | undefined | null>()
  for (const other of frame.actors) {
    if (!other.shown || other === actor || other.entityId === policy.companion) continue
    const key = other.slug ?? other.shown.spaceId
    if (!cache.has(key)) cache.set(key, onStage(other))
    const place = cache.get(key)
    if (place) places.get(place.id)?.contacts.push(other.entityId)
  }
}
export function stopAt(plan: Journey, progress: number) {
  const now = progress * plan.duration
  return plan.stops.findLastIndex((step) => step.start <= now + 1e-7)
}
export function elapsed(seconds: number) {
  const t = Math.floor(seconds)
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
}
export function placeName(stop: Stop, fr: boolean) {
  if (stop.future) return stop.future.frame.title
  const space = theShip().spaces.get(stop.space)!
  return fr ? space.nameFr : space.name
}
