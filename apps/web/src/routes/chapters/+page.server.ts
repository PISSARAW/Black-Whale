import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { voyageIndex } from '$lib/server/voyage'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return voyageIndex(
    {
      locale: parsePathname(url.pathname).locale,
      limit: readSpoilerLimit(cookies),
    },
    true,
  )
}
