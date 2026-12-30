import { parsePathname } from '$lib/i18n/config'
import { MORENA_STORY, parseStoryline } from '$lib/reading/storylines'
import { readingWindow } from '$lib/server/reading'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { recapEdition } from './edition.server'
import type { PageServerLoad } from './$types'

function beginning(n: number | undefined, chapter: number) {
  return n !== undefined && n >= 339 && n < chapter ? n : null
}
function selection({ url, cookies }: Parameters<PageServerLoad>[0]) {
  const story = url.searchParams.get('story')
  const input = url.searchParams.get('chapter')
  const resume = !input && !story
  const [saved, thread] = resume ? (cookies.get('bwRecap') ?? '').split('.') : []
  const prior = parseSpoilerChapter(saved)
  const selected = story ?? thread ?? (input ? MORENA_STORY : '')
  return { story, input, selected, resume, prior }
}
export const load: PageServerLoad = async (event) => {
  const { url, cookies } = event
  const { locale } = parsePathname(url.pathname)
  const { story, input, selected, resume, prior } = selection(event)
  const limit = readSpoilerLimit(cookies)
  const { chapter, max } = await readingWindow(
    parseStoryline(story) ?? MORENA_STORY,
    input ?? prior?.toString() ?? null,
    limit,
  )
  const since = parseSpoilerChapter(url.searchParams.get('since'))
  return {
    ...(await recapEdition(chapter, locale, selected)),
    max,
    since: beginning(since, chapter),
    resume: resume && prior === chapter,
    explicit: !resume,
    options: Array.from({ length: Math.max(0, max - 339) }, (_, i) => 340 + i),
  }
}
