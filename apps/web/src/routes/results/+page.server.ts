import { readChapterBounds } from '$lib/server/effectiveLimit'
import { decks } from './conversation/plan.server'
import { searchMatches } from '$lib/server/theories/searchMatches'
import { validNavigation } from '$lib/search/navigation'
import { foldSearch } from '@black-whale/archive/search/text'
import { refine } from '$lib/search/choice'
import { parseQuestion, type Question } from '$lib/server/question'
import { answer } from '$lib/server/answers'
import { resourceIndex } from '$lib/server/resourceIndex'
import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { tabs } from '$lib/search/sections'
import { search } from '$lib/server/searchService'

import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import type { PageServerLoad } from './$types'

function pageNumber(number: number) {
  return Number.isSafeInteger(number) && number > 0 && number <= 10000 ? number : 1
}
function requestOptions(url: URL, address: string) {
  const params = url.searchParams
  const query = params.get('q')?.trim() ?? ''
  const section = tabs.find((tab) => tab === params.get('tab')) ?? 'all'
  const number = Number(params.get('p'))
  const current = pageNumber(number)
  const { locale } = parsePathname(url.pathname)
  if (query.length > 160) error(400, locale === 'fr' ? 'Recherche trop longue' : 'Query too long')
  if (!rateLimit('site:results:' + address, 90, 60000).allowed)
    error(429, locale === 'fr' ? 'Réessayez dans une minute' : 'Try again in one minute')
  return { query, section, current, locale }
}
function showTheories(section: string, page: number, query: string) {
  return section === 'all' && page === 1 && query.length > 0
}

function showAnswer(section: string, page: number, kind?: string) {
  return section === 'all' && page === 1 && (!kind || kind === 'character')
}

function withSubject(question: Question, title?: string) {
  if (!title) return question
  const subject = foldSearch(title)
  return { ...question, subject, terms: subject.split(' ') }
}

async function plan(limit: number | undefined, question: Question) {
  const bounds = await readChapterBounds()
  const readingLimit = Math.min(limit ?? Infinity, bounds?.last ?? 0)
  return { readingLimit, decks: await decks(Math.min(readingLimit, question.cap ?? readingLimit)) }
}

export const load = (async ({ url, cookies, setHeaders, getClientAddress }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' })
  const address = getClientAddress()
  const { query, section, current, locale } = requestOptions(url, address)
  const nav = validNavigation(url.searchParams.get('nav'))
  const limit = readSpoilerLimit(cookies)
  const question = parseQuestion(query, limit)
  const matches = query
    ? await search({
        query,
        nav,
        locale,
        section,
        offset: (current - 1) * 20,
        cap: question.cap,
        semantic: true,
        allowInference: () => rateLimit('site:search:' + address, 20, 60_000).allowed,
      })
    : null
  const { response, selected } = refine(matches, url.searchParams.get('choice'))
  return {
    ...(await plan(limit, question)),
    selected,
    neutral: url.searchParams.get('neutral') === '1',
    nav,
    query,
    section,
    current,
    response,
    theories: showTheories(section, current, query) ? await searchMatches(question) : [],
    assistant: showAnswer(section, current, selected?.kind)
      ? await answer(withSubject(question, selected?.title), locale)
      : null,
    resources: query ? resourceIndex(locale, selected?.title ?? query) : [],
  }
}) satisfies PageServerLoad
