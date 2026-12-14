import { error, json, type RequestHandler } from '@sveltejs/kit'
import { editionContext } from '$lib/server/theories/editionAnswers'
import { knowledgeGraph } from '$lib/server/theories/knowledgeGraph'
import { publicationContext, publicationHeaders } from '$lib/server/theories/publications'

export const GET: RequestHandler = async ({ url, cookies, params }) => {
  const code = params.edition
  if (!code || url.pathname !== '/' + code + '/theories/graph.jsonld') error(404)
  const reference = await publicationContext(url, cookies)
  const edition = editionContext(code, reference.suffix)
  return json(await knowledgeGraph(reference, edition), {
    headers: {
      ...publicationHeaders(edition.tag),
      'content-type': 'application/ld+json; charset=utf-8',
    },
  })
}
