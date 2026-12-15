import { parsePathname } from '$lib/i18n/config'
import { hunterNews } from '$lib/server/hunterNews'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = ({ url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, noarchive' })
  return hunterNews(parsePathname(url.pathname).locale)
}
