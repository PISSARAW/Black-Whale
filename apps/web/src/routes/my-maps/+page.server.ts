import { localizedLoad } from '$lib/server/localized-load'
import { placeCatalogue } from './places.server'
import type { PageServerLoad } from './$types'

export const load = localizedLoad(async ({ parent }: Parameters<PageServerLoad>[0]) => {
  const { spoilerFilter } = await parent()
  return { places: await placeCatalogue(spoilerFilter) }
})
