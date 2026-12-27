import type { PageServerLoad } from './$types'
import { lookup } from '$lib/earth/bridge/index.server'
import { parsePathname } from '$lib/i18n/config'
export const load: PageServerLoad = async ({ parent, url }) => {
  const { spoilerFilter } = await parent()
  return {
    earthLabels: Array.from(
      lookup(spoilerFilter.limit, parsePathname(url.pathname).locale === 'fr'),
    ),
  }
}
