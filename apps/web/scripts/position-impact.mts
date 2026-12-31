// Run after node scripts/chronologie/check.mjs. This audit never edits the reader clock.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import {
  buildWorldTimeline,
  positionAt,
  nenTransits,
  type WorldMoment,
} from '@black-whale/world-model'
import { visibleObservations, type PositionCatalogue } from '../src/lib/server/worldObservations'
import { linkedScenes, withStages } from '../src/lib/server/positionStages'
const root = new URL('../../../', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), 'utf8')
const load = (path: string) => JSON.parse(read(path + '.json'))
type Range = { lo: number; hi: number }
type Scene = Range & {
  day: number | null
  id: string
  people: string[]
  place: string
  title: string
  ref: string
  model?: Range
  basis: string
  why: string
  alternative?: string
  raw?: string
}
const html = read('output/chronologie/index.html')
const scenes: Scene[] = JSON.parse(html.split('const data=')[1]!.split(';\n')[0]!)
const original = new Map<string, Scene>(load('scripts/chronologie/scenes'))
const revised = new Map(scenes.map((s) => [s.id, s]))
assert.equal(revised.size, original.size)
const data: PositionCatalogue = {
  events: load('data/events/events'),
  chapters: load('data/chapters/chapters'),
  characters: load('data/characters/characters'),
}
const names = new Map<string, string>(
  load('data/characters/characters').map((p: { id: string; canonicalName: string }) => [
    p.id,
    p.canonicalName,
  ]),
)
const limit = Math.max(...data.events.map((e) => e.chapter))
const base = buildWorldTimeline(data.events, {
  targetEventId: data.events[0]!.id,
  revealedThroughChapter: limit,
})
data.transits = nenTransits(
  { chapters: data.chapters, abilities: load('data/abilities/abilities') },
  limit,
)
const index = visibleObservations(data, base)
const timeline = withStages(base, index)
const anchors = new Map<string, Scene[]>()
const sources = new Map<string, Scene[]>()
for (const chapter of data.chapters.filter((c) => c.number >= 359 && c.number <= 420)) {
  const list = chapter.timeline ?? []
  for (const [i, s] of list.entries()) {
    const scene = revised.get(chapter.number + '.' + i)!
    assert.equal(scene.ref, s.eventId ?? s.event, scene.id)
    const key = chapter.number + '/' + (s.eventId ?? 'scene-' + chapter.number + '-' + i)
    sources.set(key, [...(sources.get(key) ?? []), scene])
  }
  for (const e of data.events.filter((e) => e.chapter === chapter.number)) {
    const linked = linkedScenes(e, list)
    const rows = linked.flatMap((s) => sources.get(chapter.number + '/' + s.source) ?? [])
    if (rows.length) anchors.set(e.id, [...new Set(rows)])
  }
}
for (const m of timeline.moments) {
  const step = timeline.details.get(m.eventId)
  if (!step) continue
  const rows = sources.get(m.chapter + '/' + step.source)
  if (rows?.length === 1) anchors.set(m.eventId, rows)
}
function diff(a: string[], b: string[]) {
  return a.filter((id) => !b.includes(id))
}
function changes(s: Scene) {
  const old = original.get(s.id)!
  return {
    place: old.place !== s.place,
    added: diff(s.people, old.people),
    removed: diff(old.people, s.people),
  }
}
function bounds(rows: Scene[], simulate: boolean) {
  const day = rows[0]!.day
  if (!day || rows.some((s) => s.day !== day)) return
  const ranges = rows.map((s) => (simulate && s.model ? s.model : s))
  const start = (day - 1) * 24 - 12
  return {
    basis: 'bracketed' as const,
    earliest: start + Math.min(...ranges.map((r) => r.lo)) / 3600,
    latest: start + Math.max(...ranges.map((r) => r.hi)) / 3600,
  }
}
function display(t: WorldMoment['time']) {
  if (!t) return 'Hors voyage'
  const fmt = (h: number) => {
    const sec = Math.round((h + 12) * 3600)
    return (
      'J' + (Math.floor(sec / 86400) + 1) + ' ' + new Date(sec * 1000).toISOString().slice(11, 19)
    )
  }
  if (t.latest === null) return 'Dès ' + fmt(t.earliest)
  return fmt(t.earliest) + (t.latest === t.earliest ? '' : ' – ' + fmt(t.latest))
}
const oldTimes = new Map<string, Set<string>>()
for (const m of timeline.moments)
  for (const s of anchors.get(m.eventId) ?? []) {
    const times = oldTimes.get(s.id) ?? new Set()
    times.add(timeline.details.has(m.eventId) ? 'Étape sans heure' : display(m.time))
    oldTimes.set(s.id, times)
  }
