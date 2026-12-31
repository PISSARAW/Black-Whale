import { journeyContext } from '$lib/server/journeys'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { LayoutServerLoad } from './$types'
import { log } from '@black-whale/archive/server/log'
import { playableVisibility } from '$lib/server/playable-visibility'
import { env } from '$env/dynamic/private'

/**
 * The spoiler cap is enforced by every loader, so the control that sets it has
 * to be reachable from every page — which means the root layout, and which means
 * the current cap has to be loaded here. Reading it server-side (the cookie is
 * `httpOnly`) also keeps the first render honest: the header states the cap the
 * page was actually filtered with, not one hydration corrects afterwards.
 *
 * It is deliberately not called `spoilerLimit`: several pages return a field of
 * that name, and layout data merged with page data would silently intersect the
 * two into a non-nullable number.
 */
export const load: LayoutServerLoad = async ({ cookies, url }) => {
  const bounds = await readChapterBounds()

  const limit = readSpoilerLimit(cookies)

  return {
    journeyLinks: journeyContext(url, limit),
    playable:
      !bounds && limit !== undefined
        ? { hatsus: [], fighters: [], interludes: [] }
        : await playableVisibility(limit, bounds?.last ?? 0).catch((error: unknown) => {
            log.error('Playable catalogue unavailable', {
              reason: error instanceof Error ? error.name : 'unknown',
            })
            return { hatsus: [], fighters: [], interludes: [] }
          }),
    analyticsWebsiteId: env.UMAMI_WEBSITE_ID || null,
    siteVerification: {
      google: env.GOOGLE_SITE_VERIFICATION || null,
      bing: env.BING_SITE_VERIFICATION || null,
    },
    spoilerFilter: {
      limit: limit ?? null,
      // Bounds for the chapter field. The catalogue is the only thing that knows
      // how far the archive goes, so the control cannot hard-code them.
      chapters: bounds,
    },
  }
}
