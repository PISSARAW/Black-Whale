import { curatedChronology } from '@black-whale/domain'
import {
  buildWorldTimeline,
  compareHiddenPosition,
  emptyBenchmark,
  resolveObservations,
  statePolicies,
  type StateKind,
  type WorldTimeEvent,
  type WorldTimeline,
} from '@black-whale/world-model'
import { sourceData } from './worldScenes'
import { visibleObservations, type PositionCatalogue } from './worldObservations'
import { visiblePeople } from './warPeople'
import { bodyEvidence } from './stateBody'
import { socialEvidence } from './stateSocial'
import { worldInformation } from './worldInformation'
import { readableEvent } from '@black-whale/archive/server/eventReveals'

type Counts = Map<StateKind, Set<string>>
const kinds = Object.keys(statePolicies) as StateKind[]
function makeCounts(): Counts {
  return new Map(kinds.map((kind) => [kind, new Set<string>()]))
}

function summary(counts: Counts) {
  return kinds.map((kind) => ({ kind, people: counts.get(kind)!.size }))
}

async function otherStates(events: WorldTimeEvent[], people: Set<string>, cap: number) {
  const counts = makeCounts()
  for (const row of [...bodyEvidence(events), ...socialEvidence(events)]) {
    if (row.value && row.revealedAtChapter <= cap && people.has(row.subjectId))
      counts.get(row.kind)!.add(row.subjectId)
  }
  for (const row of await worldInformation('', cap)) {
    if (people.has(row.actorId)) counts.get('knowledge')!.add(row.actorId)
  }
  return counts
}

function clock(events: WorldTimeEvent[], id: string, limit: number) {
  return buildWorldTimeline(events, { targetEventId: id, revealedThroughChapter: limit })
}

// Publication order and story order are different. Rebuild the clock before
// masking, including only evidence a reader could access at the target scene.
async function prefix(event: WorldTimeEvent, subjects: string[]) {
  const chapter = event.chapter
  const people = await visiblePeople(chapter)
  const allowed = new Set(people.map((person) => person.id))
  const data = await sourceData({ chapter, since: 0, locale: 'en' }, subjects)
  // Cut the story before removing later pages. Otherwise a flash-forward whose
  // parent is on a hidden page becomes a root and can reverse the clock bounds.
  const story = curatedChronology(data.events)
  const target = story.findIndex((e) => e.id === event.id)
  data.events = story
    .slice(0, target + 1)
    .filter((e) => e.chapter < chapter || e.sequence <= event.sequence)
  const timeline = clock(data.events, event.id, chapter)
  const end = timeline.moments.findIndex((m) => m.eventId === event.id)
  const early = { ...timeline, moments: timeline.moments.slice(0, end + 1) }
  return { timeline: early, observations: visibleObservations(data, early), allowed }
}

function collect(data: PositionCatalogue, timeline: WorldTimeline, people: Set<string>) {
  const observations = visibleObservations(data, timeline)
  const byEvent = new Map<string, string[]>()
  const observed = new Set<string>()
  let conflicts = 0
  let sightings = 0
  for (const [slug, rows] of observations) {
    if (!people.has(slug)) continue
    for (const row of resolveObservations(rows)) {
      if (row.kind === 'conflict') conflicts++
      if (row.kind !== 'sighting' || !row.locationId) continue
      observed.add(slug)
      sightings++
      const group = byEvent.get(row.eventId) ?? []
      group.push(slug)
      byEvent.set(row.eventId, group)
    }
  }
  return { observations, byEvent, observed, conflicts, sightings }
}

async function evaluate(
  data: PositionCatalogue,
  full: WorldTimeline,
  inventory: ReturnType<typeof collect>,
) {
  const report = emptyBenchmark()
  for (const event of data.events) {
    const subjects = inventory.byEvent.get(event.id)
    if (!subjects || !readableEvent(event.id, event.chapter)) continue
    const target = full.moments.find((m) => m.eventId === event.id)
    if (!target?.time) continue
    const early = await prefix(event, subjects)
    for (const slug of subjects) {
      if (!early.allowed.has(slug)) continue
      compareHiddenPosition(
        report,
        { timeline: early.timeline, observations: early.observations.get(slug) ?? [] },
        { timeline: { ...full, target }, observations: inventory.observations.get(slug) ?? [] },
      )
    }
  }
  return report
}

async function measure(cap: number) {
  const people = new Set((await visiblePeople(cap)).map((p) => p.id))
  const data = await sourceData({ chapter: cap, since: 0, locale: 'en' }, [...people])
  const first = data.events.find((e) => e.chapter >= 359 && !e.isFlashback)
  if (!first) return null
  const timeline = clock(data.events, first.id, cap)
  const inventory = collect(data, timeline, people)
  const counts = await otherStates(data.events, people, cap)
  counts.set('position', inventory.observed)
  const subjects = new Set([...counts.values()].flatMap((values) => [...values]))
  return {
    people: people.size,
    covered: subjects.size,
    byKind: summary(counts),
    sightings: inventory.sightings,
    conflicts: inventory.conflicts,
    observed: inventory.observed.size,
    scenes: inventory.byEvent.size,
    benchmark: await evaluate(data, timeline, inventory),
  }
}

// Called with the chapter clamped to the catalogue, never a raw cookie. As for
// readDataFile, a deployment replacing the catalogue starts a fresh process.
const cache = new Map<number, ReturnType<typeof measure>>()
export function worldCoverage(cap: number) {
  if (!Number.isSafeInteger(cap) || cap < 359) return Promise.resolve(null)
  const existing = cache.get(cap)
  if (existing) return existing
  const pending = measure(cap).catch((error) => {
    cache.delete(cap)
    throw error
  })
  cache.set(cap, pending)
  return pending
}
