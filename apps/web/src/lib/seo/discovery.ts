import { warPages } from '$lib/war/pages'
import type { Locale } from '$lib/i18n/config'

export const GUIDE_PATH = '/guide'
export const guideLabel = {
  en: 'Explore Black Whale guide',
  fr: 'Guide d’Explore Black Whale',
} as const

export const DISCOVERY_PATH = '/llms.txt'
export const FULL_DISCOVERY_PATH = '/llms-full.txt'

type DiscoveryLink = {
  path: string
  en: string
  fr: string
}

export const DISCOVERY_ROUTES = {
  indexes: [
    { path: '/journeys', en: 'Journeys', fr: 'Parcours' },
    { path: '/questions', en: 'Black Whale questions', fr: 'Questions sur le Black Whale' },
    { path: '/chapters', en: 'Black Whale chapter guide', fr: 'Chapitres du Black Whale' },
    {
      path: '/characters',
      en: 'Character dossiers and chapter appearances',
      fr: 'Personnages par chapitre',
    },
    {
      path: '/abilities',
      en: 'Nen abilities, users and documented uses',
      fr: 'Nen et utilisateurs',
    },
    {
      path: '/timeline',
      en: 'Chronology and event dossiers',
      fr: 'Chronologie et fiches des événements',
    },
    {
      path: '/relationships',
      en: 'Factions and character relationships',
      fr: 'Factions et relations entre personnages',
    },
  ],
  analyses: Object.values(warPages).map(({ path, title }) => ({ path, ...title })),
  experiences: [
    {
      path: '/greed-island',
      en: 'Greed Island demo in French with Antokiba and Masadora',
      fr: 'Démo de Greed Island à Antokiba et Masadora',
    },
    {
      path: GUIDE_PATH,
      en: 'Public guide to modes, Nen controls and video releases',
      fr: 'Guide public des modes, des commandes de Nen et des vidéos',
    },
    { path: '/ship', en: 'Interactive map of the ship', fr: 'Carte interactive du navire' },
    { path: '/tour', en: '3D tour of the Black Whale', fr: 'Visite 3D du Black Whale' },
    {
      path: '/tour/modes',
      en: 'Playable modes and simulations',
      fr: 'Modes jouables et simulations',
    },
    {
      path: '/cinema',
      en: 'Black Whale Cinema, fan films and trailers',
      fr: 'Black Whale Cinema, films et bandes-annonces de fans',
    },
  ],
  method: [
    { path: '/cite', en: 'Citations and CSV', fr: 'Citations et CSV' },
    {
      path: '/about',
      en: 'Editorial method, scope and reuse',
      fr: 'Méthode éditoriale, périmètre et réutilisation',
    },
    {
      path: '/tour/sources',
      en: 'Evidence behind the ship reconstruction',
      fr: 'Sources de la reconstitution du navire',
    },
  ],
  feeds: [
    { path: '/sitemap.xml', en: 'XML sitemap', fr: 'Sitemap XML' },
    { path: '/sitemap-video.xml', en: 'Video sitemap', fr: 'Sitemap vidéo' },
    { path: '/cinema.rss', en: 'Cinema RSS', fr: 'Flux RSS du cinéma' },
  ],
} satisfies Record<string, DiscoveryLink[]>

export function markdownLink(label: string, url: string): string {
  return `[${label.replace(/[[\]\\]/g, '\\$&')}](${url})`
}

export function markdownDiscoveryLinks(
  links: readonly DiscoveryLink[],
  locale: Locale,
  urlFor: (path: string) => string,
): string {
  return links
    .map(({ path, ...labels }) => `- ${markdownLink(labels[locale], urlFor(path))}`)
    .join('\n')
}
