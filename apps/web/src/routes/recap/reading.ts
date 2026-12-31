import type { recapEdition } from './edition.server'
import { foldSearch } from '@black-whale/archive/search/text'
import { has } from '../timeline/parallel/score'
export type Edition = Awaited<ReturnType<typeof recapEdition>>
export type Scene = Edition['scenes'][number]
export type Film = Edition['films'][number]
export type Format = 'quick' | 'long' | 'archive'
export const sections = {
  all: ['L’essentiel', 'Highlights'],
  recent: ['Depuis ma dernière lecture', 'Since I last read'],
  plots: ['Intrigues', 'Storylines'],
  people: ['Personnages', 'Characters'],
  decks: ['Ponts', 'Tiers'],
  now: ['Situation actuelle', 'Current situation'],
  cinema: ['Cinéma', 'Cinema'],
}
export type Section = keyof typeof sections
export const pages = {
  ...sections,
  reading: ['Lecture', 'Reading'],
  map: ['Carte des liens', 'Connections'],
  film: ['Projection', 'Screening'],
  menu: ['Récapitulatif', 'Recap'],
  detail: ['La scène', 'Scene'],
}
export type Page = keyof typeof pages
export function selected(list: Scene[], filter: string, since: number) {
  return list.filter((s) => s.issue > since && (!filter || has(s, filter)))
}
export function lookup(data: Edition, query: string) {
  const words = foldSearch(query)
    .replace(/\b(chapitre|chapter|ch|chap)\b/g, '')
    .trim()
    .split(/\s+/)
  return data.scenes.filter((s) => {
    const topics = data.topics.filter((t) => has(s, t.id)).map((t) => t.label)
    const text = foldSearch(
      [
        s.issue,
        s.number,
        s.title,
        s.name,
        s.label,
        s.where,
        s.body,
        s.line,
        ...topics,
        ...s.facets.map((t) => t.name),
      ].join(' '),
    )
    return words.every((w) => text.includes(w))
  })
}
// Keep the order of disclosure. Reserve the last slot for the latest development.
export function montage(list: Scene[], mode: Format) {
  const n = mode === 'quick' ? 5 : 26
  if (mode === 'archive' || list.length <= n) return list
  const result: Scene[] = []
  for (let i = 0; i < n - 1; i++) {
    const first = Math.floor((i * (list.length - 1)) / (n - 1))
    const end = Math.floor(((i + 1) * (list.length - 1)) / (n - 1))
    const choices = list.slice(first, end)
    result.push(choices.reduce((a, b) => (a.weight > b.weight ? a : b)))
  }
  return [...result, list[list.length - 1]!]
}
export function moments(items: Scene[]) {
  const best = items.filter((s) => s.weight === 3)
  if (items.length <= 12 || best.length < 4) return items
  const shots = best.filter((s) => s.issue >= 357)
  const last = items.at(-1)!
  return [...new Set([...(shots.length >= 4 ? shots : best), last])]
}
export function neighbors(data: Edition, scene: Scene, fr: boolean) {
  const connected = data.edges.filter((e) => e.from === scene.id || e.to === scene.id)
  const others = data.scenes.filter((other) => other.tracks.some((t) => scene.tracks.includes(t)))
  const index = others.indexOf(scene)
  const result = connected.flatMap((e) => {
    const shot = data.scenes.find((s) => s.id === (e.from === scene.id ? e.to : e.from))
    const label =
      e.kind === 'cause' ? (fr ? 'Conséquence' : 'Consequence') : fr ? 'Croisement' : 'Intersection'
    return shot
      ? [{ shot, label: e.kind === 'cause' && e.to === scene.id ? 'Cause' : label, why: e.reason }]
      : []
  })
  const adjacent = [others[index - 1], others[index + 1]]
  adjacent.forEach((s, i) => {
    if (!s || result.some((r) => r.shot.id === s.id)) return
    const label = fr ? ['Avant', 'Après'] : ['Earlier', 'Later']
    const why =
      data.topics.find((t) => s.tracks.includes(t.id) && scene.tracks.includes(t.id))?.label ?? ''
    result.push({ shot: s, label: label[i]!, why })
  })
  return result
}
export function peopleChanges(data: Edition, from: number) {
  const seen = new Set<string>()
  return data.scenes.flatMap((shot) =>
    shot.people.flatMap((p) => {
      if (seen.has(p.id)) return []
      seen.add(p.id)
      return shot.issue > from ? [{ actor: p, shot }] : []
    }),
  )
}
export function urlFor(story: string, chapter: number) {
  return '/recap?story=' + encodeURIComponent(story || 'all') + '&chapter=' + chapter
}
export function sentence(s: Scene) {
  const text = s.text.trim()
  if (text.length < 205) return text
  return text.match(/^.{33,194}?[.!?](?=\s)/u)?.[0] ?? s.line
}
export function seconds(mode: Format, n: number) {
  if (mode === 'quick') return Math.min(30, n * 8)
  return mode === 'long' ? Math.min(300, n * 14) : n * 12
}
export function timestamp(n: number) {
  return Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
}
