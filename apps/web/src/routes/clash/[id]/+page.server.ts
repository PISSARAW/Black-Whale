import { clashConnections } from '$lib/server/clashConnections'
import { clashProfile } from '$lib/server/clash'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ parent, url, params }) => {
  const { playable, spoilerFilter } = await parent()
  const fighter = clashProfile(params.id, playable.fighters, parsePathname(url.pathname).locale)
  const connections = await clashConnections(fighter.id, spoilerFilter.limit)
  return { fighter, connections }
}
