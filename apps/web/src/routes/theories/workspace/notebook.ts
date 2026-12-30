import type { Snippet } from 'svelte'
import type { PageData } from '../../mysteries/[slug]/$types'
import { actorName, preferredPair } from './library'

// Only the canonical theory route loads the scenario, voting and discussion data.
export type FullTheory = {
  assessment: Snippet
  investigation: Snippet
  appendix: Snippet
  discussion: boolean
}

export type Track = PageData['cards'][number]
export type NotebookLocale = 'fr' | 'en'
type Identified = { id: string }

const featured = ['bw-002', 'bw-006', 'bw-001', 'silent-majority-kurapika', 'bw-005', 'bw-007']

export function orderedTracks<T extends Identified>(cards: T[]) {
  const rank = (card: T) => {
    const index = featured.indexOf(card.id)
    return index < 0 ? featured.length : index
  }
  return [...cards].sort((a, b) => rank(a) - rank(b))
}

type NamedTrack = Pick<Track, 'id' | 'actor' | 'title'>

export function trackName(card: NamedTrack, locale: NotebookLocale, cards: NamedTrack[]) {
  const name = card.actor && actorName(card.actor)
  if (!name || !card.title[locale].includes(name)) return undefined
  const repeated = cards.some(
    (other) =>
      other.id !== card.id && other.actor === card.actor && other.title[locale].includes(name),
  )
  return repeated ? undefined : name
}

export function comparisonTarget<T extends Identified>(
  cards: T[],
  active: string,
  saved: string[],
) {
  const ids = cards.map((c) => c.id)
  const pair = preferredPair(ids, saved.includes(active) ? saved : [])
  return (
    cards.find((c) => c.id !== active && pair.includes(c.id)) ?? cards.find((c) => c.id !== active)
  )
}

export function notebookPath(
  { path, chapter }: { path: string; chapter: number },
  pair: string[],
  reading = false,
) {
  const [track, compared] = pair
  const params = new URLSearchParams({ chapter: String(chapter), track })
  if (compared && compared !== track) params.set('compare', compared)
  if (reading) params.set('mode', 'read')
  return path + '?' + params
}

export function selectPair<T extends Identified>(
  cards: T[],
  track: string | null,
  compared: string | null,
) {
  const selected = cards.find((c) => c.id === track)
  const active = selected ?? cards[0]
  const other = selected ? cards.find((c) => c.id === compared && c.id !== active.id) : undefined
  return { active, other }
}

export function nextSelection(selected: string, active: string, other?: string) {
  if (!other) return [selected]
  return [selected, selected === other ? active : other]
}

export function chapterLinks(card: Track, points: { review: Track['review'] }[] = [card]) {
  const refs = points.flatMap(
    ({ review }) =>
      review?.references.flatMap((r) =>
        typeof r.number === 'number' && r.path ? [{ number: r.number, href: r.path }] : [],
      ) ?? [],
  )
  return [...new Map([...card.references, ...refs].map((r) => [r.number, r])).values()].sort(
    (a, b) => a.number - b.number,
  )
}

export const verdicts = {
  unknown: { fr: 'Indices insuffisants', en: 'Insufficient evidence' },
  open: { fr: 'En débat', en: 'Open' },
  confirmed: { fr: 'Confirmée', en: 'Confirmed' },
  refuted: { fr: 'Réfutée', en: 'Refuted' },
  conflict: { fr: 'Preuves contradictoires', en: 'Conflicting evidence' },
}