const status = {
  POSSIBLE: 'Possible',
  PROBABLE: 'Probable',
  LAST_KNOWN: 'Dernier lieu connu',
  CONFIRMED: 'Attestée',
  UNKNOWN: 'Inconnue',
  CONFLICT: 'Conflit',
}
const refs = new Map(data.events.map((e) => [e.id, e.chapter + '.' + e.sequence]))
const effects: string[][] = []
function calculateMoments(simulate: boolean) {
  const times = new Map<string, WorldMoment>()
  for (const m of timeline.moments) {
    const rows = anchors.get(m.eventId)
    if (!rows) continue
    const time = bounds(rows, simulate)
    if (time) times.set(m.eventId, { ...m, time })
  }
  return times
}
function testClock(simulate: boolean) {
  const times = calculateMoments(simulate)
  const moments = timeline.moments.map((m) => times.get(m.eventId) ?? m)
  for (const target of times.values()) {
    if (timeline.details.has(target.eventId)) continue
    const old = timeline.moments.find((m) => m.eventId === target.eventId)!
    for (const [id, observations] of index) {
      const a = positionAt({ ...timeline, target: old }, observations)
      const b = positionAt({ ...timeline, moments, target }, observations)
      if (a.status === b.status) continue
      const support = new Set([...a.eventIds, ...b.eventIds, target.eventId])
      if ([...support].some((k) => !times.has(k))) continue
      const rows = [...support].flatMap((k) => anchors.get(k)!)
      if (rows.some((s) => changes(s).place || changes(s).removed.includes(id))) continue
      const ordered = moments.filter((m) => support.has(m.eventId))
      if (ordered.some((m, i) => i > 0 && m.time!.latest! < ordered[i - 1]!.time!.earliest))
        continue
      effects.push([
        simulate ? 'Simulation' : 'Bornes',
        refs.get(target.eventId)!,
        names.get(id)!,
        a.locationId ?? '—',
        status[a.status],
        status[b.status],
        display(old.time),
        display(target.time),
        rows.map((s) => s.id).join(', '),
      ])
    }
  }
}
testClock(false)
testClock(true)
const label = (ids: string[]) => ids.map((id) => names.get(id) ?? id).join(', ')
const report = scenes.map((s) => {
  const before = original.get(s.id)!
  const delta = changes(s)
  const flags = [
    delta.place ? 'Lieu' : '',
    delta.added.length || delta.removed.length ? 'Participants' : '',
    s.model ? 'Simulation' : '',
    s.alternative ? 'Réserve' : '',
  ].filter(Boolean)
  return [
    s.id,
    flags.join(' · '),
    s.title,
    [...(oldTimes.get(s.id) ?? [])].join(' / ') || 'Sans lien temporel',
    display(bounds([s], false)),
    s.model ? display(bounds([s], true)) : '—',
    before.place,
    s.place,
    label(s.people),
    label(delta.added),
    label(delta.removed),
    [s.basis, s.why, s.alternative].filter(Boolean).join(' · '),
  ]
})
const stats = {
  scenes: report.length,
  lieux: report.filter((r) => r[1]!.includes('Lieu')).length,
  participants: report.filter((r) => r[1]!.includes('Participants')).length,
  union: report.filter((r) => /Lieu|Participants/.test(r[1]!)).length,
  liees: oldTimes.size,
  modeles: scenes.filter((s) => s.model).length,
}
const dir = new URL('output/positions/', root)
mkdirSync(dir, { recursive: true })
writeFileSync(
  new URL('impact.html', dir),
  read('apps/web/scripts/position-impact.html').replace('/*DATA*/', () =>
    JSON.stringify({ stats, report, effects }).replaceAll('<', '\\u003c'),
  ),
)
process.stdout.write(JSON.stringify({ stats, effects: effects.length }) + '\n')
