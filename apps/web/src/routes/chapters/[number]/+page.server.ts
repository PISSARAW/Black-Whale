import { chapterQuestions } from '$lib/server/voyageQuestions'
import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { voyageChapter } from '$lib/server/voyage'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const chapter = await voyageChapter(params.number, {
    locale: parsePathname(url.pathname).locale,
    limit: readSpoilerLimit(cookies),
  })
  if (!chapter) error(404)
  return {
    ...chapter,
    questions: chapterQuestions(chapter.number, parsePathname(url.pathname).locale),
  }
}
