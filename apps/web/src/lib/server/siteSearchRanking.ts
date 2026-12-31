import { choiceLinks } from './searchChoiceLinks'
import { navigationGroup } from './searchNavigation'
import { titleDistance } from '$lib/search/spelling'
import { nameScore } from './entityNameMatch'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { sectionOf, type Section } from '$lib/search/sections'
import { foldSearch, searchWords } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'
import type { SearchCategory, SearchIntent, SearchResult } from '$lib/search/types'
import { publicText } from '$lib/i18n/publicText'
import contentTexts from './public-content.json'

export interface SearchDocument extends SearchResult {
  adjacentPlaces?: string[]
  areaNames?: { en: string; fr: string }
  onlyUncapped?: boolean
  aliases?: string[]
  chapterTitles?: string[]
  uncappedAliases?: string[]
  excerptFr?: string
  titleEn: string
  titleFr: string
  text: string
  category: SearchCategory
  /** Only chapter-bound prose may participate in ranking under a cap. */
  dated: boolean
}

export function visibleSearchDocuments(
  documents: SearchDocument[],
  cap: number | undefined,
): SearchDocument[] {
  if (cap === undefined) return documents
  return documents
    .filter((doc) => !doc.onlyUncapped)
    .filter((doc) => doc.kind !== 'event' || readableEvent(doc.id.slice('event:'.length), cap))
    .filter((doc) => (doc.chapter === null ? doc.kind === 'page' : doc.chapter <= cap))
    .map((doc) =>
      doc.dated
        ? doc
        : {
            ...doc,
            areaNames: undefined,
            adjacentPlaces: undefined,
            parentPlace: undefined,
            relatedId: undefined,
            uncappedAliases: undefined,
            text: '',
            excerpt: '',
            excerptFr: undefined,
            category: 'none',
          },
    )
}

// Key by the filtered object, never by its id. A capped projection must not
// reuse the full catalogue's search text.
const searchable = new WeakMap<
  SearchDocument,
  {
    titles: string[]
    matchingTitles: string[]
    text: string
    title: string
  }
>()

function searchFields(doc: SearchDocument) {
  const cached = searchable.get(doc)
  if (cached) return cached
  const titles = [
    doc.titleEn,
    doc.titleFr,
    ...(doc.aliases ?? []),
    ...(doc.uncappedAliases ?? []),
  ].map(foldSearch)
  // Chapter aliases are translated reading questions. Correct only the title,
  // while site destinations can also be found by their short menu names.
  const matchingTitles = doc.chapterTitles
    ? [...doc.chapterTitles.map(foldSearch), ...titles.slice(0, 2)]
    : titles
  const fields = { titles, matchingTitles, title: titles.join(' '), text: foldSearch(doc.text) }
  searchable.set(doc, fields)
  return fields
}

export function hasCharacterPrefix(documents: SearchDocument[], normalized: string) {
  return (
    normalized.length >= 2 &&
    documents.some(
      (doc) =>
        doc.kind === 'character' &&
        searchFields(doc).titles.some((title) => title.startsWith(normalized)),
    )
  )
}

export function exactTitle(doc: SearchDocument, normalized: string) {
  const fields = searchFields(doc)
  return fields.titles.includes(normalized) || fields.matchingTitles.includes(normalized)
}

// Some catalogue entries are themselves complete reader questions. Keep
// their wording intact when only a small fraction of the letters changed.
export function closeQuestionTitle(doc: SearchDocument, query: string) {
  if (!doc.id.startsWith('question:')) return false
  const limit = Math.floor(query.length / 6)
  return searchFields(doc)
    .titles.slice(0, 2)
    .some((title) => titleDistance(query, title, limit) <= limit)
}

function inSection(doc: SearchDocument, section?: Section) {
  return !section || section === 'all' || sectionOf(doc) === section
}

function matchScore(
  doc: SearchDocument,
  input: { query: string; terms: string[]; suggest: boolean },
  best: number,
) {
  const { matchingTitles } = searchFields(doc)
  if (doc.kind !== 'event' && doc.kind !== 'page') {
    const score = nameScore(matchingTitles, input, best)
    // A word in a longer label is weaker than a complete name. A character
    // can still be addressed by a given name without their family name.
    if (score !== 1 || input.terms.length !== 1) return score
    // A three-letter surname fragment can match an entire royal family.
    // Keep complete short names in the suggestions, without changing citations.
    return doc.kind === 'character' && (!input.suggest || input.query.length > 3) ? 1 : 5
  }
  let score = Infinity
  for (const title of matchingTitles) {
    const limit = Math.floor(Math.min(best, score) / 2)
    score = Math.min(score, titleDistance(input.query, title, limit) * 2)
  }
  return score
}

