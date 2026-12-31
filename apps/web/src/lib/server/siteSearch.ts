import { phraseCandidates, seeksPosition, subjectScope } from './searchPhrase'
import { landmarkLabel } from '$lib/search/resultMeta'
import { parseQuestion } from './question'
import { effectiveLimit } from './effectiveLimit'
import type { Section } from '$lib/search/sections'
import type { Locale } from '$lib/i18n/config'
import { foldSearch, searchWords } from '@black-whale/archive/search/text'
import type { SearchIntent, SearchResponse } from '$lib/search/types'
import { normalizeSearchIntent } from './siteSearchFacets'
import {
  closestSubjects,
  closeQuestionTitle,
  exactTitle,
  hasCharacterPrefix,
  partialAlias,
  rankSearchDocuments,
  visibleSearchDocuments,
  type SearchDocument,
} from './siteSearchRanking'

export interface SearchContext {
  nav?: string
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
function activeTab(section?: Section) {
  return section === 'all' ? undefined : section
}

function queryCandidates(context: SearchContext, question: ReturnType<typeof parseQuestion>) {
  const normalized = foldSearch(context.query)
  const direct = question.kind === 'position' || question.kind === 'person'
  const raw = direct ? question.subject : normalized
  const tab = activeTab(context.section)
  const { name, scope } = subjectScope(raw, tab)
  const candidates = new Set([raw, normalized])
  if (question.since !== undefined && question.subject) candidates.add(question.subject)
  candidates.add(name)
  if (direct) candidates.add(question.terms.join(' '))
  // The first word can be part of a title ("Ability archive").
  const choices = [...candidates].map((query) => ({ query, section: query === raw ? tab : scope }))
  if (question.kind === 'person' && !scope) choices.unshift({ query: name, section: 'character' })
  const phrases = phraseCandidates(normalized, tab)
  if (question.since !== undefined) phrases.push(...phraseCandidates(question.subject, tab))
  return [...phrases, ...choices]
}

const deckPattern =
  /\b(?:(?:au|du|sur le|on|on the|of|of the) )?(?:niveau|pont|tier|deck|level) ([1-5])(?: ?([abc]))?\b/

function onDeck(doc: SearchDocument, deck: RegExpMatchArray | null) {
  if (!deck) return true
  const code = deck[2] ? deck[1] + '-' + deck[2].toUpperCase() : deck[1]
  return doc.deck === code || doc.deck?.startsWith(code + '-')
}

// Restrict qualifiers to the same visible metadata as the choice cards.
const areaIntro = / (?:du|au|de|dans|in|by|at|of|near)(?: le| la| the| l)? /

function areaScope(places: SearchDocument[], text: string, locale: Locale) {
  const pattern = new RegExp(areaIntro.source, 'g')
  for (const intro of text.matchAll(pattern)) {
    const label = text.slice(intro.index + intro[0].length)
    const documents = places.filter((doc) => {
      const area = doc.areaNames?.[locale]
      const landmark = landmarkLabel(doc, locale)
      return (area && foldSearch(area) === label) || (landmark && foldSearch(landmark) === label)
    })
    if (documents.length) return { documents, query: text.slice(0, intro.index) }
  }
}

function placeMatches(visible: SearchDocument[], context: SearchContext) {
  if (activeTab(context.section) && context.section !== 'place') return
  const text = foldSearch(context.query)
  const deck = text.match(deckPattern)
  if (!deck && !areaIntro.test(text)) return
  const stripped = text.replace(deckPattern, ' ').replace(/ +/g, ' ').trim()
  const places = visible.filter((doc) => doc.kind === 'place' && onDeck(doc, deck))
  const scope =
    areaScope(places, stripped, context.locale) ??
    (deck ? { documents: places, query: stripped } : undefined)
  if (!scope?.query) return
  const { documents, query } = scope
  const scoped = { ...context, query, section: 'place' as const }
  return matchCandidates(documents, scoped, parseQuestion(query, context.cap))
}

// "Where is …?" can refer to a passenger or a location. A similarly
// spelled chapter or film is still searchable below the plausible subjects.
function positionMatch(match: ReturnType<typeof closestSubjects>) {
  const group = match.subjects.slice(0, match.groupSize)
  const physical = group.filter((doc) => doc.kind === 'place' || doc.kind === 'character')
  if (!physical.length || physical.length === group.length) return match
  return {
    subjects: [...physical, ...match.subjects.filter((doc) => !physical.includes(doc))],
    groupSize: physical.length,
  }
}

function matchCandidates(
  visible: SearchDocument[],
  context: SearchContext,
  question: ReturnType<typeof parseQuestion>,
) {
  for (const { query, section } of queryCandidates(context, question)) {
    const match = closestSubjects(visible, query, { section, locale: context.locale })
    if (!match.subjects.length) continue
    if (!section && match.groupSize > 1 && seeksPosition(foldSearch(context.query)))
      return positionMatch(match)
    return match
  }
  return { subjects: [], groupSize: 0 }
}

// A misspelled question may identify both a FAQ and the ability it describes.
// Keep the full question first and let the reader choose the ability directly.
function questionChoices(visible: SearchDocument[], context: SearchContext, full: string) {
  const match = closestSubjects(visible, full, {
    section: activeTab(context.section),
    locale: context.locale,
  })
  if (activeTab(context.section) || !/^(?:how does |comment fonctionne )/.test(full)) return match
  const phrase = phraseCandidates(full)[0]
  if (!phrase) return match
  const abilities = closestSubjects(visible, phrase.query, {
    section: 'ability',
    locale: context.locale,
  })
  const group = new Set(match.subjects.slice(0, match.groupSize))
  for (const ability of abilities.subjects.slice(0, abilities.groupSize)) {
    const title = foldSearch(context.locale === 'fr' ? ability.titleFr : ability.titleEn)
    if (
      match.subjects
        .slice(0, match.groupSize)
        .some((doc) =>
          foldSearch(context.locale === 'fr' ? doc.titleFr : doc.titleEn).includes(title),
        )
    )
      group.add(ability)
  }
  return { subjects: [...new Set([...group, ...match.subjects])], groupSize: group.size }
}

function querySubjects(
  visible: SearchDocument[],
  context: SearchContext,
  question: ReturnType<typeof parseQuestion>,
) {
  const full = foldSearch(context.query)
  const tab = activeTab(context.section)
  if ((!tab || tab === 'page') && visible.some((doc) => closeQuestionTitle(doc, full))) {
    return questionChoices(visible, context, full)
  }
  // Preserve literal suggestions for short prefixes in the Places tab.
  if (
    tab === 'place' &&
    full.length === 3 &&
    visible.some(
      (doc) =>
        doc.kind === 'place' &&
        foldSearch(context.locale === 'fr' ? doc.titleFr : doc.titleEn).startsWith(full),
    )
  )
    return { subjects: [], groupSize: 0 }
  const place = placeMatches(visible, context)
  if (place?.subjects.length) return place
  return matchCandidates(visible, context, question)
}

// A page can share its full title with a shortcut for another page.
// Keep shared aliases ambiguous unless a page bears the requested name.
function pageTitles(matches: SearchDocument[], query: string) {
  if (matches.length < 2 || matches.some((doc) => doc.kind !== 'page')) return matches
  const titles = matches.filter(
    (doc) => foldSearch(doc.titleEn) === query || foldSearch(doc.titleFr) === query,
  )
  return titles.length ? titles : matches
}

function localMatch(
  visible: SearchDocument[],
  context: SearchContext,
  question: ReturnType<typeof parseQuestion>,
) {
  const normalized = foldSearch(context.query)
  // Check literal titles across all sections before correcting within a tab.
  // A search for Morena in Games must not be rewritten as Arena.
  const exact = pageTitles(
    visible.filter((doc) => exactTitle(doc, normalized)),
    normalized,
  )
  // The home suggestions and the submitted query share the same prefix groups.
  // Keep the dedicated tabs' spelling choices and all exact titles intact.
  if (!exact.length && !activeTab(context.section) && hasCharacterPrefix(visible, normalized)) {
    const literal: SearchIntent = { kind: 'all', category: 'none', terms: [normalized] }
    return { subjects: [], groupSize: 0, literal, matched: true }
  }
  const { subjects, groupSize } = exact.length
    ? { subjects: exact, groupSize: exact.length }
    : querySubjects(visible, context, question)
  const alias = !subjects.length && visible.some((doc) => partialAlias(doc, normalized))
  let literal: SearchIntent | undefined
  if (subjects.length || alias) {
    const terms =
      exact.length || alias
        ? [normalized]
        : searchWords([...question.terms, subjects[0].titleEn].join(' '))
    literal = { kind: 'all', category: 'none', terms }
  }
  return { subjects, groupSize, literal, matched: !!literal }
}

function shouldInterpret(context: SearchContext, matched: boolean) {
  return context.semantic && !matched && (context.allowInference?.() ?? true)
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
    const { subjects, groupSize, literal, matched } = localMatch(visible, context, question)
    const interpret = shouldInterpret(context, matched)
    let intent: SearchIntent | null = null
    if (interpret) {
      intent = await ports.interpret(context.query, context.locale)
    }
    return {
      ...rankSearchDocuments(visible, {
        subjects,
        groupSize,
        query: context.query,
        locale: context.locale,
        intent: literal ?? resolvedIntent(context, intent, question),
        section: context.section,
        nav: context.nav,
        chapterRange: since !== undefined,
        offset: context.offset,
      }),
      mode: intent ? 'ai' : interpret ? 'fallback' : 'literal',
      spoilerLimit: context.cap ?? null,
    }
  }
}
