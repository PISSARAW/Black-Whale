import type { RequestHandler } from './$types'
import { parsePathname } from '$lib/i18n/config'
import {
  discoveryResponse,
  fullDiscoveryDocument,
  latestDiscoveryChapter,
} from '$lib/server/discovery-documents'
import { voyageNotes } from '$lib/server/voyageNotes'
import { readSpoilerLimit } from '$lib/server/spoiler'

export const GET: RequestHandler = ({ cookies, url }) => {
  const { locale } = parsePathname(url.pathname)
  const limit = readSpoilerLimit(cookies)
  const headers = { vary: 'Cookie' }
  if (limit !== undefined && limit < latestDiscoveryChapter) {
    const privateHeaders = { ...headers, 'cache-control': 'private, no-store' }
    if (limit >= Math.min(...voyageNotes.keys())) {
      return discoveryResponse(fullDiscoveryDocument(locale, limit), locale, {
        headers: privateHeaders,
      })
    }
    const message =
      locale === 'fr'
        ? 'Ce catalogue contient des spoilers. Les fiches du site restent accessibles selon votre limite de lecture.'
        : 'This catalogue contains spoilers. The individual dossiers respect your chapter limit.'
    return discoveryResponse(message, locale, {
      status: 403,
      headers: privateHeaders,
    })
  }

  return discoveryResponse(fullDiscoveryDocument(locale, limit), locale, { headers })
}
