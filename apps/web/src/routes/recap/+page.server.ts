import { roadPlan } from '$lib/server/road'
import { parsePathname } from '$lib/i18n/config'
import {
  MORENA_STORY,
  parallelLanes,
  parallelTimelinePath,
  storylines,
  parseStoryline,
  readingKnowledgePath,
  storylineLinks,
} from '$lib/reading/storylines'
import { loadReading, readingChapterOptions, readingWindow } from '$lib/server/reading'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { locale } = parsePathname(url.pathname)
  const story = parseStoryline(url.searchParams.get('story'))
  const cap = readSpoilerLimit(cookies)
  const requested = url.searchParams.get('chapter')
  const { chapter, max } = await readingWindow(story ?? MORENA_STORY, requested, cap)

  const selectedChapter =
    parseSpoilerChapter(requested) === undefined && cap === undefined ? undefined : chapter
  const limit = selectedChapter ?? max
  const preferred = story ?? MORENA_STORY
  const active = storylines[preferred].first <= limit
    ? preferred
    : parallelLanes.find((id) => storylines[id].first <= limit) ?? parallelLanes[0]
  return {
    road: roadPlan(url.searchParams, max, locale),
    parallelHref: parallelTimelinePath(selectedChapter),
    knowledgeHref: readingKnowledgePath(selectedChapter),
    active,
    chapter,
    max,
    ...readingChapterOptions(active, max),
    stories: storylineLinks(locale, selectedChapter).filter(
      ({ id }) => storylines[id].first <= limit,
    ),
    recap: await loadReading(active, chapter, locale),
  }
}
