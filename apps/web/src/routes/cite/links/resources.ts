import { localizePath, type Locale } from '$lib/i18n/config'

const destinations = [
  ['/ship', 'Interactive Black Whale map', 'Carte interactive du Black Whale'],
  ['/tour', '3D tour of the Black Whale', 'Visite 3D du Black Whale'],
  ['/chapters', 'Succession War chapter guide', 'Guide des chapitres de la guerre de succession'],
  ['/characters', 'Black Whale passenger index', 'Registre des passagers du Black Whale'],
  ['/abilities', 'Nen ability index', 'Répertoire des capacités de Nen'],
  ['/theories', 'Succession War fan theories', 'Théories de fans sur la guerre de succession'],
  ['/cinema', 'Hunter × Hunter fan films', 'Films de fans Hunter × Hunter'],
  ['/clash', 'Black Whale Clash', 'Black Whale Clash'],
  ['/greed-island', 'Greed Island', 'Greed Island'],
  ['/cite', 'Sources and scene index', 'Sources et index des scènes'],
] as const

export function communityResources(locale: Locale) {
  return destinations.map(([path, en, fr]) => ({
    path: localizePath(path, locale),
    title: locale === 'fr' ? fr : en,
    chapters: [],
  }))
}
