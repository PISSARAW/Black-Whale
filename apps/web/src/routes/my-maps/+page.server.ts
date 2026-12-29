import { localizedLoad } from '$lib/server/localized-load'
import { shipAtlas } from '$lib/server/shipRoutes'
import { theShip } from '$lib/tour/blueprint'
import { placeCatalogue } from './places.server'
import type { PageServerLoad } from './$types'

export const load = localizedLoad(async ({ parent }: Parameters<PageServerLoad>[0]) => {
  const { spoilerFilter } = await parent()
  const places = await placeCatalogue(spoilerFilter)
  // Never send the navigation graph when the room catalogue is concealed.
  if (!places.length) return { places, atlas: null }
  const locations = theShip().blueprint.spaces.flatMap((s) =>
    s.locationId ? [{ slug: s.locationId }] : [],
  )
  return { places, atlas: shipAtlas(locations, undefined, false) }
})
