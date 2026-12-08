import { guideCatalogues, guideFightControls } from '$lib/guide/catalogues.server'
import { parsePathname } from '$lib/i18n/config'
import { latestDiscoveryChapter } from '$lib/server/discovery-documents'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies, url }) => {
  const { locale } = parsePathname(url.pathname)
  const limit = readSpoilerLimit(cookies)
  const capped = limit !== undefined && limit < latestDiscoveryChapter

  return {
    fightControls: guideFightControls(locale),
    catalogues: capped ? null : await guideCatalogues(locale),
  }
}
