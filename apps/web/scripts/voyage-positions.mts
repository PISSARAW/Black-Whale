import { deckNote } from '../src/lib/server/deckReview'
import { formatShipTime, type ShipTimeRange } from '../src/lib/positionTimes'
import { movementReviews } from '../src/lib/server/movementReview'
import { reviews, announcementReviews } from '../src/lib/server/positionReview'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  buildWorldTimeline,
  positionAt,
  nenTransits,
  type PositionResult,
  type WorldMoment,
} from '@black-whale/world-model'
import { type PositionCatalogue } from '../src/lib/server/worldObservations'
import { synchronizedPositions, type Frame } from '../src/lib/server/synchronizedPositions'
import { clockScenes, type ClockScene } from '../src/lib/server/scenePositions'
const root = fileURLToPath(new URL('../../../', import.meta.url))
const read = (path: string) => JSON.parse(readFileSync(root + 'data/' + path + '.json', 'utf8'))
const characters = read('characters/characters') as (PositionCatalogue['characters'][number] & {
  canonicalName: string
})[]
const chapters: PositionCatalogue['chapters'] = read('chapters/chapters')
const events: PositionCatalogue['events'] = read('events/events')
const fr = {
  ...JSON.parse(readFileSync(root + 'apps/web/src/lib/server/public-content.json', 'utf8')).fr,
  ...read('reading/voyage-scenes.fr'),
  'VIP Casino': 'Casino VIP',
  'Room 3101 (Heil-Ly Trap)': 'Chambre 3101 (piège des Heil-Ly)',
  'Central Police Station': 'Commissariat central',
  'VIP Jail': 'Prison VIP',
  'Banquet Hall': 'Salle de banquet',
  'Observation Deck': 'Terrasse d’observation',
  'Lifeboat Deck': 'Pont des canots de sauvetage',
  'Ministry of Justice': 'Ministère de la Justice',
  'Heil-Ly Secret Hideout': 'Cachette des Heil-Ly',
  'VIP Witness Protection Area': 'Protection des témoins VIP',
}
const places = new Map<string, string>(
  read('locations/locations').map((x: { id: string; name: string }) => [
    x.id,
    fr[x.name] ?? x.name,
  ]),
)
const limit = Math.max(...events.map((e) => e.chapter))
const base = buildWorldTimeline(events, {
  targetEventId: events[0]!.id,
  revealedThroughChapter: limit,
})
const transits = nenTransits({ chapters, abilities: read('abilities/abilities') }, limit)
const { index, timeline, frames, sceneTimes, deckNotes, deckEvent } = synchronizedPositions(
  { events, chapters, characters, transits },
  base,
)
const lookup = new Map(events.map((e) => [e.id, e]))
const names = Object.fromEntries(characters.map((p) => [p.id, p.canonicalName]))
const sources = new Map(clockScenes.map((s) => [s.id, s]))
const linked = new Set([...frames.values()].flatMap((f) => f.scenes.map((s) => s.id)))
function clock(h: number) {
  const sec = Math.round((h + 12) * 3600)
  return (
    'J' + (1 + Math.floor(sec / 86400)) + ' ' + new Date(sec * 1000).toISOString().slice(11, 19)
  )
}
function date(m: WorldMoment) {
  const t = m.time
  if (!t) return 'Hors voyage'
  if (t.latest === null) return 'Dès ' + clock(t.earliest)
  return clock(t.earliest) + (t.latest !== t.earliest ? ' – ' + clock(t.latest) : '')
}
const sceneWindows: Record<string, [number, number]> = {}
function windowLabel(range: ShipTimeRange) {
  const offset = (range.day - 1) * 86400
  const label = formatShipTime(range)
  sceneWindows[label] = [offset + range.lo, offset + range.hi]
  return label
}
const statuses = {
  CONFIRMED: 'Attestée',
  PROBABLE: 'Déduite',
  POSSIBLE: 'Supposée',
  LAST_KNOWN: 'Dernier lieu connu',
  UNKNOWN: 'Inconnue',
  CONFLICT: 'Contradiction',
}
const previous = new Map<string, { place: string; ref: string }>()
const rows: string[][] = []
const observed = new Set<string>()
function location(id: string) {
  const label = id
    .replace('tier-1-royal-residential-sector-room-', 'Chambre ')
    .replace(/^tier-(\d)$/, 'Niveau $1')
    .replace(/^tier-1-royal-residential-sector$/, 'Secteur royal')
  return label === id ? (places.get(id) ?? id) : label
}
function compare(a: string, b: string) {
  if (a === b) return 'Même lieu observé'
  if (
    a === 'black-whale-1' ||
    b === 'black-whale-1' ||
    a.startsWith(b + '-') ||
    b.startsWith(a + '-')
  )
    return 'Précision différente'
  return 'Changement déduit'
}
function change(id: string, r: PositionResult, ref: string) {
  const last = previous.get(id)
  if (r.status === 'CONFLICT') {
    previous.delete(id)
    return 'À résoudre'
  }
  if (r.status === 'UNKNOWN') return r.sourceIds.length ? 'Rupture' : ''
  if (r.status === 'LAST_KNOWN') return 'Présence actuelle inconnue'
  if (r.status === 'PROBABLE') return r.method === 'explicit' ? 'Lieu déduit' : 'Maintien déduit'
  if (r.status === 'POSSIBLE') return r.method === 'persistence' ? 'Maintien possible' : 'Indice'
  const place = r.locationId!
  previous.set(id, { place, ref })
  observed.add(id)
  return last ? compare(last.place, place) : 'Premier repère'
}
const counts: Record<string, number> = {}
function reference(f: Frame, scene: ClockScene | undefined, phase: boolean) {
  const event = lookup.get(f.moment.eventId)
  return scene
    ? scene.id + (phase ? (f.steps[0]?.before ? ' avant' : ' après') : '')
    : 'Év. ' + event!.chapter + '.' + event!.sequence
}
function rowInfo(f: Frame, id: string) {
  const event = lookup.get(f.moment.eventId)
  const step = f.steps.find((s) => s.people.includes(id))
  const scene = f.scenes.find((s) => s.title === step?.detail) ?? f.scenes[0]
  const phase = f.moment.eventId.startsWith('phase:')
  const ref = reference(f, scene, phase)
  const title =
    step?.detail ??
    (phase ? f.steps[0]?.detail : undefined) ??
    scene?.title ??
    fr[event!.title] ??
    event!.title
  return { ref, title, scene, phase, step }
}
function describe(s?: ClockScene) {
  if (!s) return ''
  return [s.basis, s.book, s.follow, s.alternative].filter(Boolean).join(' · ')
}
function evidenceFor(result: PositionResult) {
  return result.sourceIds.map((k) => (sources.has(k) ? 'Scène ' + k : k)).join(' / ')
}
function report(f: Frame, id: string) {
  const m = f.moment
  const { ref, title, step, scene, phase } = rowInfo(f, id)
  const times = scene && !phase ? sceneTimes.get(scene.id) : null
  const r = positionAt({ ...timeline, target: m }, index.get(id) ?? [])
  const last = previous.get(id)
  const inferred = change(id, r, ref)
  const diff = step?.moving?.includes(id) ? 'Changement montré' : inferred
  function lastObservation() {
    return last && step ? 'Dernière observation · ' + last.ref + ' · ' + location(last.place) : ''
  }
  const history = lastObservation()
  function positionState() {
    return step?.uncharted
      ? 'Attestée'
      : step?.place === null && step.moving?.includes(id)
        ? 'En transit'
        : statuses[r.status]
  }
  const state = positionState()
  const key = ref + '/' + id
  const review = reviews.get(key)
  const movement = movementReviews.get(key)
  const announcement = announcementReviews.get(key)
  const deck = m.eventId === deckEvent ? deckNotes.get(id) : undefined
  function evidenceSummary() {
    return [
      deck && deckNote(deck),
      history,
      evidenceFor(r),
      movement ?? announcement?.reason ?? review?.reason,
      step && !phase ? describe(scene) : '',
    ]
      .filter(Boolean)
      .join(' / ')
  }
  const evidence = evidenceSummary()
  function displayPlace() {
    return step?.uncharted ?? (r.locationId ? location(r.locationId) : '—')
  }
  const place = displayPlace()
  function reviewLabels() {
    return [
      times?.simulation ? windowLabel(times.simulation) : '',
      review ? (m.chapter <= 400 ? 'Livres' : 'Catalogue') : '',
      movement ? 'movement' : announcement ? 'announcement' : '',
    ]
  }
  counts[state] = (counts[state] ?? 0) + 1
  rows.push([
    String(m.chapter),
    ref,
    times ? windowLabel(times.reference) : date(m),
    id,
    state,
    place,
    diff,
    title,
    evidence,
    ...reviewLabels(),
  ])
}
for (const m of timeline.moments.filter((m) => m.chapter >= 359)) {
  const f = frames.get(m.eventId)!
  if (!m.time) {
    for (const p of characters)
      rows.push([
        String(m.chapter),
        'Ch. ' + m.chapter,
        'Hors voyage',
        p.id,
        'Hors voyage',
        '—',
        'Aucun instant à bord',
        'Souvenir de la Brigade',
        '',
      ])
    continue
  }
  for (const p of characters) report(f, p.id)
}
for (const p of characters) {
  for (const [i, leg] of (p.mapTrajectory ?? []).entries()) {
    const from = leg.fromChapterId.slice(3)
    if (leg.location === 'black-whale-unknown' || parseInt(from) > limit) continue
    const prior = p.mapTrajectory?.[i - 1]
    rows.push([
      String(Math.max(359, parseInt(from))),
      'Carte · ' + from,
      'Horaire non établi',
      p.id,
      'Supposée',
      location(leg.location),
      prior && prior.location !== leg.location ? 'Changement supposé' : 'Affectation possible',
      'Piste de carte · ' + (leg.note ?? 'Affectation non vérifiée'),
      prior ? 'Depuis ' + location(prior.location) : '',
    ])
  }
}
const seconds = (hours: number) => Math.round((hours + 12) * 3600)
const windows = Object.fromEntries(
  timeline.moments.flatMap((m) =>
    m.time
      ? [
          [
            date(m),
            [seconds(m.time.earliest), m.time.latest === null ? null : seconds(m.time.latest)],
          ],
        ]
      : [],
  ),
)
const data = { rows, names, windows: { ...windows, ...sceneWindows } }
const dir = root + 'output/positions/'
mkdirSync(dir, { recursive: true })
const html = readFileSync(new URL('./voyage-positions.html', import.meta.url), 'utf8')
writeFileSync(
  dir + 'index.html',
  html.replace('/*DATA*/', () => JSON.stringify(data).replaceAll('<', '\\u003c')),
)
process.stdout.write(
  JSON.stringify(
    {
      counts,
      events: timeline.moments.filter((m) => m.time && lookup.has(m.eventId)).length,
      linked: linked.size,
      observed: observed.size,
      people: characters.length,
      rows: rows.length,
    },
    null,
    2,
  ) + '\n',
)
