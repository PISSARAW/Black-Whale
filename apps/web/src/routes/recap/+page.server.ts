import { parsePathname } from '$lib/i18n/config'
import {
  MORENA_STORY,
  parallelTimelinePath,
  parseStoryline,
  readingKnowledgePath,
  storylineLinks,
} from '$lib/reading/storylines'
import { loadReading, readingChapterOptions, readingWindow } from '$lib/server/reading'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const active = parseStoryline(url.searchParams.get('story')) ?? MORENA_STORY
  const requested = url.searchParams.get('chapter')
  const { chapter, max } = await readingWindow(active, requested, readSpoilerLimit(cookies))

  const selectedChapter = parseSpoilerChapter(requested) === undefined ? undefined : chapter
  return {
    parallelHref: parallelTimelinePath(selectedChapter),
    knowledgeHref: readingKnowledgePath(selectedChapter),
    active,
    chapter,
    max,
    ...readingChapterOptions(active, max),
    stories: storylineLinks(locale, selectedChapter),
    recap: await loadReading(active, chapter, locale),
  }
}
