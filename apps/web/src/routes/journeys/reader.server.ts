import type { Locale } from '$lib/i18n/config'
import { journeyDetail } from '$lib/server/journeys'
import { journeys } from '$lib/server/journeyCatalog'
import { questionTopic } from '$lib/server/voyageQuestions'
import { citationCases } from '$lib/server/citationCases'
import { stages } from './stages.server'
import { charts } from './charts.server'

// Build both routes from the same spoiler-filtered set. Never send a future
// title, portrait, question or destination to the chapter picker.
export function readingList(locale: Locale, limit?: number) {
  const briefs = citationCases(locale, limit)
  const chart = charts(locale, limit)
  return journeys.flatMap((journey) => {
    const item = journeyDetail(journey.slug, locale, limit)
    if (!item) return []
    const [topic, id] = journey.question.split('#')
    const card = questionTopic(topic, locale, limit)?.cards.find((c) => c.id === id)
    const brief = briefs.find((c) => c.id === topic)
    return {
      ...item,
      slug: journey.slug,
      character: journey.person[0],
      stages: stages(journey, locale, limit).map((s) => ({ ...s, chart: chart(s.lens.space) })),
      question: card?.question,
      answer: card?.answer,
      brief: brief && { title: brief.title, href: '/cite#' + brief.id },
    }
  })
}
