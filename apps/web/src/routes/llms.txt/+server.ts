import { indexPath } from '$lib/server/arabicAtlas/citations'
import { absoluteUrl } from '$lib/seo/config'
import type { RequestHandler } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { discoveryGuides, discoveryResponse } from '$lib/server/discovery-documents'

export const GET: RequestHandler = ({ url }) => {
  const { locale } = parsePathname(url.pathname)
  return discoveryResponse(discoveryGuides[locale], locale, {
    headers: {
      link: `<${absoluteUrl('/pt-br/llms.txt')}>; rel="related"; hreflang="pt-BR"; type="text/plain", <${absoluteUrl('/es/llms.txt')}>; rel="related"; hreflang="es"; type="text/plain", <${absoluteUrl(indexPath)}>; rel="related"; hreflang="ar"; type="text/plain"`,
    },
  })
}
