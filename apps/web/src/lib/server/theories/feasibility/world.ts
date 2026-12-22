import {
  buildTopology,
  inspectJourney,
  type ShipPlan,
  type TravelWindow,
  buildWorldTimeline,
  positionAt,
  encounterAt,
  travelWindows,
  type WorldMoment,
} from '@black-whale/world-model'
import { sourceData, roomNumber, royalRoom } from '../../worldScenes'
import { synchronizedPositions } from '../../synchronizedPositions'
import { readDataFile } from '../../data-files'
import type { ReviewedHypothesis } from '../hypothesisReviews'
import { checks, type CheckName } from './checks'
import { indexMeasurements, measure } from './evaluate'
import { extract, integrate } from './extract'
import { canonIndex } from './canonIndex'
import { policyFor } from './policy'
import type { Rule, Result, Status } from './model'

async function snapshot(chapter: number) {
  const people = await readDataFile<{ id: string }[]>('characters/characters.json')
  const data = await sourceData(
    { chapter, since: 359, locale: 'en' },
    people.map((p) => p.id),
  )
  const base = buildWorldTimeline(data.events, {
    targetEventId: 'ch-359-ship-departs',
    revealedThroughChapter: chapter,
  })
  const sync = synchronizedPositions(data, base)
  const plan = await readDataFile<ShipPlan>('ship/blueprint.json')
  const topology = buildTopology(plan, {
    revealedThroughChapter: chapter,
    allowedLocationIds: new Set(plan.spaces.flatMap((s) => (s.locationId ? [s.locationId] : []))),
  })
  const sourced = new Map(
    data.events
      .filter(
        (e: { chapter: number; sources?: { chapterId: string }[] }) =>
          e.chapter > 420 && e.sources?.some((s) => s.chapterId === 'ch-' + e.chapter),
      )
      .map((e) => [e.id, e] as const),
  )
  const reports = extract(data, chapter)
  return {
    ...sync,
    measurements: integrate(indexMeasurements(data.events, chapter), reports),
    canon: integrate(canonIndex(data, chapter), reports),
    sourced,
    topology,
    transits: data.transits,
    memo: new Map<CheckName, Result>(),
  }
}
type World = Awaited<ReturnType<typeof snapshot>>
let cached: { chapter: number; promise: Promise<World> } | undefined
function worldAt(chapter: number) {
  if (cached?.chapter === chapter) return cached.promise
  const promise = snapshot(chapter).catch((error) => {
    if (cached?.promise === promise) cached = undefined
    throw error
  })
  cached = { chapter, promise }
  return promise
}

const missing: Result = {
  status: 'unknown',
  label: { fr: 'Repères insuffisants à ce chapitre.', en: 'Insufficient anchors at this chapter.' },
  anchors: [],
}

