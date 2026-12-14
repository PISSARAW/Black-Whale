import { parsePathname } from '$lib/i18n/config'
import { MORENA_STORY, parallelLanes, recapPath, storylines } from '$lib/reading/storylines'
import { loadParallelTimeline, readingChapterOptions, readingWindow } from '$lib/server/reading'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const { chapter, max } = await readingWindow(
    'parallel',
    url.searchParams.get('chapter'),
    readSpoilerLimit(cookies),
  )
  const lanes = parallelLanes.map((id) => ({
    id,
    label:
      id === MORENA_STORY && chapter >= storylines[id].first
        ? 'Morena–Borksen'
        : storylines[id][locale],
    recapHref: recapPath(id, chapter),
  }))

  return {
    chapter,
    max,
    ...readingChapterOptions('parallel', max),
    lanes,
    rows: await loadParallelTimeline(chapter, locale),
  }
}
