import { theShip } from '$lib/tour/blueprint'
import type { Space } from '$lib/tour/types'
import { mainSceneSpace } from '../sceneEntry'
import { subjects, type Actor, type Frame } from './model'
import { onStage, type Stop } from './itinerary'
import type { Player } from './player.svelte'
export type Feed = {
  action?: string
  stop?: Stop
  paired?: boolean
  kind: 'ship' | 'room' | 'uncertain'
  room?: Space
  actor?: Actor
  crew: Actor[]
  comparison?: 'canon' | 'branch'
}
const ship: Feed = { kind: 'ship', crew: [] }
function roomFeed(room: Space, crew: Actor[], actor?: Actor): Feed {
  const others = crew.filter((a) => a.shown && a.entityId !== actor?.entityId)
  return { kind: 'room', room, actor, crew: (actor ? [actor, ...others] : others).slice(0, 5) }
}
function person(frame: Frame, id: string): Feed {
  const actor = frame.actors.find((a) => a.entityId === id)
  if (!actor?.shown) return { kind: 'uncertain', actor, crew: [] }
  const room = onStage(actor)
  if (!room) return { kind: 'uncertain', actor, crew: [] }
  return roomFeed(
    room,
    frame.actors.filter((a) => a.locationId === actor.locationId),
    actor,
  )
}
function comparison(frame: Frame, p: Player): Feed[] {
  const branch = p.branch
  if (!branch || branch.event !== frame.id || frame.subjective) return []
  const canon = person(frame, branch.actor)
  const stop = branch.trip.stops[p.leg]
  const room = theShip().spaces.get(stop?.space)
  if (!room || !canon.actor?.shown) return []
  const actor = {
    ...canon.actor,
    locationId: stop.kind === null ? branch.location.id : null,
    locationLabel: stop.kind === null ? branch.location.name : room.nameFr,
  }
  const ids = [branch.trip.policy.companion, ...stop.contacts]
  const present = ids.flatMap((id) => frame.actors.find((a) => a.entityId === id && a.shown) ?? [])
  const moved = roomFeed(room, present, actor)
  return [
    { ...canon, comparison: 'canon' },
    { ...moved, comparison: 'branch', stop, paired: !!branch.trip.policy.companion },
  ]
}
function directed(frame: Frame): Feed {
  if (frame.source === 'ch-359-ship-departs') return ship
  const room = mainSceneSpace(theShip(), frame.slug ?? null)
  const cast = frame.actors.filter((a) => a.locationId === frame.locationId && a.shown)
  if (room && cast.length) return roomFeed(room, cast, cast[0])
  const first = frame.actors.find((a) => a.active && a.shown)
  if (first) return person(frame, first.entityId)
  return room ? roomFeed(room, []) : ship
}
// Every camera in the same room needs the same actors, floor marks and blocking.
function stageTogether(views: Feed[]) {
  const rooms = new Map<string, Feed[]>()
  for (const view of views) {
    if (!view.room) continue
    const group = rooms.get(view.room.id) ?? []
    group.push(view)
    rooms.set(view.room.id, group)
  }
  for (const group of rooms.values()) {
    if (group.length < 2) continue
    const all = [
      ...group.flatMap((view) => (view.actor ? [view.actor] : [])),
      ...group.flatMap((view) => view.crew),
    ]
    const cast = [...new Map(all.map((actor) => [actor.entityId, actor])).values()].slice(0, 5)
    for (const view of group) view.crew = cast
  }
  return views
}
export function feeds(p: Player, frame: Frame): Feed[] {
  const action = frame.subjective ? '' : frame.source
  return viewsFor(p, frame).map((view) => ({ ...view, action }))
}
function viewsFor(p: Player, frame: Frame): Feed[] {
  if (p.mode === 'overview') return [ship]
  if (p.mode === 'multi') {
    const ids = subjects(frame.actors, p.picks, p.views)
    return stageTogether(Array.from({ length: p.views }, (_, i) => person(frame, ids[i] ?? '')))
  }
  if (p.mode === 'compare') return comparison(frame, p)
  return [single(p, frame)]
}
function single(p: Player, frame: Frame): Feed {
  if (p.camera === 'eyes' || frame.subjective) return person(frame, frame.observerBody ?? '')
  if (p.picks[0]) return person(frame, p.picks[0])
  if (p.camera === 'shoulder')
    return person(frame, frame.actors.find((a) => a.shown)?.entityId ?? '')
  return directed(frame)
}
