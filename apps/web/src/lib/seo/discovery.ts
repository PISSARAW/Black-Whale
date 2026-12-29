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
    { path: '/questions', en: 'Questions', fr: 'Questions' },
    { path: '/chapters', en: 'Chapter guide', fr: 'Chapitres' },
    {
      path: '/characters',
      en: 'Characters by chapter',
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
      fr: 'Chronologie des événements',
    },
    {
      path: '/relationships',
      en: 'Factions and character relationships',
      fr: 'Factions et relations',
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
      en: 'Modes, Nen controls and videos',
      fr: 'Modes, commandes de Nen et vidéos',
    },
    { path: '/ship', en: 'Interactive map of the ship', fr: 'Carte interactive du navire' },
    { path: '/tour', en: '3D tour of the Black Whale', fr: 'Visite 3D du Black Whale' },
    {
      path: '/tour/modes',
      en: 'Black Whale Games, solo and multiplayer',
      fr: 'Jeux Black Whale, solo et multijoueur',
    },
    {
      path: '/cinema',
      en: 'Black Whale Cinema, fan films and trailers',
      fr: 'Black Whale Cinema, films et bandes-annonces de fans',
    },
    {
      path: '/community',
      en: 'Community and social channels',
      fr: 'Communauté et réseaux sociaux',
    },
    { path: '/tiktok', en: 'TikTok videos', fr: 'Vidéos TikTok' },
    { path: '/shorts', en: 'YouTube Shorts', fr: 'YouTube Shorts' },
  ],
  method: [
    { path: '/cite', en: 'Cite events · CSV', fr: 'Citer un fait · CSV' },
    {
      path: '/about',
      en: 'Editorial method, scope and reuse',
      fr: 'Méthode et réutilisation',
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
