import { FILMS, filmPath } from '$lib/cinema/catalog'
import { localizePath, type Locale } from '$lib/i18n/config'
import { publicText } from '$lib/i18n/publicText'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import {
  DISCOVERY_PATH,
  DISCOVERY_ROUTES,
  FULL_DISCOVERY_PATH,
  markdownDiscoveryLinks,
  markdownLink,
} from '$lib/seo/discovery'
import { pageTranslations } from './localized-load'
import abilities from '../../../../../data/abilities/abilities.json'
import chapters from '../../../../../data/chapters/chapters.json'
import characters from '../../../../../data/characters/characters.json'
import events from '../../../../../data/events/events.json'

const chapterNumbers = chapters.map(({ number }) => number)
const firstChapter = Math.min(...chapterNumbers)
export const latestDiscoveryChapter = Math.max(...chapterNumbers)

const copy = {
  en: {
    summary:
      'Unofficial, non-commercial Hunter × Hunter archive about the Succession Contest, the Black Whale voyage and its passengers.',
    scope: `The archive documents a selection from chapters ${firstChapter}–${latestDiscoveryChapter}, with character dossiers, Nen rules, chapter citations and a chronology of the voyage. The site also offers an interactive ship map, a 3D reconstruction, playable scenarios and fan films. The source register documents the evidence and uncertainty behind the reconstruction. Playable scenarios and films are fan interpretations.`,
    island:
      '[Explore Greed Island](https://greed-island.exploreblackwhale.com/) is a standalone 3D fan game about the Greed Island arc, with island exploration, card collecting, spells and challenges.',
    indexes: 'Reference archives',
    experiences: 'Map, tour and fan projects',
    method: 'Editorial method and sources',
    feeds: 'Discovery and updates',
    full: 'Complete catalogue summaries (contains spoilers)',
    other: 'Guide en français',
    attribution:
      'Catalogue by Ginks, adapted from the [project repository](https://github.com/PISSARAW/Black-Whale) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hunter × Hunter is the work of Yoshihiro Togashi, published by Shueisha.',
    characters: 'Characters',
    abilities: 'Nen abilities',
    events: 'Events by chapter',
    films: 'Fan films and trailers',
    source: 'Manga chapters',
    status: 'Catalogue status',
    film: 'Adapted chapters',
  },
  fr: {
    summary:
      'Archive non officielle et non commerciale de Hunter × Hunter consacrée à la Guerre de Succession, au voyage du Black Whale et à ses passagers.',
    scope: `L’archive documente une sélection de chapitres entre le ${firstChapter} et le ${latestDiscoveryChapter}. Elle réunit des fiches de personnages, des règles de Nen, des références aux chapitres et une chronologie du voyage. Le site propose aussi une carte interactive, une reconstitution 3D du navire, des scénarios jouables et des films de fans. Le registre de sources documente les éléments établis et les incertitudes de la reconstitution. Les scénarios jouables et les films sont des interprétations de fans.`,
    island:
      '[Explore Greed Island](https://greed-island.exploreblackwhale.com/) est un jeu de fans autonome en 3D consacré à cet arc, avec exploration de l’île, collection de cartes, sorts et épreuves.',
    indexes: 'Archives de référence',
    experiences: 'Carte, visite et projets de fans',
    method: 'Méthode éditoriale et sources',
    feeds: 'Exploration et mises à jour',
    full: 'Résumés de tout le catalogue (contient des spoilers)',
    other: 'English guide',
    attribution:
      'Catalogue de Ginks, adapté à partir du [dépôt du projet](https://github.com/PISSARAW/Black-Whale) sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hunter × Hunter est l’œuvre de Yoshihiro Togashi, publiée par Shueisha.',
    characters: 'Personnages',
    abilities: 'Capacités de Nen',
    events: 'Événements par chapitre',
    films: 'Films et bandes-annonces de fans',
    source: 'Chapitres du manga',
    status: 'Statut dans le catalogue',
    film: 'Chapitres adaptés',
  },
} as const

function localizedUrl(path: string, locale: Locale): string {
  return absoluteUrl(localizePath(path, locale))
}

