import { coverage } from '$lib/server/coverage'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { resourceIndex } from '$lib/server/resourceIndex'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return {
    report: await coverage(readSpoilerLimit(cookies)),
    resources: resourceIndex(parsePathname(url.pathname).locale),
  }
}
