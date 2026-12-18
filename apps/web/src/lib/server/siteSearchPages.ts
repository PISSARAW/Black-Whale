import { PAGES } from '$lib/search/pageCatalog'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import type { SearchDocument } from './siteSearchRanking'

export function searchPages(): SearchDocument[] {
  return PAGES.map(([href, titleEn, titleFr, aliases]) => ({
    id: `page:${href}`,
    kind: 'page',
    title: titleEn,
    aliases: aliases ? [...aliases] : undefined,
    titleEn,
    titleFr,
    href,
    chapter: href === '/tour/morena' ? MORENA_MODE_CHAPTER : null,
    text: `${titleEn} ${titleFr}`,
    excerpt: '',
    category: 'none',
    dated: true,
  }))
}
