import { localizedLoad } from '$lib/server/localized-load'
import type { PageServerLoad } from './$types'
import { loadShipPage } from './shipPage.server'

export const load: PageServerLoad = localizedLoad(async (event: Parameters<PageServerLoad>[0]) => {
  const params = event.url.searchParams
  if (params.has('eventId') || params.has('sequence')) {
    event.setHeaders({ 'x-robots-tag': 'noindex, follow' })
  }
  return loadShipPage(event)
})
