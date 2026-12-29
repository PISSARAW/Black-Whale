import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit, parseSpoilerChapter } from '$lib/server/spoiler'
import { explorer } from './explorer.server'
import type { PageServerLoad } from './$types'

export const load = (async ({ cookies, url }) =>
  explorer({
    locale: parsePathname(url.pathname).locale,
    cap: readSpoilerLimit(cookies),
    chapter: parseSpoilerChapter(url.searchParams.get('chapter')),
  })) satisfies PageServerLoad
