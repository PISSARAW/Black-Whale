import { bundle } from '$lib/earth/journey/bundle.server'
import type { PageServerLoad } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { catalogue } from '$lib/earth/catalogue.server'
export const load: PageServerLoad = async ({ parent, url, setHeaders }) => {
  const { spoilerFilter } = await parent()
  setHeaders({ 'cache-control': 'private, no-store' })
  const atlas = catalogue(spoilerFilter.limit, parsePathname(url.pathname).locale === 'fr')
  const cap = spoilerFilter.limit
  const lab =
    url.searchParams.get('lab') === '1' &&
    (cap === null || (Number.isSafeInteger(cap) && cap >= 119))
  const report = lab
    ? await (await import('$lib/earth/lab/audit.server')).audit(cap, atlas.fr)
    : null
  return { report, cap, atlas, journey: bundle(atlas, spoilerFilter.limit) }
}
