import { foldSearch, searchWords } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'

const resources = [
  {
    site: 'VIZ',
    url: 'https://www.viz.com/shonenjump/chapters/hunter-x-hunter',
    en: 'Manga chapters · English edition',
    fr: 'Chapitres du manga · édition anglaise',
    tags: 'read lire manga tome volumes chapitre chapters shonen jump official officiel',
  },
  {
    site: 'Black Whale Nexus',
    url: 'https://black-whale-nexus.sarbast.dev/storylines',
    en: 'Intersections between storylines',
    fr: 'Croisements entre les intrigues',
    tags: 'timeline chronologie succession princes morena kurapika troupe beyond hisoka halkenburg nen mafia intrigue',
  },
  {
    site: 'Black Whale Nexus',
    url: 'https://black-whale-nexus.sarbast.dev/knowledge',
    en: 'Character knowledge',
    fr: 'Connaissances des personnages',
    tags: 'qui sait savoir observation secrets who knows what facts faits',
  },
  {
    site: 'AniMapVerse',
    url: 'https://animapverse.com/en/hunter-x-hunter/arcs/dark-continent-expedition-succession-contest',
    en: 'Map and events of the expedition',
    fr: 'Carte et événements de l’expédition',
    tags: 'succession black whale monde lieux continent carte map world voyage voyage bateau kakin events',
  },
]
export function resourceIndex(locale: Locale, query = '') {
  const terms = searchWords(query)
  return resources.flatMap((entry) => {
    const words = foldSearch([entry.site, entry.fr, entry.en, entry.tags].join(' ')).split(' ')
    if (query && !terms.some((term) => words.includes(term))) return []
    return [{ url: entry.url, site: entry.site, title: entry[locale] }]
  })
}
