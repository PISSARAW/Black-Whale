import { clashProfile } from '$lib/server/clash'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ parent, url, params }) => {
  const { playable } = await parent()
  return { fighter: clashProfile(params.id, playable.fighters, parsePathname(url.pathname).locale) }
}
