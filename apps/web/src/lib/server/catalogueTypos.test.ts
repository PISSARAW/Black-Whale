import { verifyHistory } from './catalogueHistoryFixtures'
import { it, expect } from 'vitest'
import { writeFileSync } from 'node:fs'
import { refine, suggestionHref } from '$lib/search/choice'
import { resultMeta } from '$lib/search/resultMeta'
import type { Locale } from '$lib/i18n/config'
import type { SearchResponse } from '$lib/search/types'
import { foldSearch } from '@black-whale/archive/search/text'
import { sectionOf } from '$lib/search/sections'
import { loadSearchCatalog } from './siteSearchCatalog'
import type { SearchDocument } from './siteSearchRanking'
import { createSiteSearch } from './siteSearch'

function generator(seed: number) {
  return (max: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * max)
  }
}

// Independent full matrix to ensure that random edits never cancel each other.
function edits(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i + j),
  )
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      )
      if (i >= 2 && j >= 2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}

function mutate(query: string, random: (n: number) => number) {
  const letters = [...query]
  const i = random(letters.length)
  if (!/\p{L}/u.test(letters[i])) return query
  const next = String.fromCharCode(97 + random(26))
  switch (random(4)) {
    case 0:
      letters.splice(i, 0, next)
      break
    case 1:
      if (letters.length <= 3) return query
      letters.splice(i, 1)
      break
    case 2:
      letters[i] = next
      break
    case 3:
      if (!letters[i + 1] || !/[a-z]/.test(letters[i + 1])) return query
      ;[letters[i], letters[i + 1]] = [letters[i + 1], letters[i]]
      break
  }
  return foldSearch(letters.join(''))
}

function typo(name: string, random: (n: number) => number) {
  const n = name.length < 10 ? 2 : 2 + random(name.length < 16 ? 2 : 3)
  let query = name
  for (let k = 1, attempts = 0; k <= n; attempts++) {
    if (attempts > 500) throw Error('Could not generate typos for ' + name)
    const changed = mutate(query, random)
    if (changed === query || edits(name, changed) !== k) continue
    query = changed
    k++
  }
  return { query, errors: n }
}

function* cases(doc: SearchDocument) {
  for (const locale of ['fr', 'en'] as const) {
    const labels = [locale === 'fr' ? doc.titleFr : doc.titleEn]
    if (doc.chapterTitles) labels.push(doc.chapterTitles[locale === 'fr' ? 1 : 0])
    for (const label of labels) yield { locale, name: foldSearch(label) }
  }
}

function diagnosis(winner: SearchDocument | undefined, name: string, query: string) {
  if (!winner) return 'missing'
  const labels = [...cases(winner)].map((row) => row.name)
  if (labels.includes(name)) return 'same title'
  const alternatives = [...labels, ...(winner.aliases ?? []), ...(winner.uncappedAliases ?? [])]
  const best = Math.min(...alternatives.map((label) => edits(foldSearch(label), query)))
  const intended = edits(name, query)
  if (best === intended) return 'equal distance'
  return best < intended ? 'closer spelling' : 'ranking error'
}

function verifyChoices(response: SearchResponse, query: string, locale: Locale) {
  const items = response.results.slice(0, response.ambiguousCount ?? 0)
  if (!items.length) return
  verifyHistory(response)
  const labels = items.map((item) => item.title + ' · ' + resultMeta(item, locale))
  expect(new Set(labels).size, query + ' — ' + labels.join(' / ')).toBe(items.length)
  for (const item of items) {
    const url = new URL(suggestionHref(query, response, item), 'https://example.test')
    expect(url.searchParams.get('q')).toBe(query)
    expect(refine(response, url.searchParams.get('choice')).response?.results).toEqual([item])
  }
}

