import { voyageEvents } from '$lib/server/voyageReader'
import { shipAtlas } from '$lib/server/shipRoutes'
import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { readSpoilerProfile } from '$lib/server/spoiler'
import { trimEventsForTimeline, trimWorldStateForMap } from '$lib/server/mapPayload'
import { theShip } from '$lib/tour/blueprint'
import { walkTargetsByLocation } from '$lib/tour/walkTargets'
import type { LayoutServerLoad } from './$types'

const walkTargets = walkTargetsByLocation(theShip())

export const load: LayoutServerLoad = localizedLoad(
  async ({ cookies }: Parameters<LayoutServerLoad>[0]) => {
    const spoilerProfile = readSpoilerProfile(cookies)
    const chapterFilter = spoilerProfile
      ? { firstVisibleEvent: { chapter: { number: { lte: spoilerProfile.maxChapter } } } }
      : undefined
    const [events, locations] = await Promise.all([
      voyageEvents(spoilerProfile?.maxChapter),
      prisma.location.findMany({ where: chapterFilter }),
    ])

    return {
      events: trimEventsForTimeline(events),
      routeAtlas: shipAtlas(locations, spoilerProfile?.maxChapter),
      locations: trimWorldStateForMap({ locations }).locations,
      walkTargets,
      spoilerLimit: spoilerProfile?.maxChapter ?? null,
    }
  },
)
