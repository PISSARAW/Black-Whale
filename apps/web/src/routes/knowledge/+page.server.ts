import { parsePathname } from '$lib/i18n/config'
import { parallelLanes, parseStoryline, storylines } from '$lib/reading/storylines'
import { readingChapterOptions, readingWindow } from '$lib/server/reading'
import { loadReadingKnowledgeGraph } from '$lib/server/reading-knowledge'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const { chapter, max } = await readingWindow(
    'parallel',
    url.searchParams.get('chapter'),
    readSpoilerLimit(cookies),
  )
  const story = parseStoryline(url.searchParams.get('story'))
  const graph = await loadReadingKnowledgeGraph(chapter, locale, {
    story,
    actor: url.searchParams.get('actor'),
  })

  return {
    chapter,
    max,
    ...readingChapterOptions('parallel', max),
    story,
    stories: parallelLanes.map((id) => ({ id, label: storylines[id][locale] })),
    ...graph,
  }
}
