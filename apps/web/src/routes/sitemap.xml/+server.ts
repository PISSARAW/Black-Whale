import {
  pages as ptPages,
  floors as ptFloors,
  rooms as ptRooms,
  videos as ptVideos,
} from '$lib/server/portugueseAtlas/catalog'
import {
  pages as spanishPages,
  floors,
  rooms,
  videos as esVideos,
} from '$lib/server/spanishAtlas/catalog'
import { sharePath } from '$lib/server/arabicAtlas/share'
import { galleryPath, videos } from '$lib/server/arabicAtlas/media'
import { faqPath } from '$lib/server/arabicAtlas/questions'
import { atlasPages } from '$lib/server/arabicAtlas/catalog'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { mapAlternates, mapLanguages } from '$lib/reading/mapLanguages'
import { comparisons, comparisonPath } from '$lib/server/theories/comparisons'
import { FIGHTING_ROSTER } from '$lib/fighting/roster'
import { theoryLanguages } from '$lib/seo/theoryLanguages'
import { mysteries } from '$lib/server/theories/mysteries'
import { theoryRoutes } from '$lib/server/theories/paths'
import { profileRoutes } from '$lib/server/community/profiles'
import { journeys, journeyPath } from '$lib/server/journeyCatalog'
import { guideAlternates, guideLanguages } from '$lib/reading/guideLanguages'
import { topics, topicPath } from '$lib/server/voyageQuestions'
import { voyageNotes } from '$lib/server/voyageNotes'
import type { RequestHandler } from '@sveltejs/kit'
import characterCatalogue from '../../../../../data/characters/characters.json'
import abilityCatalogue from '../../../../../data/abilities/abilities.json'
import eventCatalogue from '../../../../../data/events/events.json'
import { SITE_URL } from '$lib/seo/config'
import { DISCOVERY_ROUTES, GUIDE_PATH } from '$lib/seo/discovery'
import { escapeXml } from '$lib/seo/xml'
import { cinemaPaths } from '$lib/cinema/discovery.server'
import { LOCALES, LOCALE_TAGS, localizePath } from '$lib/i18n/config'
import { PUBLIC_FEATURES } from '$lib/config/features'

type SitemapEntry = { path: string; changefreq: string; priority: string; lastmod?: string }

const maxModified = (items: Array<{ modifiedAt: string }>) =>
  items.reduce(
    (latest, item) => (item.modifiedAt > latest ? item.modifiedAt : latest),
    '1970-01-01',
  )

const CHARACTER_LASTMOD = maxModified(characterCatalogue)
const ABILITY_LASTMOD = maxModified(abilityCatalogue)
const EVENT_LASTMOD = maxModified(eventCatalogue)
const EDITORIAL_LASTMOD = '2026-11-13'
const CINEMA_LASTMOD = '2026-12-15'
const international = new Set([...theoryRoutes(), ...profileRoutes()])

const staticRoutes: SitemapEntry[] = [
  { path: '/cite', changefreq: 'weekly', priority: '0.8' },
  { path: '/cite/links', changefreq: 'monthly', priority: '0.6' },
  ...[
    '/mysteries',
    ...comparisons.map(comparisonPath),
    '/clash',
    '/nen-simulator',
    ...FIGHTING_ROSTER.map((fighter) => '/clash/' + fighter.id),
    ...mysteries.map((m) => '/mysteries/' + m.slug),
    '/theories',
    '/theories/arena',
    '/theories/backtest',
    '/theories/community',
    ...profileRoutes(),
    ...theoryRoutes(),
    '/journeys',
    ...journeys.map(journeyPath),
    '/questions',
    ...topics.map((t) => topicPath(t.slug)),
  ].map((path) => ({
    path,
    priority: '0.8',
    changefreq: 'weekly',
  })),
  { path: '/chapters', changefreq: 'weekly', priority: '0.9' },
  ...Array.from(voyageNotes.keys(), (number) => ({
    path: '/chapters/' + number,
    changefreq: 'monthly',
    priority: '0.8',
  })),
  { path: '/community', changefreq: 'monthly', priority: '0.7' },
  { path: '/tiktok', changefreq: 'daily', priority: '0.7' },
  { path: '/shorts', changefreq: 'weekly', priority: '0.7' },
  { path: '/', changefreq: 'weekly', priority: '1.0', lastmod: '2026-12-14' },
  ...DISCOVERY_ROUTES.analyses.map(({ path }) => ({ path, changefreq: 'weekly', priority: '0.8' })),
  { path: '/greed-island', changefreq: 'monthly', priority: '0.6' },
  { path: '/ship', changefreq: 'weekly', priority: '0.9', lastmod: EVENT_LASTMOD },
  { path: '/tour', changefreq: 'monthly', priority: '0.8', lastmod: EDITORIAL_LASTMOD },
  { path: '/tour/modes', changefreq: 'monthly', priority: '0.7', lastmod: EDITORIAL_LASTMOD },
  { path: '/tour/sources', changefreq: 'monthly', priority: '0.6', lastmod: EDITORIAL_LASTMOD },
  { path: '/tour/morena', changefreq: 'monthly', priority: '0.6', lastmod: EDITORIAL_LASTMOD },
  { path: '/characters', changefreq: 'weekly', priority: '0.9', lastmod: CHARACTER_LASTMOD },
  { path: '/recap', changefreq: 'weekly', priority: '0.7' },
  { path: '/timeline/parallel', changefreq: 'weekly', priority: '0.7' },
  { path: '/timeline', changefreq: 'weekly', priority: '0.8', lastmod: EVENT_LASTMOD },
  ...(PUBLIC_FEATURES.perspectives
    ? [{ path: '/perspectives', changefreq: 'weekly', priority: '0.8', lastmod: CHARACTER_LASTMOD }]
    : []),
  { path: '/relationships', changefreq: 'weekly', priority: '0.7', lastmod: CHARACTER_LASTMOD },
  { path: '/abilities', changefreq: 'weekly', priority: '0.7', lastmod: ABILITY_LASTMOD },
  { path: '/nen-academy', changefreq: 'monthly', priority: '0.8' },
  { path: '/nen-archive', changefreq: 'monthly', priority: '0.6' },
  { path: '/fighting', changefreq: 'monthly', priority: '0.6' },
  { path: '/arena', changefreq: 'monthly', priority: '0.6' },
  { path: '/infiltration', changefreq: 'monthly', priority: '0.6' },
  { path: '/reconstruction', changefreq: 'monthly', priority: '0.6' },
  { path: '/reconstruction/v3', changefreq: 'monthly', priority: '0.6' },
  ...(PUBLIC_FEATURES.compare
    ? [{ path: '/compare', changefreq: 'monthly', priority: '0.6', lastmod: CHARACTER_LASTMOD }]
    : []),
  { path: '/simulations', changefreq: 'monthly', priority: '0.5', lastmod: EVENT_LASTMOD },
  { path: GUIDE_PATH, changefreq: 'monthly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.6', lastmod: '2026-12-14' },
]

