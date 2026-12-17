import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  buildWorldTimeline,
  positionAt,
  nenTransits,
  type PositionResult,
  type WorldMoment,
} from '@black-whale/world-model'
import { visibleObservations, type PositionCatalogue } from '../src/lib/server/worldObservations'
import { withStages, linkedScenes } from '../src/lib/server/positionStages'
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
const index = visibleObservations({ events, chapters, characters, transits }, base)
const timeline = withStages(base, index)
const lookup = new Map(events.map((e) => [e.id, e]))
const names = Object.fromEntries(characters.map((p) => [p.id, p.canonicalName]))
const precise: Record<string, string> = {
  '373.1': 'Couloir devant la 1001',
  '386.1': 'Couloir devant la 1007',
  '420.4 avant 1': 'Escalier de secours du casino',
  '419.2': 'Couloir VVIP',
  '419.3': 'Couloir VVIP',
  '383.1 après 2': 'Canot hors du navire',
}
const sources = new Map<string, string>()
for (const event of events) sources.set(event.id, fr[event.title] ?? event.title)
const linked = new Set<string>()
for (const c of chapters) {
  for (const [i, s] of (c.timeline ?? []).entries())
    sources.set(s.eventId ?? 'scene-' + c.number + '-' + i, fr[s.event] ?? s.event)
  for (const e of events.filter((e) => e.chapter === c.number)) {
    for (const s of linkedScenes(e, c.timeline ?? [])) linked.add(s.source)
  }
}
for (const step of timeline.details.values()) linked.add(step.source)
const verified: Record<string, string> = {
  'scene-373-0': 'Livres · t. 36, p. 48–49',
  'scene-373-2': 'Livres · t. 36, p. 56–57',
  'scene-374-2': 'Livres · t. 36, p. 76–77',
  'scene-374-3': 'Livres · t. 36, p. 78–79',
}
function clock(h: number) {
  const min = Math.round((h + 12) * 60)
  return (
    'J' +
    (1 + Math.floor(min / 1440)) +
    ' ' +
    String(Math.floor(min / 60) % 24).padStart(2, '0') +
    'h' +
    String(min % 60).padStart(2, '0')
  )
}
function date(m: WorldMoment) {
  const t = m.time
  if (!t) return 'Hors voyage'
  if (timeline.details.has(m.eventId)) return 'Heure non précisée'
  const span =
    t.latest === null
      ? 'Dès ' + clock(t.earliest)
      : clock(t.earliest) + (t.latest !== t.earliest ? ' – ' + clock(t.latest) : '')
  return (
    span +
    ' · ' +
    { bracketed: 'bornes', derived: 'déduit', stated: 'indiqué' }[t.basis] +
    (t.source === 'community' ? ' (communauté)' : '')
  )
}
const statuses = {
  CONFIRMED: 'Attestée',
  PROBABLE: 'Probable',
  POSSIBLE: 'Possible',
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
const shown: Record<string, string[]> = {
  '359.5': ['kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '366.4': ['kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '373.1': ['musse', 'prince-camilla'],
  '373.2': ['prince-camilla'],
  '383.1': ['prince-kacho', 'prince-fugetsu'],
  '386.1': ['shikaku'],
  '390.2': ['prince-zhanglei'],
  '419.5': ['prince-tserriednich'],
  '420.4': ['prince-tserriednich'],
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
  if (r.status === 'PROBABLE') return 'Maintien probable'
  if (r.status === 'POSSIBLE') return r.method === 'persistence' ? 'Maintien possible' : 'Indice'
  const place = r.locationId!
  previous.set(id, { place, ref })
  observed.add(id)
  return last ? compare(last.place, place) : 'Premier repère'
}
const counts: Record<string, number> = {}
for (const m of timeline.moments.filter((m) => m.chapter >= 359)) {
  const step = timeline.details.get(m.eventId)
  const e = lookup.get(m.eventId.split('#')[0]!)!
  const ref =
    e.chapter +
    '.' +
    e.sequence +
    (step ? (step.after ? ' après ' : ' avant ') + (Number(m.eventId.split('#')[1]) + 1) : '')
  const title = step?.detail ?? fr[e.title] ?? e.title
  for (const p of characters) {
    if (step && !step.people.includes(p.id)) continue
    if (!m.time) {
      rows.push([
        String(m.chapter),
        ref,
        date(m),
        p.id,
        'Hors voyage',
        '—',
        'Aucun instant à bord',
        title,
        '',
      ])
      continue
    }
    const r = positionAt({ ...timeline, target: m }, index.get(p.id) ?? [])
    const last = previous.get(p.id)
    const inferred = change(p.id, r, ref)
    const moved =
      step?.moving?.includes(p.id) ||
      (!step && r.status === 'CONFIRMED' && shown[ref]?.includes(p.id))
    const diff = moved ? 'Changement montré' : inferred
    const evidence = r.sourceIds
      .map((s) => [verified[s], s, sources.get(s)].filter(Boolean).join(' · '))
      .join(' / ')
    const prior =
      last && r.status === 'CONFIRMED' ? 'Depuis ' + last.ref + ' · ' + location(last.place) : ''
    const state = step && !step.place ? 'En transit' : statuses[r.status]
    const detail =
      (m.chapter !== 386 || p.id === 'shikaku') &&
      ['Attestée', 'En transit', 'Possible'].includes(state) &&
      r.method !== 'persistence'
        ? precise[ref]
        : undefined
    counts[state] = (counts[state] ?? 0) + 1
    rows.push([
      String(m.chapter),
      ref,
      date(m),
      p.id,
      state,
      detail ?? (r.locationId ? location(r.locationId) : '—'),
      diff,
      title,
      [prior, evidence].filter(Boolean).join(' / '),
    ])
  }
}
// These cutaways have their own location evidence but no reliable position in the global order.
const isolated = new Set([
  'scene-363-0',
  'scene-367-1',
  'scene-368-2',
  'scene-370-0',
  'scene-370-2',
  'scene-377-0',
  'day8-aura-disturbance-room-1014',
  'day9-justice-fugetsu-case',
  'day9-room1014-nen-class',
  'day9-room1004-guard-analysis',
  'day9-rihan-room1005-analysis',
  'day9-1000-room1007-investigation',
  'day10-1130-room1007-aura-reaction',
  'day10-room1007-justice-inspection',
  'day10-tyson-birthday',
  'day10-luini-cha-r-entry',
  'day10-nobunaga-kills-luini',
  'day10-hinrigh-heilly-office-inspection',
  'day10-heilly-monitoring-room',
  'scene-404-0',
  'scene-404-3',
  'scene-405-3',
  'scene-406-1',
  'scene-409-0',
])
for (const c of chapters.filter((c) => c.number >= 359)) {
  for (const [i, s] of (c.timeline ?? []).entries()) {
    const source = s.eventId ?? 'scene-' + c.number + '-' + i
    if (linked.has(source) || verified[source]) continue
    const separate = isolated.has(source) && s.location
    for (const id of s.charactersInvolved ?? [])
      rows.push([
        String(c.number),
        c.number + ' · scène ' + (i + 1),
        s.storyDate ?? 'Non synchronisée',
        id,
        separate ? 'Scène isolée' : 'À recouper',
        s.location ?? '—',
        separate ? 'Ordre non établi' : 'Lieu de la scène uniquement',
        fr[s.event] ?? s.event,
        source,
      ])
  }
}
for (const p of characters) {
  for (const [i, leg] of (p.mapTrajectory ?? []).entries()) {
    const from = leg.fromChapterId.slice(3)
    if (parseInt(from) < 359 || leg.location === 'black-whale-unknown') continue
    const prior = p.mapTrajectory?.[i - 1]
    rows.push([
      from.split('.')[0]!,
      from,
      'Horaire non établi',
      p.id,
      'Piste de carte',
      location(leg.location),
      prior && prior.location !== leg.location ? 'Changement supposé' : 'Affectation possible',
      leg.note ?? 'Trajet non qualifié',
      prior ? 'Depuis ' + location(prior.location) : '',
    ])
  }
}
const data = { rows, names }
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
      events: timeline.moments.filter((m) => m.time && !timeline.details.has(m.eventId)).length,
      linked: linked.size,
      observed: observed.size,
      people: characters.length,
      rows: rows.length,
    },
    null,
    2,
  ) + '\n',
)
