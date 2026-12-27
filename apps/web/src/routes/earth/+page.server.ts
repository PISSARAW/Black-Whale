import type { PageServerLoad } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { catalogue } from '$lib/earth/catalogue.server'
export const load: PageServerLoad = async ({ parent, url, setHeaders }) => {
  const { spoilerFilter } = await parent()
  setHeaders({ 'cache-control': 'private, no-store' })
  return { atlas: catalogue(spoilerFilter.limit, parsePathname(url.pathname).locale === 'fr') }
}