// Hours from departure. Do not round before comparing the bounds.
function time(hours: number) {
  const seconds = Math.round(hours * 3600)
  return (
    '+' + Math.floor(seconds / 3600) + 'h' + new Date(seconds * 1000).toISOString().slice(14, 19)
  )
}
function anchor({ chapter, time: t }: WorldMoment) {
  if (!t) return { chapter, clock: '' }
  const start = time(t.earliest)
  const end = t.latest === null ? '…' : time(t.latest)
  return { chapter, clock: start === end ? start : start + ' – ' + end }
}
function earlier(a: WorldMoment, b: WorldMoment) {
  if (!a.time || !b.time || a.time.latest === null) return false
  return a.time.latest < b.time.earliest
}
function order(a: WorldMoment, b: WorldMoment): Status {
  if (earlier(a, b)) return 'compatible'
  if (earlier(b, a)) return 'excluded'
  return 'unknown'
}
function observe(w: World, m: WorldMoment, id: string) {
  const rows = w.index.get(id) ?? []
  const position = positionAt({ ...w.timeline, target: m }, rows)
  return { eventId: m.eventId, position, exact: Boolean(roomNumber(position.locationId)) }
}
function room(w: World, m: WorldMoment, [id, n]: string[]): Status {
  const p = observe(w, m, id)
  if (!p.exact || p.position.status !== 'CONFIRMED') return 'unknown'
  return p.position.locationId === royalRoom(n) ? 'compatible' : 'excluded'
}
function together(w: World, m: WorldMoment, ids: string[]): Status {
  const [first, ...others] = ids.map((id) => observe(w, m, id))
  const results = others.map((p) => encounterAt(first, p).status)
  if (results.includes('EXCLUDED')) return 'excluded'
  if (results.every((s) => s === 'NECESSARY')) return 'compatible'
  // For named shared venues we test only the zone, never contact or visibility.
  const place = first.position.locationId
  if (!place || !/^tier-[1-5]-.+/.test(place)) return 'unknown'
  if (!results.every((s) => s === 'POSSIBLE')) return 'unknown'
  return [first, ...others].every((p) => p.position.status === 'CONFIRMED')
    ? 'compatible'
    : 'unknown'
}
function eligible(m: WorldMoment, observed: Set<string>[], until?: WorldMoment) {
  return m.time && (!until || earlier(m, until)) && observed.every((set) => set.has(m.eventId))
}
function search(w: World, rule: Rule, until?: WorldMoment): Result {
  // Only scenes with an observation for every participant. Absence is no alibi.
  const observed = rule.args.map((id) => new Set(w.index.get(id)?.map((row) => row.eventId)))
  let compatible: Result | undefined
  let verified: WorldMoment | undefined
  for (const m of w.timeline.moments) {
    if (!eligible(m, observed, until)) continue
    if (together(w, m, rule.args) !== 'compatible') continue
    compatible ??= { status: 'compatible', label: rule.label, anchors: [anchor(m)] }
    if (verifiedRoom(w, m, rule.args)) verified = latest(verified, m)
  }
  if (verified)
    return {
      status: 'compatible',
      label: rule.label,
      anchors: [anchor(verified)],
      encounter: { eventId: verified.eventId, chapter: verified.chapter },
    }
  return (
    compatible ?? { status: 'unknown', label: rule.label, anchors: until ? [anchor(until)] : [] }
  )
}

