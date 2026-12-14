import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { questionTopic } from '$lib/server/voyageQuestions'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, url, params, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const topic = questionTopic(
    params.slug,
    parsePathname(url.pathname).locale,
    readSpoilerLimit(cookies),
  )
  if (!topic) error(404)
  return topic
}
