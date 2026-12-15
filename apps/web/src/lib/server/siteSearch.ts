import { parseQuestion } from './question'
import { effectiveLimit } from './effectiveLimit'
import type { Section } from '$lib/search/sections'
import type { Locale } from '$lib/i18n/config'
import { foldSearch, searchWords } from '$lib/search/text'
import type { SearchIntent, SearchResponse } from '$lib/search/types'
import { normalizeSearchIntent } from './siteSearchFacets'
import {
  exactTitle,
  partialAlias,
  rankSearchDocuments,
  visibleSearchDocuments,
  type SearchDocument,
} from './siteSearchRanking'

export interface SearchContext {
  query: string
  locale: Locale
  cap: number | undefined
  semantic: boolean
  allowInference?: () => boolean
  section?: Section
  offset?: number
}

function resultIntent(context: SearchContext, intent: SearchIntent | null) {
  const fallback: SearchIntent = {
    kind: 'all',
    category: 'none',
    terms: searchWords(context.query).slice(0, 4),
  }
  const intentForResults = normalizeSearchIntent(context.query, intent ?? fallback)
  if (context.section && context.section !== 'all') intentForResults.kind = 'all'
  if (/^chap(itre|ter)?[. ]*\d+$/i.test(context.query)) {
    intentForResults.kind = 'all'
    intentForResults.terms = context.query.match(/\d+/g) ?? []
  }
  return intentForResults
}

function resolvedIntent(
  context: SearchContext,
  intent: SearchIntent | null,
  question: ReturnType<typeof parseQuestion>,
) {
  const resolved = resultIntent(context, intent)
  if (question.since !== undefined && !question.terms.length)
    return { ...resolved, terms: [], kind: 'all' as const }
  if (intent || !question.kind) return resolved
  if (question.terms.length) resolved.terms = question.terms.slice(0, 4)
  if (resolved.kind === 'event' && question.kind !== 'event') resolved.kind = 'all'
  return resolved
}
function resolvedMatch(visible: SearchDocument[], query: string) {
  const exact = visible.find((doc) => exactTitle(doc, query))
  if (exact)
    return exact.id.startsWith('question:') || exact.id.startsWith('page:') ? 'literal' : 'exact'
  return visible.some((doc) => partialAlias(doc, query)) ? 'literal' : 'none'
}

function searchWindow(
  documents: SearchDocument[],
  latestChapter: number,
  { since, cap }: ReturnType<typeof parseQuestion>,
) {
  const visible =
    since === undefined
      ? visibleSearchDocuments(documents, effectiveLimit(cap, latestChapter))
      : visibleSearchDocuments(documents, cap).filter(
          (doc) => doc.chapter !== null && doc.chapter >= since,
        )
  return visible
}

export function createSiteSearch(ports: {
  catalogue: () => Promise<{ documents: SearchDocument[]; latestChapter: number }>
  interpret: (query: string, locale: Locale) => Promise<SearchIntent | null>
}) {
  return async (context: SearchContext): Promise<SearchResponse> => {
    const { documents, latestChapter } = await ports.catalogue()
    const question = parseQuestion(context.query, context.cap)
    const { since } = question
    const visible = searchWindow(documents, latestChapter, question)
    const normalized = foldSearch(context.query)
    const match = resolvedMatch(visible, normalized)
    const interpret = context.semantic && match === 'none' && (context.allowInference?.() ?? true)
    let intent: SearchIntent | null = null
    if (interpret) {
      intent = await ports.interpret(context.query, context.locale)
    }
    return {
      ...rankSearchDocuments(visible, {
        query: context.query,
        locale: context.locale,
        intent:
          match === 'literal'
            ? { kind: 'all', category: 'none', terms: [normalized] }
            : resolvedIntent(context, intent, question),
        section: context.section,
        chapterRange: since !== undefined,
        offset: context.offset,
      }),
      mode: intent ? 'ai' : interpret ? 'fallback' : 'literal',
      spoilerLimit: context.cap ?? null,
    }
  }
}
