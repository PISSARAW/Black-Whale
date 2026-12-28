import { indexPath } from '$lib/server/arabicAtlas/citations'
import { galleryTitle, galleryPath, videos as tourVideos } from '$lib/server/arabicAtlas/media'
import { faqPath, faqTitle, visibleSections } from '$lib/server/arabicAtlas/questions'
import { atlasPages } from '$lib/server/arabicAtlas/catalog'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { citationMarkdown } from './citationAnswers'
import { mapEditions } from './mapEditions'
import { characterAnswers } from './characterAnswers'
import { cinemaGuides, guidePath } from '$lib/cinema/guides'
import { comparisons, comparisonPath } from './theories/comparisons'
import { tools } from '$lib/guide/tools'
import { journeyIndex } from './journeys'
import { editions } from './readingGuide'
import { questionTopic, topics } from './voyageQuestions'
import { voyageNotes } from './voyageNotes'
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

const chapterNumbers = [...chapters.map(({ number }) => number), ...voyageNotes.keys()]
const firstChapter = Math.min(...chapterNumbers)
export const latestDiscoveryChapter = Math.max(...chapterNumbers)

const copy = {
  en: {
    summary: 'Fan search engine and knowledge base for the Hunter × Hunter Succession War.',
    scope: `Chapters ${firstChapter}–${latestDiscoveryChapter}. Manga sources, estimated 3D layouts, fan games and films.`,
    island:
      '[Greed Island](https://greed-island.exploreblackwhale.com/) · 3D browser game · [Cards](https://greed-island.exploreblackwhale.com/cards)',
    indexes: 'Archives',
    experiences: 'Fan projects',
    method: 'Sources',
    full: 'Catalogue (spoilers)',
    other: 'Français',
    attribution:
      'Catalogue by Ginks · [Source](https://github.com/PISSARAW/Black-Whale) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hunter × Hunter © Yoshihiro Togashi / Shueisha.',
    characters: 'Characters',
    abilities: 'Nen abilities',
    events: 'Events by chapter',
    films: 'Fan films and trailers',
    source: 'Manga chapters',
    status: 'Catalogue status',
    film: 'Adapted chapters',
  },
  fr: {
    summary: 'Moteur de recherche et base de connaissances H×H · Guerre de succession.',
    scope: `Ch. ${firstChapter}–${latestDiscoveryChapter} · 3D estimée.`,
    island:
      '[Greed Island](https://greed-island.exploreblackwhale.com/) · jeu 3D · [Cartes](https://greed-island.exploreblackwhale.com/cards)',
    indexes: 'Archives',
    experiences: 'Projets',
    method: 'Sources',
    full: 'Catalogue (spoilers)',
    other: 'English',
    attribution:
      'Ginks · [Dépôt](https://github.com/PISSARAW/Black-Whale) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Hunter × Hunter © Yoshihiro Togashi / Shueisha.',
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

// Compact labels keep the short discovery guide below 3,000 characters.
const shortLabels: Record<string, [string, string]> = {
  '/clash': ['Clash', 'Clash'],
  '/nen-simulator': ['Nen lab', 'Simu Nen'],
  '/theories/arena': ['Arena', 'Arène'],
  '/cite': ['Answers', 'Réponses'],
  '/theories/community': ['Creators', 'Créateurs'],
  '/reconstruction': ['Routes', 'Trajets'],
  '/simulations': ['Scenarios', 'Scénarios'],
  '/greed-island': ['Demo', 'Démo'],
  '/guide': ['Tools', 'Outils'],
  '/ship': ['Ship map', 'Plan'],
  '/tour/modes': ['Game modes', 'Jeux'],
  '/tour': ['3D tour', 'Visite 3D'],
  '/war': ['Recap', 'Résumé'],
  '/war/kakin-princes': ['Kakin princes', 'Princes'],
  '/war/mysteries': ['Mysteries', 'Mystères'],
  '/war/movements': ['Movements', 'Déplacements'],
  '/war/who-knows-what': ['Who knows what', 'Qui sait quoi'],
  '/war/alliances': ['Alliances', 'Alliances'],
  '/cinema': ['Cinema', 'Cinéma'],
  '/about': ['Method', 'Méthode'],
  '/abilities': ['Compare Nen', 'Nen'],
  '/characters': ['Characters', 'Personnages'],
  '/timeline': ['Timeline', 'Chronologie'],
  '/relationships': ['Relationships', 'Relations'],
}

const extraPaths = new Set(['/tiktok', '/shorts', '/community', '/tour/sources'])

function toolGuide(locale: Locale) {
  const links = tools.map((tool) => {
    const [name, description] = tool[locale]
    return '- ' + markdownLink(name, localizedUrl(tool.path, locale)) + ' · ' + description
  })
  return [locale === 'fr' ? '## Outils' : '## Tools', ...links].join('\n')
}

function guide(locale: Locale): string {
  const labels = copy[locale]
  const links = (routes: (typeof DISCOVERY_ROUTES)[keyof typeof DISCOVERY_ROUTES]) =>
    routes
      .filter((route) => !extraPaths.has(route.path))
      .map((route) => {
        const label = shortLabels[route.path]?.[locale === 'fr' ? 1 : 0] ?? route[locale]
        return '- ' + markdownLink(label, localizedUrl(route.path, locale))
      })
      .join('\n')
  const otherLocale = locale === 'en' ? 'fr' : 'en'
  return `# ${SITE_NAME}

> ${labels.summary}

${labels.scope}
${markdownLink(locale === 'fr' ? 'Kurapika' : 'Search for Kurapika', localizedUrl('/results?q=Kurapika', locale))}

${labels.attribution}

## ${labels.indexes}

${links(DISCOVERY_ROUTES.indexes)}
- ${markdownLink(locale === 'fr' ? '12 langues' : '12 languages', localizedUrl('/black-whale', locale))}
${links(DISCOVERY_ROUTES.analyses)}

## ${locale === 'fr' ? 'Théories' : 'Theories'}

- ${markdownLink(locale === 'fr' ? 'Q&R' : 'Q&A', localizedUrl('/theories/answers.json', locale))}
- ${markdownLink('JSON-LD', localizedUrl('/theories/graph.jsonld', locale))}
- ${markdownLink('MD', localizedUrl('/theories/sources.md', locale))}
- ${markdownLink('JSON', localizedUrl('/theories/catalog.json', locale))}
- ${markdownLink('RSS', localizedUrl('/theories/feed.xml', locale))}

## ${labels.experiences}

- ${markdownLink('جولة 3D', absoluteUrl(arabicTourPath))} [ES](/es/llms.txt) [PT](/pt-br/llms.txt) [عربي](${indexPath})
${labels.island}
${tools
  .filter((tool) => !['/', '/abilities#compare', '/greed-island'].includes(tool.path))
  .map(
    (tool) =>
      '- ' +
      markdownLink(
        shortLabels[tool.path]?.[locale === 'fr' ? 1 : 0] ?? tool[locale][0],
        localizedUrl(tool.path, locale),
      ),
  )
  .join('\n')}

${links(DISCOVERY_ROUTES.experiences)}

## ${labels.method}

${links(DISCOVERY_ROUTES.method)}
- ${markdownLink('JSON', localizedUrl('/cite/answers.json', locale))}

- ${markdownLink(labels.full, localizedUrl(FULL_DISCOVERY_PATH, locale))}
- ${markdownLink(labels.other, localizePath(DISCOVERY_PATH, otherLocale))}
${markdownDiscoveryLinks(DISCOVERY_ROUTES.feeds, locale, (path) =>
  path === '/sitemap.xml' ? absoluteUrl(path) : path,
)}
`
    .replace(/^- /gm, '')
    .replace(/\n\n/g, '\n')
}

type Dossier = {
  path: string
  title: string
  summary?: string
  status?: string
  chapters?: readonly string[]
  provenance?: string
}

function supplementarySource(sources: readonly { chapterId: string; note?: string }[]) {
  return sources.find(({ chapterId }) => chapterId === 'ch-unknown')?.note
}

const characterDossiers: Dossier[] = characters.map((entry) => ({
  path: `/characters/${encodeURIComponent(entry.id)}`,
  title: entry.canonicalName,
  provenance: supplementarySource(entry.sources),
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
    const sources = [...new Set(entry.chapters)]
      .filter((id) => id !== 'ch-unknown')
      .map((id) => id.replace(/^ch-/, ''))
      .join(', ')
    return [
      `- ${link}`,
      entry.summary && translate(entry.summary),
      entry.status && `${copy[locale].status} — ${translate(entry.status)}`,
      entry.provenance && translate(entry.provenance),
      sources && `${copy[locale].source} — ${sources}`,
    ]
      .filter(Boolean)
      .join(' · ')
  })

  return `## ${title} (${dossiers.length})\n\n${entries.join('\n')}`
}

function voyageSection(locale: Locale, limit?: number) {
  const title = locale === 'fr' ? 'Chapitres du Black Whale' : 'Black Whale chapter guide'
  const label = locale === 'fr' ? 'Chapitre ' : 'Chapter '
  const entries = Array.from(
    [...voyageNotes].filter(([number]) => limit === undefined || number <= limit),
    ([number, note]) =>
      '- ' +
      markdownLink(label + number, localizedUrl('/chapters/' + number, locale)) +
      ' — ' +
      note[locale],
  )
  return ['## ' + title, '', ...entries].join('\n')
}

function journeySection(locale: Locale, limit?: number) {
  const items = journeyIndex(locale, limit)
  if (!items.length) return ''
  return [
    locale === 'fr' ? '## Parcours du Black Whale' : '## Black Whale journeys',
    ...items.map(
      (item) =>
        '- ' +
        markdownLink(item.title, localizedUrl(item.href, locale)) +
        ' · Ch. ' +
        item.chapter +
        ' — ' +
        item.focus,
    ),
  ].join('\n')
}

function questionSection(locale: Locale) {
  const title = locale === 'fr' ? 'Questions sur le Black Whale' : 'Black Whale questions'
  const groups = topics.map(({ slug }) => {
    const topic = questionTopic(slug, locale)!
    const heading = markdownLink(topic.title, localizedUrl(topic.path, locale))
    const entries = topic.cards.map((card) => {
      const question = markdownLink(card.question, localizedUrl(topic.path + '#' + card.id, locale))
      const source = card.resource
        ? markdownLink('Explore Black Whale', localizedUrl(card.resource, locale))
        : card.chapters
            .map((n) => markdownLink('Ch. ' + n, localizedUrl('/chapters/' + n, locale)))
            .join(' · ')
      return '- ' + question + ' ' + card.answer + ' · ' + source
    })
    return ['### ' + heading, '', ...entries].join('\n')
  })
  return ['## ' + title, ...groups].join('\n\n')
}

function filmSection(locale: Locale): string {
  const guides = cinemaGuides.map(
    (item) => '- ' + markdownLink(item[locale].title, localizedUrl(guidePath(item.slug), locale)),
  )
  const entries = FILMS.map((film) => {
    const { title, synopsis } = film.copy[locale]
    const reference = film.chapters ? ` · ${copy[locale].film} — ${film.chapters.join('–')}` : ''
    const page = localizedUrl(filmPath(film), locale)
    return `- ${markdownLink(title, page)} · ${synopsis}${reference} · ${markdownLink('Markdown', page + '/source.md')}`
  })
  return `## ${copy[locale].films}\n\n${[...guides, ...entries].join('\n')}`
}

// Build each representation once per process; serving it needs neither database nor rendering.
export const discoveryGuides = { en: guide('en'), fr: guide('fr') }
const fullDocuments = new Map<Locale, string>()

export function fullDiscoveryDocument(locale: Locale, limit?: number): string {
  // Profiles and films can describe later events. A partial guide contains only
  // chapter-scoped text and never reads from or writes to the full-document cache.
  if (limit !== undefined && limit < latestDiscoveryChapter) {
    return (
      '# ' +
      SITE_NAME +
      '\n\n' +
      toolGuide(locale) +
      '\n\n' +
      voyageSection(locale, limit) +
      '\n\n' +
      journeySection(locale, limit) +
      '\n'
    )
  }
  const cached = fullDocuments.get(locale)
  if (cached) return cached

  const labels = copy[locale]
  const document =
    [
      discoveryGuides[locale].trimEnd(),
      [
        markdownLink('JSON', localizedUrl('/cite/answers.json', locale)),
        markdownLink('Markdown', localizedUrl('/cite/answers.md', locale)),
        markdownLink(
          locale === 'fr' ? 'Partager une ressource' : 'Share a resource',
          localizedUrl('/cite/links', locale),
        ),
      ].join(' · '),
      citationMarkdown(locale),
      toolGuide(locale),
      [
        locale === 'fr' ? '## Comparaisons de théories' : '## Theory comparisons',
        ...comparisons.map(
          (item) => '- ' + markdownLink(item[locale], localizedUrl(comparisonPath(item), locale)),
        ),
      ].join('\n'),
      markdownDiscoveryLinks(
        [...DISCOVERY_ROUTES.experiences, ...DISCOVERY_ROUTES.method].filter((route) =>
          extraPaths.has(route.path),
        ),
        locale,
        (path) => localizedUrl(path, locale),
      ),
      [
        markdownLink('Visita 3D em português', absoluteUrl('/pt-br/llms.txt')),
        markdownLink('Visita 3D en español', absoluteUrl('/es/llms.txt')),
        '## طوابق الحوت الأسود وأماكن الجولة ثلاثية الأبعاد',
        markdownLink('فهرس الجولة بالعربية', absoluteUrl(indexPath)),
        markdownLink(galleryTitle, absoluteUrl(galleryPath)),
        ...tourVideos.map(
          (v) => '- ' + markdownLink(v.title, absoluteUrl(v.path)) + ' ' + v.description,
        ),
        markdownLink(faqTitle, absoluteUrl(faqPath)),
        ...visibleSections(Infinity).flatMap((s) =>
          s.items.map(
            (q) =>
              '- ' + markdownLink(q.question, absoluteUrl(faqPath + '#' + q.id)) + ' ' + q.answer,
          ),
        ),
        ...atlasPages.map(
          (page) =>
            '- ' + markdownLink(page.name, absoluteUrl(page.path)) + ' · ' + page.description,
        ),
      ].join('\n'),
      mapEditions
        .map(
          (item) =>
            '- ' +
            markdownLink(item.copy.title, absoluteUrl(item.path)) +
            ' · ' +
            markdownLink('TXT', absoluteUrl(item.path + '.txt')),
        )
        .join('\n'),
      editions
        .map(
          ({ copy, path }) =>
            '- ' +
            markdownLink(copy.label, absoluteUrl(path)) +
            ' · ' +
            markdownLink(copy.text, absoluteUrl(path + '.txt')),
        )
        .join('\n'),
      voyageSection(locale, limit),
      questionSection(locale),
      journeySection(locale, limit),
      markdownLink(
        locale === 'fr' ? 'Scènes par chapitre · CSV' : 'Scenes by chapter · CSV',
        localizedUrl('/cite/scenes.csv', locale),
      ),
      characterAnswers(locale)
        .map(
          (item) =>
            '- ' +
            markdownLink(
              item.question,
              localizedUrl('/characters', locale) + '#answer-' + item.id,
            ) +
            ' ' +
            item.answer +
            ' · ' +
            item.chapters
              .map((n) => markdownLink('Ch. ' + n, localizedUrl('/chapters/' + n, locale)))
              .join(', '),
        )
        .join('\n'),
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
