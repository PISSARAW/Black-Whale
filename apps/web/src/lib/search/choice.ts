import type { Locale } from '$lib/i18n/config'
import { sectionOf, type Section } from './sections'
import type { SearchResponse, SearchResult } from './types'

const prompts: Record<Section, [string, string]> = {
  all: ['Which result do you mean?', 'Quel résultat cherchez-vous ?'],
  character: ['Which character do you mean?', 'Quel personnage cherchez-vous ?'],
  place: ['Which place do you mean?', 'Quel lieu cherchez-vous ?'],
  faction: ['Which faction do you mean?', 'Quelle faction cherchez-vous ?'],
  ability: ['Which Nen ability do you mean?', 'Quelle capacité de Nen cherchez-vous ?'],
  event: ['Which event do you mean?', 'Quel événement cherchez-vous ?'],
  chapter: ['Which chapter do you mean?', 'Quel chapitre cherchez-vous ?'],
  film: ['Which film do you mean?', 'Quel film cherchez-vous ?'],
  game: ['Which game do you mean?', 'Quel jeu cherchez-vous ?'],
  page: ['Which tool do you mean?', 'Quel outil cherchez-vous ?'],
}

export function choicePrompt(items: SearchResult[], locale: Locale) {
  const section = items.length ? sectionOf(items[0]) : 'all'
  const common = items.every((item) => sectionOf(item) === section)
  return prompts[common ? section : 'all'][locale === 'fr' ? 1 : 0]
}

export function choiceHref(
  query: string,
  id: string,
  { tab = 'all', page = 1, nav }: { tab?: Section; page?: number; nav?: string } = {},
) {
  const params = new URLSearchParams({ q: query.trim(), tab, choice: id })
  if (nav) params.set('nav', nav)
  if (page > 1) params.set('p', String(page))
  return '/results?' + params
}

export function suggestionHref(query: string, response: SearchResponse | null, item: SearchResult) {
  const grouped = response?.results.slice(0, response.ambiguousCount ?? 0)
  return grouped?.some((candidate) => candidate.id === item.id)
    ? choiceHref(query, item.id, { nav: response?.nav })
    : item.href
}

export function refine(response: SearchResponse | null, id: string | null) {
  const selected = response?.results
    .slice(0, response.ambiguousCount ?? 0)
    .find((item) => item.id === id)
  if (!response || !selected) return { response, selected: null }
  return { response: { ...response, total: 1, results: [selected], ambiguousCount: 0 }, selected }
}