// Distinguish equally distant short titles by how many letters survived,
// including letters that moved. Prefer the reader's language on a tie.
function overlap(query: string, title: string) {
  let remaining = title
  let shared = 0
  for (const letter of query) {
    if (!remaining.includes(letter)) continue
    remaining = remaining.replace(letter, '')
    shared++
  }
  return shared
}

function localTitle(doc: SearchDocument, locale: Locale) {
  const local =
    doc.chapterTitles?.[locale === 'fr' ? 1 : 0] ?? (locale === 'fr' ? doc.titleFr : doc.titleEn)
  return foldSearch(local)
}

function tieScore(doc: SearchDocument, query: string, locale: Locale) {
  const title = localTitle(doc, locale)
  let pairs = 0
  for (let i = 1; i < query.length; i++) {
    if (title.includes(query.slice(i - 1, i + 1))) pairs++
  }
  // Prefer a complete title in the question's language to a similarly
  // misspelled translation or short alias. Retain the latter as a choice.
  const canonical = Number(Number.isFinite(titleDistance(query, title, Infinity)))
  return (
    canonical * 2 + overlap(query, title) + pairs * 0.5 + Number(title.startsWith(query[0])) * 0.25
  )
}

interface MatchOptions {
  section?: Section
  citation?: boolean
  locale?: Locale
}

// Preserve alternatives for noisy inputs. Never turn a tied score into
// a citation by applying a language preference or alphabetical order.
function choiceCount(
  rows: { doc: SearchDocument; score: number }[],
  query: string,
  locale: Locale,
) {
  const best = rows[0]
  if (rows.length < 2) return rows.length
  // A single extra edit is significant for a longer complete name. On
  // short fragments and aliases, one extra edit can hide the intended name.
  const full = titleDistance(query, localTitle(best.doc, locale), Math.floor(best.score / 2))
  // The repeated title of a series can hide a short, noisy fighter name.
  const distinctive = query.split(' ').at(-1) ?? ''
  const shortVariant = sectionOf(best.doc) === 'game' && distinctive.length <= 7 && full >= 2
  const narrow = !shortVariant && query.length > 7 && full * 2 === best.score
  const limit = best.score + (narrow || best.score < 2 ? 0 : 2)
  return rows.filter((row) => row.score <= limit).length
}

export function closestSubjects(documents: SearchDocument[], query: string, options: MatchOptions) {
  const { section, citation, locale = 'en' } = options
  if (!query) return { subjects: [], groupSize: 0 }
  const input = { query, terms: query.split(' '), suggest: !citation }
  const margin = citation ? 0 : 2
  const alternatives = citation ? 0 : 6
  let best = Infinity
  const matches: { doc: SearchDocument; score: number }[] = []
  for (const doc of documents) {
    if (!inSection(doc, section)) continue
    const score = matchScore(doc, input, Math.max(best + margin, alternatives))
    if (!Number.isFinite(score)) continue
    best = Math.min(best, score)
    matches.push({ doc, score })
  }
  const limit = best >= 2 ? best + margin : best
  const pool = best >= 2 ? Math.max(limit, alternatives) : best
  const sorted = matches
    .filter((row) => row.score <= pool)
    .sort(
      (a, b) =>
        a.score - b.score ||
        tieScore(b.doc, query, locale) - tieScore(a.doc, query, locale) ||
        a.doc.title.localeCompare(b.doc.title),
    )
  return {
    subjects: sorted.map((row) => row.doc),
    groupSize: choiceCount(sorted, query, locale),
  }
}

export function characterSubject(documents: SearchDocument[], terms: string[]) {
  const { subjects: matches } = closestSubjects(documents, terms.join(' '), {
    section: 'character',
    citation: true,
  })
  return matches.length === 1 ? matches[0] : undefined
}

// A model may translate the terms or infer a different filter. Keep literal
// matches for fragments of translated questions and alternate spellings.
export function partialAlias(doc: SearchDocument, normalized: string) {
  if (!doc.aliases?.length || normalized.length < 2) return false
  if (doc.kind !== 'character' && !doc.id.startsWith('chapter:')) return false
  return searchFields(doc).titles.some((title, index) => index >= 2 && title.includes(normalized))
}

function titleScore(doc: SearchDocument, exact: string) {
  const { titles } = searchFields(doc)
  if (exact && titles.includes(exact)) return 1000
  if (exact && titles.some((title) => title.startsWith(exact))) {
    // A displayed name is a stronger completion than a spelling found only in aliases.
    if (doc.kind === 'character')
      return titles[0].startsWith(exact) || titles[1].startsWith(exact) ? 550 : 500
    if (doc.id.startsWith('chapter:') || doc.id.startsWith('film:')) return 400
    return 200
  }
  return 0
}

