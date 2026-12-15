import { parsePathname } from '$lib/i18n/config'
import { curriculum } from './course.server'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ parent, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const {
    spoilerFilter: { limit, chapters },
  } = await parent()
  return curriculum(
    parsePathname(url.pathname).locale === 'fr',
    Math.min(limit ?? Infinity, chapters?.last ?? 0),
  )
}
