import { localizedLoad } from '$lib/server/localized-load'
import { shipAtlas } from '$lib/server/shipRoutes'
import { theShip } from '$lib/tour/blueprint'
import { parsePathname } from '$lib/i18n/config'
import { shipTracks } from './shipTracks.server'
import { storyCatalogue } from './narrative.server'
import { placeCatalogue } from './places.server'
import type { PageServerLoad } from './$types'

export const load = localizedLoad(async ({ parent, url }: Parameters<PageServerLoad>[0]) => {
  const { spoilerFilter } = await parent()
  const [places, story] = await Promise.all([
    placeCatalogue(spoilerFilter),
    storyCatalogue(spoilerFilter, parsePathname(url.pathname).locale),
  ])
  // Never send the navigation graph when the room catalogue is concealed.
  if (!places.length) return { places, story, atlas: null }
  story.tracks = await shipTracks(story, places, parsePathname(url.pathname).locale === 'fr')
  const locations = theShip().blueprint.spaces.flatMap((s) =>
    s.locationId ? [{ slug: s.locationId }] : [],
  )
  return { places, story, atlas: shipAtlas(locations, undefined, false) }
})
