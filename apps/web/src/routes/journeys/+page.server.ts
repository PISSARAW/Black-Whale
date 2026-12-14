import { parsePathname } from '$lib/i18n/config'
import { journeyIndex } from '$lib/server/journeys'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return { journeys: journeyIndex(parsePathname(url.pathname).locale, readSpoilerLimit(cookies)) }
}
