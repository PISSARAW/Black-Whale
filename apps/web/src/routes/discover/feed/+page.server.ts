import { parsePathname } from '$lib/i18n/config'
import { privateHeaders } from '$lib/server/community/reader'
import { discoverFeed } from '$lib/server/discoverFeed'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders(privateHeaders)
  return discoverFeed(cookies, parsePathname(url.pathname).locale)
}
