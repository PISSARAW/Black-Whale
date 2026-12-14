import { parseQuestion } from '$lib/server/question'
import { answer } from '$lib/server/answers'
import { resourceIndex } from '$lib/server/resourceIndex'
import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { tabs } from '$lib/search/sections'
import { search } from '$lib/server/searchService'

import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import type { PageServerLoad } from './$types'

function semanticFallback(query: string, address: string) {
  return query.endsWith('?') && rateLimit('site:search:' + address, 20, 60000).allowed
}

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
export const load: PageServerLoad = async ({ url, cookies, setHeaders, getClientAddress }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' })
  const { query, section, current, locale } = requestOptions(url, getClientAddress())
  const limit = readSpoilerLimit(cookies)
  const question = parseQuestion(query, limit)
  const overview = section === 'all' && current === 1
  const response = query
    ? await search({
        query,
        locale,
        section,
        offset: (current - 1) * 20,
        cap: question.cap,
        semantic: !question.kind && semanticFallback(query, getClientAddress()),
      })
    : null
  return {
    query,
    section,
    current,
    response,
    assistant: overview ? await answer(question, locale) : null,
    resources: overview && query ? resourceIndex(locale, query) : [],
  }
}
