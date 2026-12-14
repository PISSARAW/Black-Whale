import { json, type RequestHandler } from '@sveltejs/kit'
import { publications, publicationHeaders } from '$lib/server/theories/publications'

export const GET = (async ({ url, cookies }) => {
  const catalog = await publications(url, cookies)
  return json(catalog, { headers: publicationHeaders(catalog.locale) })
}) satisfies RequestHandler
