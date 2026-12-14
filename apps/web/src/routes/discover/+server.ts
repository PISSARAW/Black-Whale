import { effectiveLimit } from '$lib/server/effectiveLimit'
import { type RequestHandler } from '@sveltejs/kit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { readSpoilerLimit } from '$lib/server/spoiler'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { documents, latestChapter } = await loadSearchCatalog()
  const cap = effectiveLimit(readSpoilerLimit(cookies), latestChapter)
  const options = visibleSearchDocuments(documents, cap).filter(
    (item) => item.chapter !== null || item.onlyUncapped,
  )
  const target = options[Math.floor(Math.random() * options.length)]?.href ?? '/guide'
  const location = localizePath(target, parsePathname(url.pathname).locale)
  return new Response(null, {
    status: 303,
    headers: { location, 'cache-control': 'private, no-store', vary: 'Cookie' },
  })
}
