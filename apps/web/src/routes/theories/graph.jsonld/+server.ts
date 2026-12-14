import { json, type RequestHandler } from '@sveltejs/kit'
import { knowledgeGraph } from '$lib/server/theories/knowledgeGraph'
import { publicationContext, publicationHeaders } from '$lib/server/theories/publications'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const ctx = await publicationContext(url, cookies)
  return json(await knowledgeGraph(ctx), {
    headers: {
      ...publicationHeaders(ctx.locale),
      'content-type': 'application/ld+json; charset=utf-8',
    },
  })
}
