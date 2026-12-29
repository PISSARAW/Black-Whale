import { json, type RequestHandler } from '@sveltejs/kit'
import { theories } from '$lib/server/theories/catalog'
import { publicationContext, publicationHeaders } from '$lib/server/theories/publications'
import { registryAt } from '$lib/server/theories/registry'

// Resolve the comparison on the device so its unsaved favorites stay private.
export const GET: RequestHandler = async ({ url, cookies }) => {
  const { chapter, locale } = await publicationContext(url, cookies)
  const titles = registryAt(theories, chapter).map(({ id, current }) => [id, current.title[locale]])
  return json(titles, { headers: publicationHeaders(locale) })
}