// Compare publication order, even when the chapter revisits an earlier scene.
function latest(previous: WorldMoment | undefined, m: WorldMoment) {
  return !previous || previous.chapter < m.chapter ? m : previous
}
// A shared tier, inferred position or an unsourced scene cannot change a score.
function verifiedRoom(w: World, m: WorldMoment, ids: string[]) {
  if (w.sourced.get(m.eventId)?.chapter !== m.chapter || ids.length < 2) return false
  if (
    !ids.every((id) =>
      w.index
        .get(id)
        ?.some(
          (r) =>
            r.eventId === m.eventId &&
            r.kind === 'sighting' &&
            r.revealedAtChapter <= w.timeline.revealedThroughChapter,
        ),
    )
  )
    return false
  const [first, ...rest] = ids.map((id) => observe(w, m, id))
  return (
    [first, ...rest].every((p) => p.exact && p.position.status === 'CONFIRMED') &&
    rest.every((p) => encounterAt(first, p).status === 'NECESSARY')
  )
}
function locations(w: World, rule: Rule, ms: WorldMoment[]): Status {
  const [a] = ms
  if (rule.kind === 'pair') return together(w, a, rule.args)
  if (rule.kind === 'nen') {
    const [id, status, event] = rule.args
    const match = w.transits.some(
      (t) =>
        t.eventId === (event ?? a.eventId) &&
        t.characterId === id &&
        t.status === status &&
        t.chapter === a.chapter,
    )
    return match ? 'compatible' : 'unknown'
  }
  const results = ms.map((m) => room(w, m, rule.args))
  if (results.includes('excluded')) return 'excluded'
  return results.every((r) => r === 'compatible') ? 'compatible' : 'unknown'
}
function interval(w: World, rule: Rule, [a, b]: WorldMoment[]): Pick<Result, 'status' | 'seconds'> {
  const status = order(a, b)
  if (rule.kind === 'before') return { status }
  const window = travelWindows({ ...w.timeline, target: b }).get(a.eventId)
  if (!window) return { status: 'unknown' }
  if (rule.kind === 'duration') {
    if (window.leastSeconds > 10) return { status: 'compatible' }
    if (window.mostSeconds !== null && window.mostSeconds <= 10) return { status: 'excluded' }
    return { status: 'unknown' }
  }
  return journey(w, { a, b, id: rule.args[0] }, window)
}
function journey(
  w: World,
  leg: { a: WorldMoment; b: WorldMoment; id: string },
  window: TravelWindow,
): Pick<Result, 'status' | 'seconds'> {
  const { a, b, id } = leg
  const ends = [a, b].map((m) => observe(w, m, id).position)
  if (!ends.every((p) => p.status === 'CONFIRMED' && p.locationId)) return { status: 'unknown' }
  const [from, to] = ends.map((p) => w.topology.entryByLocation.get(p.locationId!))
  const path = from && to ? inspectJourney(w.topology.passages, { from, to }, window) : null
  // A missing connection on the partial map never rules out a journey.
  if (path?.status === 'FEASIBLE' && earlier(a, b))
    return { status: 'compatible', seconds: window.mostSeconds ?? undefined }
  return { status: 'unknown', seconds: window.mostSeconds ?? undefined }
}
function evaluate(w: World, rule: Rule): Result {
  const ms: WorldMoment[] = []
  for (const event of rule.events) {
    const m = w.frames.get(event)?.moment
    if (!m || m.chapter > w.timeline.revealedThroughChapter) return missing
    ms.push(m)
  }
  if (rule.kind === 'scan') return search(w, rule, ms[0])
  const detail = ['before', 'duration', 'leg'].includes(rule.kind)
    ? interval(w, rule, ms)
    : { status: locations(w, rule, ms) }
  return { ...detail, label: rule.label, anchors: ms.map(anchor) }
}
async function assess(point: ReviewedHypothesis, chapter: number): Promise<Result> {
  const name = policyFor(point.id).plan
  if (!name || !Number.isSafeInteger(chapter) || chapter < 359) return missing
  const rule = checks[name]
  if (rule.kind === 'measurement')
    return measure(point.id, (await worldAt(chapter)).measurements, point.test)
  if (rule.kind === 'canon') return measure(point.id, (await worldAt(chapter)).canon, rule.label)
  const w = await worldAt(chapter)
  const result = w.memo.get(name) ?? evaluate(w, rule)
  w.memo.set(name, result)
  return result
}
export type AssessedHypothesis = ReviewedHypothesis & { feasibility: Result }
export async function withFeasibility(
  points: ReviewedHypothesis[],
  chapter: number,
): Promise<AssessedHypothesis[]> {
  return Promise.all(
    points
      .filter((p) => p.since <= chapter)
      .map(async (p) => ({ ...p, feasibility: await assess(p, chapter) })),
  )
}

// For open questions, retain only dated, explicit observations of the relevant
// body. Scene keywords may prompt review but cannot establish a fact.
export async function sightingsAt(chapter: number) {
  if (chapter <= 420) return []
  const w = await worldAt(chapter)
  const subjects = new Map<string, Set<string>>()
  for (const [actor, rows] of w.index) {
    for (const row of rows) {
      if (row.kind !== 'sighting' || row.revealedAtChapter > chapter) continue
      if (w.sourced.get(row.eventId)?.chapter !== chapter) continue
      const actors = subjects.get(row.eventId) ?? new Set<string>()
      actors.add(actor)
      subjects.set(row.eventId, actors)
    }
  }
  const moments = new Map(w.timeline.moments.map((m) => [m.eventId, m]))
  return [...moments.values()].flatMap((m) => {
    const event = w.sourced.get(m.eventId)
    const actors = subjects.get(m.eventId)
    if (!m.time || m.chapter !== chapter || !event || !actors) return []
    const present = [...actors].filter((id) => observe(w, m, id).position.status === 'CONFIRMED')
    if (!present.length) return []
    return [
      {
        key: m.eventId,
        title: event.title,
        actors: present,
        text: event.title,
        href: '/events/' + encodeURIComponent(m.eventId),
      },
    ]
  })
}
