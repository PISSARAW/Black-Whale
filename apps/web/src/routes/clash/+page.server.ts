import { clashRoster } from '$lib/server/clash'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ parent, url }) => {
  const { playable } = await parent()
  return { roster: clashRoster(playable.fighters, parsePathname(url.pathname).locale) }
}
