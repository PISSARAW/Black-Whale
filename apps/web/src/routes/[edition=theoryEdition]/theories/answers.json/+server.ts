import { error, json, type RequestHandler } from '@sveltejs/kit'
import { editionContext, editionFeed } from '$lib/server/theories/editionAnswers'
import { publicationHeaders } from '$lib/server/theories/publications'
import { theoryLimit } from '$lib/server/theories/readingLimit'

export const GET: RequestHandler = async ({ url, cookies, params }) => {
  if (!params.edition || url.pathname !== '/' + params.edition + '/theories/answers.json')
    error(404)
  const { chapter, latest } = await theoryLimit(url, cookies)
  const context = editionContext(params.edition, chapter < latest ? '?chapter=' + chapter : '')
  return json(editionFeed(chapter, context), { headers: publicationHeaders(context.tag) })
}
