import { PAGES } from '$lib/search/pageCatalog'
import { tools } from '$lib/guide/tools'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import type { SearchDocument } from './siteSearchRanking'

const aliases: Record<string, string[]> = {
  '/clash': ['Clash', 'Guide Clash', 'Clash roster'],
  '/': ['Black Whale', 'Search engine', 'Moteur de recherche'],
  '/theories/arena': ['Compare fan theories', 'Comparer les théories'],
  '/theories/community': ['Theory creators', 'Créateurs de théories', 'YouTube'],
  '/reconstruction': ['Living reconstruction', 'Reconstruction vivante'],
  '/nen-archive': ['NenDex', 'Nen scanner', 'Scanner du Nen'],
  '/simulations': ['Simulations', 'Alternative scenarios'],
}

export function searchPages(): SearchDocument[] {
  const descriptions = new Map(tools.map((tool) => [tool.path, tool.en[1] + ' ' + tool.fr[1]]))
  return PAGES.map(([href, titleEn, titleFr, extra]) => ({
    id: `page:${href}`,
    kind: 'page',
    title: titleEn,
    aliases: extra ? [...extra] : aliases[href],
    titleEn,
    titleFr,
    href,
    chapter: href === '/tour/morena' ? MORENA_MODE_CHAPTER : null,
    text: [titleEn, titleFr, descriptions.get(href)].filter(Boolean).join(' '),
    excerpt: '',
    category: 'none',
    dated: true,
  }))
}
