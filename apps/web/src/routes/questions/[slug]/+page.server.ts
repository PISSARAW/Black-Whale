import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { questionTopic } from '$lib/server/voyageQuestions'
import { library, references } from '../library.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, params, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { locale } = parsePathname(url.pathname)
  const limit = readSpoilerLimit(cookies)
  const topic = questionTopic(params.slug, locale, limit)
  if (!topic) error(404)
  return { ...topic, index: library(locale, limit), refs: references(params.slug, locale, limit) }
}
