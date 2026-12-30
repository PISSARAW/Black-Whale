import type { Locale } from '$lib/i18n/config'
import { parseSpoilerChapter } from './spoiler'
import { council, justiceName } from './warPeople'
import { relations } from './warRelations'

import { compare, hunt, maxSteps, troupe, type Tie } from '$lib/scenarios/model'

async function participants(chapter: number, locale: Locale) {
  const fr = locale === 'fr'
  const names = new Map([
    ['justice-bureau', justiceName(locale)],
    ['phantom-troupe', fr ? 'Brigade fantôme' : 'Phantom Troupe'],
    ['mafia-xiyu', fr ? 'Famille Xi-Yu' : 'Xi-Yu Family'],
    ['mafia-char', fr ? 'Famille Cha-R' : 'Cha-R Family'],
    ['mafia-heilly', fr ? 'Famille Heil-Ly' : 'Heil-Ly Family'],
  ])
  for (const prince of await council(chapter, locale)) {
    if (prince.status?.state !== 'death') names.set(prince.id, prince.name)
  }
  const ties = relations(locale).filter(
    (t) => t.chapter <= chapter && names.has(t.from) && names.has(t.to),
  )
  const actors = [...new Set(ties.flatMap((t) => [t.from, t.to]))].map((id) => ({
    id,
    name: names.get(id)!,
  }))
  return { actors, ties }
}

function settings(params: URLSearchParams) {
  const steps = Math.min(maxSteps, parseSpoilerChapter(params.get('steps')) ?? 3)
  const response = [0.25, 0.5, 0.75].find((r) => r === Number(params.get('response'))) ?? 0.75
  const stance = params.get('stance') === 'against' ? -100 : 100
  return { steps, response, stance }
}

// Only open the featured decision on a fresh visit. Explicit links retain their assumptions.
function initialDecision(ties: Tie[], params: URLSearchParams) {
  if (['source', 'stance', 'response', 'steps', 'omit', 'story'].some((key) => params.has(key)))
    return params
  if (!ties.some((t) => t.id === hunt)) return params
  return new URLSearchParams({ source: troupe, response: '0.5', omit: hunt })
}

export async function scenarios(chapter: number, locale: Locale, params: URLSearchParams) {
  const { actors, ties } = await participants(chapter, locale)
  params = initialDecision(ties, params)
  const source = params.get('source') ?? actors[0]?.id ?? ''
  const selected = actors.find((a) => a.id === source)
  const omitted = ties.find((t) => t.id === params.get('omit'))?.id ?? ''
  const model = { source: selected?.id ?? '', ...settings(params), omitted }
  const rows = selected ? compare(actors, ties, model) : []
  const story = ties.find((t) => t.id === params.get('story'))?.id
  return { actors, model, rows, ties, story }
}
