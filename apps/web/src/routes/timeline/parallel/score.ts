import type { soundtrack } from './score.server'
import { foldSearch } from '@black-whale/archive/search/text'
export type Score = Awaited<ReturnType<typeof soundtrack>>
export type Shot = Score['scenes'][number]
export type Edge = Score['edges'][number]
export type Lane = { id: string; label: string; color: string; actor: string }
export type Scale = 'chapter' | 'day' | 'hour'
export type Mode = 'stories' | 'people' | 'decks' | 'cross' | 'cause' | 'play'
export type Kind = 'actor' | 'room' | 'deck' | 'group'
export type Facet = { id: string; name: string }
export const colors = ['#d9b469', '#77c1bb', '#d88d79', '#98aedf', '#9fca8a', '#c2a4d5']
export const modes = {
  stories: ['Intrigues', 'Storylines'],
  people: ['Personnages', 'Characters'],
  decks: ['Ponts', 'Tiers'],
  cross: ['Croisements', 'Intersections'],
  cause: ['Conséquences', 'Consequences'],
  play: ['Lecture', 'Playback'],
}
export const scales = {
  chapter: ['Chapitres', 'Chapters'],
  day: ['Jours', 'Days'],
  hour: ['Heures', 'Hours'],
}
export const kinds = {
  actor: ['Personnage', 'Character'],
  group: ['Faction', 'Faction'],
  room: ['Lieu', 'Place'],
  deck: ['Pont', 'Tier'],
}
export function clock(n: number) {
  return [Math.floor(n / 60) % 24, n % 60].map((i) => String(i).padStart(2, '0')).join(':')
}
export function moment(e: Shot, fr: boolean) {
  const { minutes, until, day, approx } = e.time
  if (!day) return ''
  const end = until !== undefined ? '–' + clock(until) : ''
  const hm = minutes === undefined ? '' : ' · ' + clock(minutes) + end
  return (approx ? '≈ ' : '') + (fr ? 'Jour ' : 'Day ') + day + hm
}
export function simultaneous(a: Shot, b: Shot) {
  const known = (s: Shot) =>
    !s.time.approx && s.time.minutes !== undefined && s.time.until === undefined
  return a.id !== b.id && known(a) && known(b) && a.time.minutes === b.time.minutes
}
export function facets(scenes: Shot[], kind: Kind) {
  const names = new Map<string, Facet>()
  for (const s of scenes)
    for (const t of s.facets) if (t.id.startsWith(kind + ':')) names.set(t.id, t)
  return [...names.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }))
}
function facetLanes(scenes: Shot[], kind: Kind): Lane[] {
  return facets(scenes, kind).map((tag, i) => ({
    id: tag.id,
    label: tag.name,
    color: colors[i % colors.length]!,
    actor: kind === 'actor' ? tag.id.slice(6) : '',
  }))
}
export function options(data: Score, mode: Mode): Lane[] {
  if (mode === 'people') return facetLanes(data.scenes, 'actor')
  if (mode === 'decks') return facetLanes(data.scenes, 'deck')
  return data.topics
}
export function has(s: Shot, id: string) {
  return s.tracks.some((t) => t === id) || s.facets.some((f) => f.id === id)
}
export function byTime(a: Shot, b: Shot) {
  return (
    (a.time.day ?? 999) - (b.time.day ?? 999) ||
    (a.time.minutes ?? 1e6) - (b.time.minutes ?? 1e6) ||
    a.issue - b.issue ||
    a.sequence - b.sequence
  )
}
export function findShots(data: Score, query: string) {
  const words = foldSearch(query)
    .replace(/\b(chapitre|chapter|ch|chap)\b/g, '')
    .trim()
    .split(/\s+/)
  return data.scenes.filter((s) => {
    const labels = data.topics.filter((t) => has(s, t.id)).map((t) => t.label)
    const text = foldSearch(
      [
        s.number,
        s.issue,
        s.name,
        s.where,
        s.short,
        s.text,
        ...labels,
        ...s.facets.map((t) => t.name),
      ].join(' '),
    )
    return words.every((w) => text.includes(w))
  })
}
export function opener(scenes: Shot[]) {
  const latest = scenes.at(-1)?.issue ?? 0
  const priority =
    latest >= 407 ? ['410.1', '407.1'] : ['388.1', '385.1', '371.1', '369.4', '359.2']
  for (const code of priority) {
    const e = scenes.find((s) => s.code === code)
    if (e) return e
  }
  return scenes.at(-1)
}
export function initialTracks(shot: Shot | undefined, lanes: Lane[]) {
  if (!shot) return []
  const order =
    shot.number >= 407
      ? ['mafia-war', 'morena-borksen', 'royal', 'nen-classes']
      : shot.number >= 368
        ? ['nen-classes', 'mafia-war', 'royal', 'prince']
        : ['sailing', 'woble', 'royal', 'hisoka']
  const shared = order.some((id) => has(shot, id))
  const list = [...(shared ? [] : shot.tracks), ...order, ...lanes.map((l) => l.id)]
  return [...new Set(list)]
    .filter((id) => lanes.some((l) => l.id === id))
    .slice(0, shot.code === '359.2' ? 3 : 4)
}

function band(s: Shot, scale: Scale, fr: boolean) {
  if (scale === 'chapter') return 'Ch. ' + s.issue
  if (s.time.day === undefined) return fr ? 'Jour inconnu' : 'Unknown day'
  const d = (fr ? 'J' : 'D') + s.time.day
  if (scale === 'day') return (fr ? 'Jour ' : 'Day ') + s.time.day
  if (s.time.minutes === undefined) return d + (fr ? ' · heure inconnue' : ' · time unknown')
  return d + ' · ' + clock(s.time.minutes).slice(0, 2) + ':00'
}
export type Clip = { shot: Shot; row: number; start: number }
export function scoreLayout(items: Shot[], lanes: Lane[], view: { fr: boolean; scale: Scale }) {
  const clips: Clip[] = []
  let length = 0
  const groups = new Map<string, Shot[]>()
  for (const s of items) {
    const label = band(s, view.scale, view.fr)
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label)!.push(s)
  }
  const bands = [...groups].map(([label, shots]) => {
    const start = length
    const next = lanes.map(() => start)
    let last: Shot | undefined
    let floor = start
    for (const shot of shots) {
      const indices = lanes.flatMap((l, i) => (has(shot, l.id) ? [i] : []))
      // In voyage time a later timestamp must not be packed left of an earlier one.
      if (view.scale !== 'chapter' && last && last.time.minutes !== shot.time.minutes)
        floor = length
      const slot = Math.max(floor, ...indices.map((i) => next[i]!))
      last = shot
      for (const row of indices) {
        clips.push({ shot, row, start: slot })
        next[row] = slot + 1
      }
      length = Math.max(length, slot + 1)
    }
    return { label, shots, start, size: length - start }
  })
  return { length, bands, clips }
}
export function connectors(clips: Clip[], edges: Edge[]) {
  const links = edges.flatMap((edge) => {
    const a = clips.find((c) => c.shot.id === edge.from)
    const b = clips.find((c) => c.shot.id === edge.to)
    return a && b ? [{ a, b, edge }] : []
  })
  return links
}
