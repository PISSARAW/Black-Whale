import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { readingList } from './reader.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return { journeys: readingList(parsePathname(url.pathname).locale, readSpoilerLimit(cookies)) }
}