function relevance(doc: SearchDocument, query: string, terms: string[]): number {
  const { title, text } = searchFields(doc)
  const prefix = titleScore(doc, query)
  if (prefix) return prefix
  const hits = terms.map((term) => (title.includes(term) ? 8 : Number(text.includes(term))))
  const matched = hits.filter(Boolean).length
  if (!matched) return 0
  return hits.reduce((sum, hit) => sum + hit, 0) + (10 * matched) / terms.length
}

// Equal text relevance alone is not evidence of an ambiguous name. Only
// offer fallback choices when the leading titles or aliases share the prefix.
function prefixGroup(ranked: { doc: SearchDocument; score: number }[], query: string) {
  if (query.length < 2 || !ranked.length) return 0
  let count = 0
  for (const { doc, score } of ranked) {
    if (score !== ranked[0].score || !titleScore(doc, query)) break
    count++
  }
  return count
}

// Only record a submitted search when the name itself identified a single
// subject. Never learn from a guess based on context or a text relevance score.
function identifiedSubject(tied: number, subjects: SearchDocument[], offset: number) {
  return tied === 1 && subjects.length > 0 && offset === 0 ? { identified: true } : {}
}

function choiceContext(
  ranked: { doc: SearchDocument }[],
  visible: SearchDocument[],
  page: { groupSize: number; offset: number },
) {
  const { groupSize, offset } = page
  if (groupSize - offset < 2) return {}
  const group = ranked.slice(0, groupSize).map((row) => row.doc)
  const otherChoiceIds = group
    .filter((_, index) => index < offset || index >= offset + 20)
    .map((doc) => doc.id)
  return {
    choiceLinks: choiceLinks(group, visible),
    ...(otherChoiceIds.length ? { otherChoiceIds } : {}),
  }
}

export function rankSearchDocuments(
  documents: SearchDocument[],
  options: {
    subjects: SearchDocument[]
    groupSize: number
    section?: Section
    nav?: string
    chapterRange?: boolean
    offset?: number
    query: string
    intent: SearchIntent
    locale: Locale
  },
) {
  const normalized = foldSearch(options.query)
  const terms = options.intent.terms.flatMap(searchWords)
  const hasFilter = options.intent.kind !== 'all' || options.intent.category !== 'none'
  // “Le” is both a stop word and the start of Leorio. With no searchable
  // terms, allow title completions but never return the entire catalogue.
  const unranked = options.subjects.length || hasFilter || options.chapterRange ? 1 : 0
  const priority = new Map(options.subjects.map((doc, i) => [doc, 1100 - i]))
  const ranked = documents
    .filter((doc) => inSection(doc, options.section))
    .filter((doc) => options.intent.kind === 'all' || doc.kind === options.intent.kind)
    .filter((doc) => options.intent.category === 'none' || doc.category === options.intent.category)
    .map((doc) => ({
      doc,
      score:
        priority.get(doc) ??
        (terms.length
          ? relevance(doc, normalized, terms)
          : titleScore(doc, normalized) || unranked),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
  const tied = options.subjects.length
    ? options.subjects.slice(0, options.groupSize).filter((doc) => inSection(doc, options.section))
        .length
    : prefixGroup(ranked, normalized)
  const groupSize = navigationGroup(ranked, tied, {
    nav: options.nav,
    visible: documents,
    chapterRange: options.chapterRange,
  })
  const offset = options.offset ?? 0
  const remaining = Math.max(0, groupSize - offset)
  return {
    ...identifiedSubject(tied, options.subjects, offset),
    ...(groupSize < tied ? { contextUsed: true } : {}),
    ...choiceContext(ranked, documents, { groupSize, offset }),
    ambiguousCount: groupSize > 1 ? Math.min(remaining, 20) : 0,
    results: ranked.slice(offset, offset + 20).map(({ doc }): SearchResult => ({
      id: doc.id,
      kind: doc.kind,
      title: options.locale === 'fr' ? doc.titleFr : doc.titleEn,
      href: doc.href,
      chapter: doc.chapter,
      deck: doc.deck,
      area: doc.areaNames?.[options.locale],
      parentPlace: doc.parentPlace,
      relatedId: doc.relatedId,
      excerpt: (options.locale === 'fr' && doc.excerptFr !== undefined
        ? doc.excerptFr
        : publicText(doc.excerpt, options.locale, contentTexts[options.locale])
      ).slice(0, 180),
    })),
    total: ranked.length,
  }
}
