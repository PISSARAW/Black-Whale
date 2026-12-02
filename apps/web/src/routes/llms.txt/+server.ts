import type { RequestHandler } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { discoveryGuides, discoveryResponse } from '$lib/server/discovery-documents'

export const GET: RequestHandler = ({ url }) => {
  const { locale } = parsePathname(url.pathname)
  return discoveryResponse(discoveryGuides[locale], locale)
}
