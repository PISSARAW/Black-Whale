import { readableEvent } from './eventReveals'
import { sectionOf, type Section } from '$lib/search/sections'
import { foldSearch, searchWords } from '$lib/search/text'
import type { Locale } from '$lib/i18n/config'
import type { SearchCategory, SearchIntent, SearchResult } from '$lib/search/types'
import { publicText } from '$lib/i18n/publicText'
import contentTexts from './public-content.json'

export interface SearchDocument extends SearchResult {
  onlyUncapped?: boolean
  aliases?: string[]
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
      doc.dated ? doc : { ...doc, text: '', excerpt: '', excerptFr: undefined, category: 'none' },
    )
}

// Key by the filtered object, never by its id. A capped projection must not
// reuse the full catalogue's search text.
const searchable = new WeakMap<SearchDocument, { titles: string[]; text: string; title: string }>()

function searchFields(doc: SearchDocument) {
  const cached = searchable.get(doc)
  if (cached) return cached
  const titles = [doc.titleEn, doc.titleFr, ...(doc.aliases ?? [])].map(foldSearch)
  const fields = { titles, title: titles.join(' '), text: foldSearch(doc.text) }
  searchable.set(doc, fields)
  return fields
}

export function exactTitle(doc: SearchDocument, normalized: string) {
  return searchFields(doc).titles.includes(normalized)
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
    if (doc.kind === 'character') return 500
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

export function rankSearchDocuments(
  documents: SearchDocument[],
  options: {
    section?: Section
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
  if (!terms.length && !hasFilter && !options.chapterRange) return { results: [], total: 0 }
  const ranked = documents
    .filter(
      (doc) => !options.section || options.section === 'all' || sectionOf(doc) === options.section,
    )
    .filter((doc) => options.intent.kind === 'all' || doc.kind === options.intent.kind)
    .filter((doc) => options.intent.category === 'none' || doc.category === options.intent.category)
    .map((doc) => ({
      doc,
      score: terms.length ? relevance(doc, normalized, terms) : titleScore(doc, normalized) || 1,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
  return {
    results: ranked
      .slice(options.offset ?? 0, (options.offset ?? 0) + 20)
      .map(({ doc }): SearchResult => ({
        id: doc.id,
        kind: doc.kind,
        title: options.locale === 'fr' ? doc.titleFr : doc.titleEn,
        href: doc.href,
        chapter: doc.chapter,
        excerpt: (options.locale === 'fr' && doc.excerptFr !== undefined
          ? doc.excerptFr
          : publicText(doc.excerpt, options.locale, contentTexts[options.locale])
        ).slice(0, 180),
      })),
    total: ranked.length,
  }
}
