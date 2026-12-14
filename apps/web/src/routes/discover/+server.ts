import { type RequestHandler } from '@sveltejs/kit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { readSpoilerLimit } from '$lib/server/spoiler'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { documents } = await loadSearchCatalog()
  const options = visibleSearchDocuments(documents, readSpoilerLimit(cookies)).filter(
    (item) => item.chapter !== null,
  )
  const target = options[Math.floor(Math.random() * options.length)]?.href ?? '/guide'
  const location = localizePath(target, parsePathname(url.pathname).locale)
  return new Response(null, {
    status: 303,
    headers: { location, 'cache-control': 'private, no-store', vary: 'Cookie' },
  })
}