it('audits random spelling errors across the bilingual catalogue', async () => {
  const seed = Number(process.env.BW_SEED ?? 20261218)
  const random = generator(seed)
  const catalogue = await loadSearchCatalog()
  const byId = new Map(catalogue.documents.map((doc) => [doc.id, doc]))
  const search = createSiteSearch({ catalogue: async () => catalogue, interpret: async () => null })
  const rows = []
  for (const doc of catalogue.documents) {
    for (const { locale, name } of cases(doc)) {
      const { query, errors } = typo(name, random)
      const result = await search({ query, locale, cap: undefined, semantic: true })
      verifyChoices(result, query, locale)
      const first = result.results[0]?.id
      const rank = result.results.findIndex((r) => r.id === doc.id) + 1
      const status = rank === 1 ? 'first' : diagnosis(byId.get(first), name, query)
      rows.push({
        id: doc.id,
        kind: sectionOf(doc),
        locale,
        name,
        query,
        errors,
        first,
        rank,
        groupSize: result.ambiguousCount ?? 0,
        top: result.results[0]?.title,
        status,
      })
    }
  }
  const failures = rows.filter((r) => r.rank !== 1)
  const report = process.env.BW_SEARCH_REPORT
  if (report) writeFileSync(report, JSON.stringify({ seed, documents: byId.size, rows }, null, 2))
  // A title shared by several decks or chapters cannot identify a unique row.
  // A different label may also be at least as close to the corrupted input.
  expect(
    failures.filter((row) => row.status === 'ranking error' || row.status === 'missing'),
  ).toEqual([])
  expect(failures.filter((row) => !row.rank || row.rank > row.groupSize)).toEqual([])
}, 180000)

const questions = {
  character: ['Qui est {} ?', 'Who is {}?'],
  place: ['Où se trouve {} sur le bateau ?', 'Where is {} on the ship?'],
  faction: ['Quels sont les membres de la faction {} ?', 'Who belongs to the faction {}?'],
  ability: ['Comment fonctionne la capacité de Nen {} ?', 'How does the Nen ability {} work?'],
  event: ['Que se passe-t-il pendant l’événement {} ?', 'What happened during the event {}?'],
  chapter: ['Peux-tu résumer le chapitre {} ?', 'Can you summarize the chapter {}?'],
  film: ['Où puis-je regarder le film {} ?', 'Where can I watch the movie {}?'],
  game: ['Comment jouer au jeu {} ?', 'How do I play the game {}?'],
  page: ['Comment utiliser l’outil {} ?', 'How do I use the tool {}?'],
  all: ['Que peux-tu me dire sur {} ?', 'What can you tell me about {}?'],
}

const conversational = {
  character: ['Où est {} ?', 'Where is {}?'],
  place: ['Peux-tu me montrer le lieu {} ?', 'Could you show me the location {}?'],
  faction: ['Qui fait partie du groupe {} ?', 'Who are the members of {}?'],
  ability: ['À quoi sert {} ?', 'How does {} work?'],
  event: ['Peux-tu me résumer {} ?', 'Could you summarize {}?'],
  chapter: ['Où puis-je trouver {} ?', 'Where can I find {}?'],
  film: ['Où peut-on voir {} ?', 'Where can I watch {}?'],
  game: ['Comment jouer à {} ?', 'How can I play {}?'],
  page: ['Peux-tu ouvrir {} s’il te plaît ?', 'Could you open {} please?'],
  all: questions.all,
}

const seeds = { typed: 20261218, open: 936471, conversational: 827316 }
it.each(['typed', 'open', 'conversational'] as const)(
  'audits %s natural questions with multiple errors',
  async (mode) => {
    const catalogue = await loadSearchCatalog()
    const search = createSiteSearch({
      catalogue: async () => catalogue,
      interpret: async () => null,
    })
    const random = generator(seeds[mode])
    const templates = mode === 'conversational' ? conversational : questions
    const rows = []
    for (const doc of catalogue.documents) {
      for (const { locale, name } of cases(doc)) {
        const { query: subject, errors } = typo(name, random)
        const kind = sectionOf(doc)
        const template = templates[mode === 'open' ? 'all' : kind][locale === 'fr' ? 0 : 1]
        const query = template.replace('{}', subject)
        const result = await search({ query, locale, cap: undefined, semantic: true })
        verifyChoices(result, query, locale)
        const rank = result.results.findIndex((item) => item.id === doc.id) + 1
        const group = result.ambiguousCount ?? 0
        rows.push({
          kind,
          locale,
          id: doc.id,
          query,
          errors,
          rank,
          group,
          first: result.results[0]?.id,
        })
      }
    }
    const missed = rows.filter((row) => !row.rank || row.rank > Math.max(1, row.group))
    const report = process.env.BW_SEARCH_REPORT
    if (report) writeFileSync(report + '.' + mode, JSON.stringify({ rows, missed }))
    expect(missed.slice(0, 5), missed.length + ' misses').toEqual([])
  },
  240000,
)
