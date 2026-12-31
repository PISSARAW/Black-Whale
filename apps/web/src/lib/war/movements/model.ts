import { foldSearch } from '@black-whale/archive/search/text'
import type { movementAtlas } from '$lib/server/movementAtlas'

export type Atlas = Awaited<ReturnType<typeof movementAtlas>>
export type Stop = Atlas['hits'][number]
export type Person = Pick<Stop, 'id' | 'name'> & { count: number }
export type Pin = NonNullable<Stop['pin']>
export type Filters = { ids: string[]; room: string; query: string; deck: string }
export const colors = ['#ffcc6a', '#5be3db', '#f593bd', '#b4abff']
export function passengers(stops: Stop[]) {
  const people = new Map<string, Person>()
  for (const { id, name } of stops) {
    const person = people.get(id)
    if (person) person.count++
    else people.set(id, { id, name, count: 1 })
  }
  return [...people.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, 'en'),
  )
}
export function initialIds(people: Person[], follow: string | null, filtered: boolean) {
  if (follow === null) {
    if (filtered || !people.length) return []
    return [(people.find((p) => p.id === 'kurapika') ?? people[0]).id]
  }
  const visible = new Set(people.map((p) => p.id))
  return [...new Set(follow.split(',').filter((id) => visible.has(id)))].slice(0, colors.length)
}
export function places(stops: Stop[]) {
  const groups = new Map<string, Stop[]>()
  for (const stop of stops) {
    const group = groups.get(stop.title)
    if (group) group.push(stop)
    else groups.set(stop.title, [stop])
  }
  return [...groups.values()].sort((a, b) => b.length - a.length)
}
export function filterStops(stops: Stop[], filters: Filters) {
  const { ids, room, query, deck } = filters
  const roomField = room && stops.some((s) => s.title === room) ? 'title' : 'place'
  const terms = foldSearch(query).split(' ').filter(Boolean)
  return stops.filter((stop) => {
    if (ids.length && !ids.includes(stop.id)) return false
    if (room && stop[roomField] !== room) return false
    if (deck && stop.pin?.deck !== deck) return false
    if (!terms.length) return true
    const text = foldSearch([stop.name, stop.title, stop.place, stop.door].join(' '))
    return terms.every((term) => text.includes(term))
  })
}
export function deckName(deck: string, fr: boolean) {
  const suffix = deck.slice(5).replace('-', '').toUpperCase()
  return (fr ? 'Pont ' : 'Deck ') + (suffix.length === 1 && suffix !== '2' ? suffix + 'A' : suffix)
}
export function status(stop: Stop, fr: boolean) {
  if (stop.lastKnown) return fr ? 'Dernière position connue' : 'Last known position'
  if (stop.probable) return 'Probable'
  return ''
}
export function countLabel(n: number, fr: boolean, type: 'stop' | 'person' | 'place') {
  const [en, french] = {
    stop: ['stop', 'étape'],
    person: ['passenger', 'passager'],
    place: ['place', 'lieu'],
  }[type]
  const suffix = n === 1 ? '' : fr && type === 'place' ? 'x' : 's'
  return n + ' ' + (fr ? french : en) + suffix
}
export function roomImage(space: string | null) {
  return space && /-room-\d+$/.test(space) ? space + '-living' : space
}

// A comparison is a snapshot of the last observation for each passenger,
// not evidence that they stayed in that room or met one another.
export function latestAt(stops: Stop[], chapter: number, ids: string[]) {
  const latest = new Map<string, Stop>()
  for (const stop of stops) {
    if (stop.chapter > chapter) break
    if (ids.includes(stop.id)) latest.set(stop.id, stop)
  }
  return latest
}

export function visitsAt(hits: Stop[], current: Stop) {
  const people = new Map<string, Stop>()
  for (const stop of hits) {
    if (stop.chapter > current.chapter) break
    if (stop.location === current.location && stop.door === current.door) people.set(stop.id, stop)
  }
  return [...people.values()].sort((a, b) => b.chapter - a.chapter)
}

function pointKey(point: Pick<Pin, 'x' | 'y'>) {
  return point.x + ',' + point.y
}

export function markers(trail: Stop[], latest: Map<string, Stop>, current: Stop) {
  const byPlace = new Map<string, Stop>()
  const deck = current.pin?.deck
  for (const stop of [...trail, ...latest.values(), current]) {
    if (stop.pin && stop.pin.deck === deck) byPlace.set(pointKey(stop.pin), stop)
  }
  return [...byPlace].map(([key, stop]) => {
    const faces = [...latest.values()].filter(
      (s) => s.pin && s.pin.deck === deck && pointKey(s.pin) === key,
    )
    return { stop, faces }
  })
}

function legKey(from: Pin, to: Pin, via: Stop['via']) {
  const points = (via.length ? via : [from, to]).map(pointKey)
  return points[0] < points.at(-1)! ? points.join('|') : points.reverse().join('|')
}

// Combine shared legs so the last passenger drawn never erases another's route.
export function segments(trail: Stop[], deck: string) {
  const previous = new Map<string, Stop>()
  const lines = new Map<
    string,
    { ids: string[]; from: Pin; to: Pin; via: Stop['via']; stop: Stop }
  >()
  for (const stop of trail) {
    const before = previous.get(stop.id)
    previous.set(stop.id, stop)
    if (!before?.pin || !stop.pin || before.order + 1 !== stop.order) continue
    if (before.pin.deck !== deck || stop.pin.deck !== deck) continue
    const key = legKey(before.pin, stop.pin, stop.via)
    const line = lines.get(key) ?? { ids: [], from: before.pin, to: stop.pin, via: stop.via, stop }
    if (!line.ids.includes(stop.id)) line.ids.push(stop.id)
    lines.set(key, { ...line, stop, via: stop.via })
  }
  return [...lines.values()]
}
