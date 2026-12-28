import { centreLatitude } from '$lib/earth/geography'
import { trails } from '$lib/earth/trails/index.server'
import { selection } from '$lib/earth/trails/navigation'
import { annotate } from '$lib/earth/survey/project.server'
import { evidence } from '$lib/earth/evidence.server'
import { explorable } from '$lib/earth/exploration.server'
import { edition } from '$lib/earth/history/edition'
import { names } from '$lib/earth/bridge/index.server'
import { headers, isAvailable } from '$lib/earth/bridge/links'
import { bundle } from '$lib/earth/journey/bundle.server'
import type { PageServerLoad } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { catalogue } from '$lib/earth/catalogue.server'
export const load: PageServerLoad = async ({ parent, url, setHeaders }) => {
  const { spoilerFilter } = await parent()
  setHeaders(headers(Boolean(url.search)))
  const cap = edition(spoilerFilter.limit, url.searchParams.get('chapter'))
  const atlas = catalogue(cap, parsePathname(url.pathname).locale === 'fr')
  const lab =
    url.searchParams.get('lab') === '1' &&
    (cap === null || (Number.isSafeInteger(cap) && cap >= 119))
  const report = lab
    ? await (await import('$lib/earth/lab/audit.server')).audit(cap, atlas.fr)
    : null
  const journey = bundle(atlas, cap)
  const available = isAvailable(url.searchParams, names(atlas, journey), journey)
  const world = explorable(atlas, journey)
  world.centre = centreLatitude(url.searchParams.get('latitude'))
  const refs = evidence(world, journey, cap)
  const paths = trails({ atlas: world, journey, cap })
  const start = selection(paths, url.searchParams)
  const requested = url.searchParams.has('trail') || url.searchParams.has('stop')
  return {
    refs,
    report,
    cap,
    atlas: annotate(world, cap, refs),
    journey: { ...journey, trails: paths, start },
    available: available && (!requested || !!start),
    edition: cap !== spoilerFilter.limit ? cap : null,
  }
}
