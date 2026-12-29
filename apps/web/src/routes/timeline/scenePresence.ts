import type { Chapter, Scene } from './navigation'
import type { SceneFilter } from './sceneIndex'
import type { Person } from './tracks'

type Event = Scene['event']
type Stop = NonNullable<Event['stops']>[number]

// A cutaway or a series of phone calls occupies one row in the reader, but
// the people in separate rooms do not share an encounter.
export function sceneGroups(event: Event) {
  return event.stops?.map((s) => s.ids) ?? [event.art?.participants.map((p) => p.id) ?? []]
}

export function occupiedGroups(event: Event, people: Person[]) {
  return sceneGroups(event)
    .map((ids) => people.flatMap((p, i) => (ids.includes(p.id) ? [i] : [])))
    .filter((lanes) => lanes.length)
}

export function atStop(event: Event, id: string) {
  if (!event.stops) return event.place
  return event.stops.filter((s) => s.ids.includes(id) && s.place).at(-1)?.place
}

function selectStops(event: Event, stops: Stop[]): Event {
  const ids = new Set(stops.flatMap((s) => s.ids))
  const art = event.art
  if (!art) return event
  const participants = art.participants.filter((p) => ids.has(p.id))
  const cast = art.cast.filter((p) => participants.some((q) => q.name === p.name))
  return {
    ...event,
    stops,
    place: stops.length === 1 ? stops[0]!.place : null,
    art: {
      ...art,
      participants,
      cast,
      ...(stops.length === 1 &&
        stops[0]!.place && { room: stops[0]!.room, space: stops[0]!.space }),
    },
  }
}

// Keep the room, map link and detail panel on the same meeting as the visible lines.
export function meetingScene(event: Event, groups: number[][] | undefined, tracks: Person[]) {
  if (!event.stops || !groups?.length) return event
  const stops = event.stops.filter((stop) =>
    groups.some((group) => group.every((i) => stop.ids.includes(tracks[i]!.id))),
  )
  return selectStops(event, stops)
}

export function visibleScenes(chapters: Chapter[], filters: SceneFilter[], tracks: Person[]) {
  const place = filters.find((f) => f.key?.startsWith('place:'))?.key?.slice('place:'.length)
  const person = filters
    .find((f) => f.key?.startsWith('character:'))
    ?.key?.slice('character:'.length)
  const selected = person ? [person] : tracks.map((p) => p.id)
  function select(event: Event) {
    if (!filters.every((f) => f.ids.has(event.id))) return []
    if (!event.stops || (!selected.length && !place)) return [event]
    const stops = event.stops.filter(
      (s) =>
        (!place || s.place?.slug === place) &&
        (!selected.length || selected.some((id) => s.ids.includes(id))),
    )
    return stops.length ? [selectStops(event, stops)] : []
  }
  return chapters
    .map((chapter) => ({ ...chapter, events: chapter.events.flatMap(select) }))
    .filter((chapter) => chapter.events.length)
}

export function scenePlaces(event: Event) {
  if (event.place) return [event.place]
  return event.stops?.flatMap((s) => (s.place ? [s.place] : [])) ?? []
}

export function separateNames(event: Event, tracks: Person[], occupied: number[]) {
  const groups = occupiedGroups(event, tracks)
  const labels = groups.map((group) =>
    group
      .filter((i) => occupied.includes(i))
      .map((i) => tracks[i]?.name)
      .join(' · '),
  )
  return [...new Set(labels.filter(Boolean))].join('  /  ')
}

// Keep the full set of photographs available in the reader, even when a
// journey stays in one room for several consecutive cards.
export function repeatedViews(items: Scene[]) {
  const repeated = new Set<string>()
  let previous: string | undefined
  for (const { event } of items) {
    const room = event.art?.room
    if (room && room === previous && event.art?.scale !== 'landmark') repeated.add(event.id)
    previous = room
  }
  return repeated
}
