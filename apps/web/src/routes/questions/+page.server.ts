import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { questionIndex } from '$lib/server/voyageQuestions'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return { topics: questionIndex(parsePathname(url.pathname).locale, readSpoilerLimit(cookies)) }
}