function guide(locale: Locale): string {
  const labels = copy[locale]
  const links = (routes: (typeof DISCOVERY_ROUTES)[keyof typeof DISCOVERY_ROUTES]) =>
    markdownDiscoveryLinks(routes, locale, (path) => localizedUrl(path, locale))
  const otherLocale = locale === 'en' ? 'fr' : 'en'
  return `# ${SITE_NAME}

> ${labels.summary}

${labels.scope}

${labels.attribution}

## ${labels.indexes}

${links(DISCOVERY_ROUTES.indexes)}

## ${labels.experiences}

${labels.island}

${links(DISCOVERY_ROUTES.experiences)}

## ${labels.method}

${links(DISCOVERY_ROUTES.method)}

## ${labels.feeds}

- ${markdownLink(labels.full, localizedUrl(FULL_DISCOVERY_PATH, locale))}
- ${markdownLink(labels.other, localizedUrl(DISCOVERY_PATH, otherLocale))}
${markdownDiscoveryLinks(DISCOVERY_ROUTES.feeds, locale, absoluteUrl)}
`
}

type Dossier = {
  path: string
  title: string
  summary?: string
  status?: string
  chapters?: readonly string[]
}

const characterDossiers: Dossier[] = characters.map((entry) => ({
  path: `/characters/${encodeURIComponent(entry.id)}`,
  title: entry.canonicalName,
  summary: entry.description,
  status: entry.canonStatus,
  chapters: entry.sources?.map(({ chapterId }) => chapterId),
}))

const abilityDossiers: Dossier[] = abilities.map((entry) => ({
  path: `/abilities/${encodeURIComponent(entry.id)}`,
  title: entry.name,
  summary: entry.description,
  status: entry.canonStatus,
  chapters: entry.sources?.map(({ chapterId }) => chapterId),
}))

const eventDossiers: Dossier[] = [...events]
  .sort((left, right) => left.chapter - right.chapter || left.sequence - right.sequence)
  .map((entry) => ({
    path: `/events/${encodeURIComponent(entry.id)}`,
    title: entry.title,
    summary: entry.summary,
    chapters: [`ch-${entry.chapter}`, ...(entry.sources ?? []).map(({ chapterId }) => chapterId)],
  }))

function dossierSection(title: string, dossiers: Dossier[], locale: Locale): string {
  const dictionary = pageTranslations(dossiers, locale)
  const translate = (value: string) =>
    publicText(value, locale, dictionary).replace(/\s+/g, ' ').trim()

  const entries = dossiers.map((entry) => {
    const link = markdownLink(translate(entry.title), localizedUrl(entry.path, locale))
    const sources = [...new Set(entry.chapters)].map((id) => id.replace(/^ch-/, '')).join(', ')
    return [
      `- ${link}`,
      entry.summary && translate(entry.summary),
      entry.status && `${copy[locale].status} — ${translate(entry.status)}`,
      sources && `${copy[locale].source} — ${sources}`,
    ]
      .filter(Boolean)
      .join(' · ')
  })

  return `## ${title} (${dossiers.length})\n\n${entries.join('\n')}`
}

function filmSection(locale: Locale): string {
  const entries = FILMS.map((film) => {
    const { title, synopsis } = film.copy[locale]
    const reference = film.chapters ? ` · ${copy[locale].film} — ${film.chapters.join('–')}` : ''
    return `- ${markdownLink(title, localizedUrl(filmPath(film), locale))} · ${synopsis}${reference}`
  })
  return `## ${copy[locale].films}\n\n${entries.join('\n')}`
}

// Build each representation once per process; serving it needs neither database nor rendering.
export const discoveryGuides = { en: guide('en'), fr: guide('fr') }
const fullDocuments = new Map<Locale, string>()

export function fullDiscoveryDocument(locale: Locale): string {
  const cached = fullDocuments.get(locale)
  if (cached) return cached

  const labels = copy[locale]
  const document =
    [
      discoveryGuides[locale].trimEnd(),
      dossierSection(labels.characters, characterDossiers, locale),
      dossierSection(labels.abilities, abilityDossiers, locale),
      dossierSection(labels.events, eventDossiers, locale),
      filmSection(locale),
    ].join('\n\n') + '\n'
  fullDocuments.set(locale, document)
  return document
}

export function discoveryResponse(body: string, locale: Locale, init?: ResponseInit): Response {
  const responseHeaders = new Headers(init?.headers)
  responseHeaders.set('content-type', 'text/plain; charset=utf-8')
  responseHeaders.set('content-language', locale)
  if (!responseHeaders.has('cache-control'))
    responseHeaders.set('cache-control', 'public, max-age=3600')
  return new Response(body, { ...init, headers: responseHeaders })
}
