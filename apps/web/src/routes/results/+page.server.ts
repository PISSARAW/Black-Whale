import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { tabs } from '$lib/search/sections'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { createSiteSearch } from '$lib/server/siteSearch'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import type { PageServerLoad } from './$types'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })

function pageNumber(number: number) {
  return Number.isSafeInteger(number) && number > 0 && number <= 10000 ? number : 1
}
export const load: PageServerLoad = async ({ url, cookies, setHeaders, getClientAddress }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' })
  const params = url.searchParams
  const query = params.get('q')?.trim() ?? ''
  const section = tabs.find((tab) => tab === params.get('tab')) ?? 'all'
  const number = Number(params.get('p'))
  const current = pageNumber(number)
  const { locale } = parsePathname(url.pathname)
  if (query.length > 160) error(400, locale === 'fr' ? 'Recherche trop longue' : 'Query too long')
  if (!rateLimit('site:results:' + getClientAddress(), 90, 60000).allowed)
    error(429, locale === 'fr' ? 'Réessayez dans une minute' : 'Try again in one minute')
  const response = query
    ? await search({
        query,
        locale,
        section,
        offset: (current - 1) * 20,
        cap: readSpoilerLimit(cookies),
        semantic: false,
      })
    : null
  return { query, section, current, response }
}
