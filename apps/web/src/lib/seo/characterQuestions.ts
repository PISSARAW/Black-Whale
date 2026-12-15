import { absoluteUrl } from './config'
import { questionSchema } from './theoryAnswers'
import { localizePath, type Locale } from '$lib/i18n/config'
import type { characterAnswers } from '$lib/server/characterAnswers'

export function characterQuestions(
  answers: ReturnType<typeof characterAnswers>,
  locale: Locale,
  path: string,
) {
  const url = (route: string) => absoluteUrl(localizePath(route, locale))
  return questionSchema(
    answers.map(({ id, question, answer, chapters }) => ({
      id,
      question,
      answer,
      url: url(path) + '#answer-' + id,
      citations: chapters.map((n) => url('/chapters/' + n)),
    })),
  ).map((node) => ({ '@context': 'https://schema.org', ...node }))
}
