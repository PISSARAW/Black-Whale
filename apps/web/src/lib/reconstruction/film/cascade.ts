import { causesFor } from './causes'
import type { Actor, Frame, TimelineItem, Venue } from './model'
import type { Journey } from './itinerary'
import type { ArchiveReader } from './reader'

export type Outcome = {
  frame: Frame
  next: Frame
  missed: string[]
  gained: string[]
  absent: string[]
  dependsOn: string[]
  step: number
}
type Decision = { ids: string[]; room: Venue; stay: number }
type Run = { events: TimelineItem[]; start: number; count: number; fr: boolean }
function move(actor: Actor, room: Venue): Actor {
  return {
    ...actor,
    locationId: room.id,
    locationLabel: room.name,
    slug: room.slug,
    active: false,
    role: undefined,
  }
}
function company(actors: Actor[], group: Set<string>) {
  const areas = new Set(
    actors.filter((a) => group.has(a.entityId) && a.shown).map((a) => a.locationId),
  )
  return actors.filter(
    (a) => a.shown && a.locationId && areas.has(a.locationId) && !group.has(a.entityId),
  )
}
function without(before: Actor[], after: Actor[]) {
  const remain = new Set(after.map((a) => a.entityId))
  return before.filter((a) => !remain.has(a.entityId)).map((a) => a.name)
}
function project(frame: Frame, decision: Decision, step: number) {
  const { room, ids, stay } = decision
  const group = new Set(ids)
  const moving = (a: Actor) => group.has(a.entityId) && step <= stay && !!a.shown
  const actors = frame.actors.map((a) => (moving(a) ? move(a, room) : a))
  const before = company(frame.actors, group),
    after = company(actors, group)
  // Participation without a documented meeting place is insufficient to
  // conclude an absence. Do not invent a location for an unobserved body.
  const absent = frame.actors.filter(
    (a) =>
      moving(a) &&
      a.active &&
      !!a.locationId &&
      a.locationId === frame.locationId &&
      a.locationId !== room.id,
  )
  return {
    frame,
    next: { ...frame, actors },
    step,
    missed: without(before, after),
    gained: without(after, before),
    absent: absent.map((a) => a.name),
  }
}
export function ripple(run: Run, decision: Decision, read: (i: number) => Frame) {
  const result: Outcome[] = []
  const uncertain = new Set<number>()
  const end = Math.min(run.events.length - 1, run.start + run.count)
  for (let i = run.start + 1; i <= end; i++) {
    const frame = read(i)
    if (frame.subjective) break
    const change = project(frame, decision, i - run.start)
    const parents = causesFor(run.events, i, run.fr).filter((link) => uncertain.has(link.index))
    if (change.absent.length || parents.length) uncertain.add(i)
    result.push({ ...change, dependsOn: parents.map((x) => x.reason) })
  }
  return result
}
export function extendTrip(trip: Journey, steps: Outcome[]): Journey {
  const arrival = trip.stops.at(-1)!
  let duration = trip.duration
  const stops = steps.map((future) => {
    const start = duration
    duration += 4
    return { ...arrival, start, end: duration, future, contacts: [] }
  })
  return { ...trip, duration, stops: [...trip.stops, ...stops] }
}
export function simulateLater(run: Run, decision: Decision, reader: ArchiveReader) {
  return ripple(run, decision, (i) => reader.at(i, { observer: 'canon', projection: null }))
}