const characterRoutes: SitemapEntry[] = characterCatalogue.map(({ id }) => ({
  path: `/characters/${encodeURIComponent(id)}`,
  changefreq: 'monthly',
  priority: '0.6',
  lastmod: characterCatalogue.find((character) => character.id === id)!.modifiedAt,
}))

const abilityRoutes: SitemapEntry[] = abilityCatalogue.map(({ id, modifiedAt }) => ({
  path: `/abilities/${encodeURIComponent(id)}`,
  changefreq: 'monthly',
  priority: '0.7',
  lastmod: modifiedAt,
}))

const eventRoutes: SitemapEntry[] = eventCatalogue.map(({ id, modifiedAt }) => ({
  path: `/events/${encodeURIComponent(id)}`,
  changefreq: 'monthly',
  priority: '0.6',
  lastmod: modifiedAt,
}))

function editionUrls(
  languages: readonly { path: string }[],
  alternates: readonly { tag: string; path: string }[],
) {
  const guideLinks = alternates
    .map(
      ({ tag, path }) =>
        `    <xhtml:link rel="alternate" hreflang="${tag}" href="${SITE_URL}${path}" />`,
    )
    .join('\n')
  return languages
    .map(({ path }) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n${guideLinks}\n  </url>`)
    .join('\n')
}
const guideUrls = [
  `  <url><loc>${SITE_URL}${sharePath}</loc></url>`,
  `  <url><loc>${SITE_URL}${galleryPath}</loc></url>`,
  ...videos.map((v) => `  <url><loc>${SITE_URL}${v.path}</loc></url>`),
  `  <url><loc>${SITE_URL}${faqPath}</loc></url>`,
  ...[
    ...ptPages,
    ...ptFloors,
    ...ptRooms,
    ...ptVideos,
    ...spanishPages,
    ...floors,
    ...rooms,
    ...esVideos,
  ].map(
    (p) =>
      `<url><loc>${SITE_URL}${p.path}</loc>${'image' in p ? `<image:image><image:loc>${SITE_URL}${p.image}</image:loc></image:image>` : ''}</url>`,
  ),
  ...atlasPages.map(
    (page) =>
      `  <url><loc>${SITE_URL}${page.path}</loc>${'image' in page ? `<image:image><image:loc>${SITE_URL}${page.image}</image:loc></image:image>` : ''}</url>`,
  ),
  `  <url><loc>${SITE_URL}${arabicTourPath}</loc></url>`,
  editionUrls(guideLanguages, guideAlternates),
  editionUrls(mapLanguages, mapAlternates),
].join('\n')

export const GET: RequestHandler = async () => {
  const cinemaRoutes = (await cinemaPaths()).map((path) => ({
    path,
    changefreq: 'weekly',
    priority: '0.7',
    lastmod: CINEMA_LASTMOD,
  }))
  // Every route exists once per locale, and each entry lists all of its
  // translations so a crawler that finds one finds the others.
  const urls = [
    ...staticRoutes,
    ...cinemaRoutes,
    ...characterRoutes,
    ...abilityRoutes,
    ...eventRoutes,
  ]
    .flatMap(({ path, changefreq, priority, lastmod }) => {
      const translated = international.has(path)
      const pages = translated
        ? theoryLanguages(path)
        : LOCALES.map((locale) => ({
            tag: LOCALE_TAGS[locale].html,
            path: localizePath(path, locale),
          }))
      if (path === '/tour')
        pages.push(
          { tag: 'pt-BR', path: '/pt-br/tour' },
          { tag: 'es', path: '/es/tour' },
          { tag: 'ar', path: '/ar/tour' },
        )
      const links = translated ? [...pages, { tag: 'x-default', path }] : pages
      const alternates = links
        .map(
          (page) =>
            `      <xhtml:link rel="alternate" hreflang="${page.tag}" href="${escapeXml(SITE_URL + page.path)}" />`,
        )
        .join('\n')
      const lastModified = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''

      return pages.map(
        (page) =>
          `  <url>\n    <loc>${escapeXml(`${SITE_URL}${page.path}`)}</loc>\n${alternates}${lastModified}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
      )
    })
    .join('\n')
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n${guideUrls}\n</urlset>\n`

  return new Response(sitemap, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
