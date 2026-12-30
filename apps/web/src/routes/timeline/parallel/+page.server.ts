import { parsePathname } from '$lib/i18n/config'
import { parallelLanes, recapPath, storylines } from '$lib/reading/storylines'
import { readingWindow } from '$lib/server/reading'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { soundtrack } from './score.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const { chapter, max } = await readingWindow(
    'parallel',
    url.searchParams.get('chapter'),
    readSpoilerLimit(cookies),
  )
  const score = await soundtrack(chapter, locale)
  const options = Array.from({ length: Math.max(0, max - 339) }, (_, i) => i + 340)
  const lanes = parallelLanes
    .filter((id) => score.rows.some((row) => row.groups.some((g) => g.id === id)))
    .map((id) => ({
      id,
      label: storylines[id][locale],
      recapHref: recapPath(id, chapter),
    }))
  return { chapter, max, options, lanes, fr: locale === 'fr', ...score }
}
