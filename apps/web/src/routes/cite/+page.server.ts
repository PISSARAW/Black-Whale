import { citationAnswers } from '$lib/server/citationAnswers'
import { parsePathname } from '$lib/i18n/config'
import { citationIndex } from '$lib/server/eventSources'
import { citationCases } from '$lib/server/citationCases'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { sceneIndex } from '$lib/server/sceneIndex'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = readSpoilerLimit(cookies)
  const { locale } = parsePathname(url.pathname)
  const scenes = await sceneIndex(locale, limit)
  return {
    answers: citationAnswers(locale, limit),
    eventGroups: await citationIndex(locale, limit),
    cases: citationCases(locale, limit),
    count: scenes.length,
    first: scenes[0]?.chapter,
    last: scenes.at(-1)?.chapter,
  }
}
