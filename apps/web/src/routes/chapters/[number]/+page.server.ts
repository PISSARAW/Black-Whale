import { chapterPicks } from '$lib/cinema/social.server'
import { archiveLimit, relatedTheories } from '$lib/server/theories/connections'
import { chapterQuestions } from '$lib/server/voyageQuestions'
import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { voyageChapter } from '$lib/server/voyage'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = archiveLimit(readSpoilerLimit(cookies), url)
  const chapter = await voyageChapter(params.number, {
    locale: parsePathname(url.pathname).locale,
    limit,
  })
  if (!chapter) error(404)
  return {
    ...chapter,
    social: chapterPicks(chapter, limit ?? null),
    relatedTheories: await relatedTheories('/chapters/' + chapter.number, limit),
    questions: chapterQuestions(chapter.number, parsePathname(url.pathname).locale),
  }
}
