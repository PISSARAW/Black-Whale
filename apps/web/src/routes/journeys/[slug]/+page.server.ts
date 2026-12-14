import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { journeyDetail } from '$lib/server/journeys'
import { questionTopic } from '$lib/server/voyageQuestions'
import { citationCases } from '$lib/server/citationCases'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ params, cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { locale } = parsePathname(url.pathname)
  const limit = readSpoilerLimit(cookies)
  const item = journeyDetail(params.slug, locale, limit)
  if (!item) error(404)
  const [topic, id] = item.paths.question.slice('/questions/'.length).split('#')
  const card = questionTopic(topic, locale, limit)?.cards.find((c) => c.id === id)
  const brief = citationCases(locale, limit).find((c) => c.id === topic)
  return {
    ...item,
    question: card?.question,
    brief: brief && { title: brief.title, href: '/cite#' + brief.id },
  }
}
