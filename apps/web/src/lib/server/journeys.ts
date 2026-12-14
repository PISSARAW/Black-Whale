import { parsePathname, type Locale } from '$lib/i18n/config'
import { FILMS, filmIsReadable, filmPath } from '$lib/cinema/catalog'
import { games, journeys, journeyPath, type Journey } from './journeyCatalog'
import type { SearchDocument } from './siteSearchRanking'

function destinations(item: Journey, limit?: number) {
  const [tier, location] = item.place
  const film = FILMS.find((f) => f.slug === item.film)
  const map = new URLSearchParams({ tier: 'tier-' + tier, location, eventId: item.event })
  return {
    chapter: '/chapters/' + item.chapter,
    event: '/events/' + item.event,
    question: '/questions/' + item.question,
    person: '/characters/' + item.person[0],
    ability: item.ability && '/abilities/' + item.ability[0],
    map: '/ship?' + map,
    view: item.view && '/tour?mangaView=' + item.view,
    film: film && filmIsReadable(film, limit) ? filmPath(film) : undefined,
    game: item.game && games[item.game].path,
    simulation: '/simulations?eventId=' + item.event,
    scenario: item.source && '/scenarios?chapter=' + item.chapter + '&source=' + item.source,
  }
}

function visible(limit?: number) {
  return journeys.filter((item) => item.chapter <= (limit ?? Infinity))
}

function summary(item: Journey, locale: Locale) {
  return {
    href: journeyPath(item),
    title: item.title[locale],
    chapter: item.chapter,
    focus: item.focus[locale],
  }
}

export function journeyIndex(locale: Locale, limit?: number) {
  return visible(limit).map((item) => {
    const paths = destinations(item, limit)
    return {
      ...summary(item, locale),
      tier: item.place[0],
      film: !!paths.film,
      game: !!paths.game,
      view: !!paths.view,
    }
  })
}

export function journeyDetail(slug: string, locale: Locale, limit?: number) {
  const item = visible(limit).find((i) => i.slug === slug)
  if (!item) return null
  const paths = destinations(item, limit)
  const film = FILMS.find((f) => filmPath(f) === paths.film)
  return {
    ...summary(item, locale),
    paths,
    person: item.person[1],
    ability: item.ability?.[1],
    tier: item.place[0],
    place: item.place[locale === 'fr' ? 3 : 2],
    film: film?.copy[locale].title,
    project: film && !film.chapters,
    game: item.game && games[item.game][locale],
  }
}

// Match selectors as well as paths. A generic visit to the map or the lab
// has no story context. Hashes are client-only, so questions match by topic.
function matches(url: URL, path: string, href: string) {
  const [pathname, query] = href.split('#')[0].split('?')
  if (pathname !== path) return false
  if (path === '/ship')
    return url.searchParams.get('eventId') === new URLSearchParams(query).get('eventId')
  return Array.from(new URLSearchParams(query)).every(
    ([key, value]) => url.searchParams.get(key) === value,
  )
}

export function journeyContext(url: URL, limit?: number) {
  const { path, locale } = parsePathname(url.pathname)
  return visible(limit).flatMap((item) => {
    const paths = destinations(item, limit)
    if (!Object.values(paths).some((href) => href && matches(url, path, href))) return []
    const { title, chapter, href } = summary(item, locale)
    return [
      {
        title,
        chapter,
        href,
        archive: paths.chapter,
        map: paths.map,
        film: paths.film,
        game: paths.game,
        simulation: paths.simulation,
      },
    ]
  })
}

export function journeyDocuments(): SearchDocument[] {
  return journeys.map((item) => ({
    id: 'journey:' + item.slug,
    kind: 'page',
    chapter: item.chapter,
    title: item.title.en,
    titleEn: item.title.en,
    titleFr: item.title.fr,
    href: journeyPath(item),
    text: 'journey parcours ' + item.focus.en + ' ' + item.focus.fr,
    excerpt: item.focus.en,
    excerptFr: item.focus.fr,
    category: 'none',
    dated: true,
  }))
}
