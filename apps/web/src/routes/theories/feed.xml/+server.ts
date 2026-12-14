import type { RequestHandler } from '@sveltejs/kit'
import { publications, publicationHeaders, rss } from '$lib/server/theories/publications'

export const GET = (async ({ url, cookies }) => {
  const catalog = await publications(url, cookies)
  return new Response(rss(catalog), {
    headers: {
      ...publicationHeaders(catalog.locale),
      'content-type': 'application/rss+xml; charset=utf-8',
    },
  })
}) satisfies RequestHandler
