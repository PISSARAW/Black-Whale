import type { Chapter, Scene } from './navigation'
import { sceneDay } from './navigation'
import type { Locale } from '$lib/i18n'
import { publicText } from '$lib/i18n/publicText'

export const maxTracks = 4
export type Person = { id: string; name: string; count: number; src?: string }
export type Order = 'chronological' | 'story'

// Use the same disclosed cast as the reader, even for a saved comparison.
export function peopleIn(chapters: Chapter[]) {
  const people = new Map<string, Person>()
  for (const chapter of chapters) {
    for (const { art } of chapter.events) {
      if (!art) continue
      for (const person of art.participants) {
        const entry: Person = people.get(person.id) ?? { ...person, count: 0 }
        entry.count++
        entry.src ??= art.cast.find((image) => image.name === person.name)?.src
        people.set(person.id, entry)
      }
    }
  }
  return [...people.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export function visibleTracks(value: string | null, people: Person[]) {
  if (!value) return []
  const byId = new Map(people.map((person) => [person.id, person]))
  const selected = [...new Set(value.split(','))]
    .flatMap((id) => byId.get(id) ?? [])
    .slice(0, maxTracks)
  return selected.length > 1 ? selected : []
}

export function matchingChapters(chapters: Chapter[], keep: (id: string) => boolean) {
  return chapters
    .map((chapter) => ({ ...chapter, events: chapter.events.filter((event) => keep(event.id)) }))
    .filter((c) => c.events.length)
}

export function orderedScenes(chapters: Chapter[], order: Order) {
  const scenes = chapters.flatMap((chapter) => chapter.events.map((event) => ({ event, chapter })))
  if (order === 'story') return scenes
  return scenes.sort(
    (a, b) =>
      (a.event.ordinal ?? Number.MAX_SAFE_INTEGER) - (b.event.ordinal ?? Number.MAX_SAFE_INTEGER) ||
      a.chapter.number - b.chapter.number ||
      a.event.sequence - b.event.sequence,
  )
}

function occupiedColumns(event: Scene['event'], people: Person[]) {
  const cast = new Set(event.art?.participants.map((person) => person.id))
  return people.flatMap(({ id }, column) => (cast.has(id) ? [column] : []))
}

function pairOptions(people: Person[]) {
  return people.flatMap((first, i) =>
    people.slice(i + 1).map((second, j) => ({
      key: [first.id, second.id].sort().join(','),
      label: first.name + ' · ' + second.name,
      first: i,
      second: i + j + 1,
      count: 0,
    })),
  )
}

export function compareTracks(chapters: Chapter[], people: Person[], sharedKey = '') {
  const lanes = new Map<string, number[]>()
  const counts = people.map(() => 0)
  const pairs = pairOptions(people)
  let shared = 0
  if (!people.length) return { lanes, counts, shared, pairs }
  for (const event of chapters.flatMap((c) => c.events)) {
    const columns = occupiedColumns(event, people)
    if (!columns.length) continue
    const matches = pairs.filter(
      (pair) => columns.includes(pair.first) && columns.includes(pair.second),
    )
    for (const pair of matches) pair.count++
    if (sharedKey && !matches.some((pair) => sharedKey === 'all' || pair.key === sharedKey))
      continue
    lanes.set(event.id, columns)
    for (const column of columns) counts[column] = counts[column]! + 1
    if (columns.length > 1) shared++
  }
  return { lanes, counts, shared, pairs }
}
export type Comparison = ReturnType<typeof compareTracks>

const colors = ['#ddbc68', '#6fc9bc', '#94b6ed', '#df99a2']

// A focused duo can leave empty columns. Project just the occupied lanes for the
// chart, preserving the selection, its colors and third participants in a scene.
export function plotTracks(people: Person[], comparison: Comparison, shared: string) {
  const focus = shared && shared !== 'all' && comparison.lanes.size
  const indices = people.map((_, i) => i).filter((i) => !focus || comparison.counts[i])
  const tracks = indices.map((i) => ({ ...people[i]!, color: colors[i] }))
  if (indices.length === people.length) return { tracks, comparison }
  const lanes = new Map<string, number[]>()
  for (const [id, columns] of comparison.lanes)
    lanes.set(
      id,
      columns.map((n) => indices.indexOf(n)),
    )
  const counts = indices.map((i) => comparison.counts[i]!)
  return { tracks, comparison: { ...comparison, counts, lanes } }
}

export type Period = { key: string; title: string; scenes: Scene[] }

// Keep adjacent scenes in reader order. A multi-day range gets its own heading.
export function periods(items: Scene[], order: Order, locale: Locale) {
  const groups: Period[] = []
  for (const scene of items) {
    const number = sceneDay(scene.event)
    const day =
      number === null
        ? publicText(scene.event.occurredAtLabel, locale) ||
          (locale === 'fr' ? 'Date inconnue' : 'Undated')
        : (locale === 'fr' ? 'Jour ' : 'Day ') + number
    const title =
      order === 'story' ? (locale === 'fr' ? 'Chapitre ' : 'Chapter ') + scene.chapter.number : day
    const group = groups.at(-1)
    if (group?.title === title) group.scenes.push(scene)
    else groups.push({ key: scene.event.id, title, scenes: [scene] })
  }
  return groups
}
