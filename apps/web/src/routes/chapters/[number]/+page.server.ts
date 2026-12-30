import { chapterPicks } from '$lib/cinema/social.server'
import { archiveLimit, relatedTheories } from '$lib/server/theories/connections'
import { chapterQuestions } from '$lib/server/voyageQuestions'
import { error, redirect } from '@sveltejs/kit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { voyageChapter } from '$lib/server/voyage'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = archiveLimit(readSpoilerLimit(cookies), url)
  const { locale } = parsePathname(url.pathname)
  const chapter = await voyageChapter(params.number, { locale, limit })
  // The pre-voyage chapters have timeline anchors but no separate reading notes.
  if (
    !chapter &&
    /^3(?:4\d|5[0-8])$/.test(params.number) &&
    Number(params.number) <= (limit ?? Infinity)
  ) {
    redirect(307, localizePath('/timeline', locale) + url.search + '#chapter-' + params.number)
  }
  if (!chapter) error(404)
  return {
    ...chapter,
    social: chapterPicks(chapter, limit ?? null),
    relatedTheories: await relatedTheories('/chapters/' + chapter.number, limit),
    questions: chapterQuestions(chapter.number, locale),
  }
}
