import { tiers as layout } from '../arabicAtlas/catalog'
import { videos as films } from '../arabicAtlas/media'
import type { SearchDocument } from '../siteSearchRanking'
type Edition = {
  prefix: string
  terms: string[]
  copy: typeof import('../spanishAtlas/copy').copy
  places: Record<string, string[]>
  practical: string[][]
  roomAliases: Record<string, string[]>
  alternateQuestions: (id: string) => string[]
}
export function createAtlas({
  prefix,
  copy,
  terms,
  places,
  practical,
  roomAliases,
  alternateQuestions,
}: Edition) {
  const root = prefix + '/black-whale/tour'
  const walk = prefix + '/tour?world=free'
  const faq = root + '/faq'
  const media = root + '/media'
  const share = root + '/share'
  const map = prefix + '/black-whale/map'
  const summaries = [copy.reception, copy.services, copy.exterior, copy.routes, copy.cargo]
  const floors = layout.map(({ number, visibleFrom, stops }) => ({
    name: copy.level + number + copy.ship,
    number,
    visibleFrom,
    path: root + '/tier-' + number,
    description: summaries[number - 1],
    stops: stops.map(({ slug, id, image, chapter, visibleFrom }) => {
      const [name, description, look, evidence, caption] = places[slug]
      return {
        slug,
        id,
        image,
        chapter,
        visibleFrom,
        name,
        description,
        look,
        evidence,
        caption,
        number,
        path: root + '/' + slug,
        walk: walk + '&space=' + id,
      }
    }),
  }))
  const rooms = floors.flatMap((f) => f.stops)
  type Room = (typeof rooms)[number]
  const videos = films.map(({ slug, release, poster, seconds, embed, destination }) => ({
    slug,
    release,
    poster,
    seconds,
    embed,
    destination,
    path: media + '/' + slug,
    ...(slug === 'the-crossing'
      ? {
          title: copy.crossing,
          description: copy.crossingDescription,
          markers: [copy.departure, copy.night, copy.arrival],
        }
      : {
          title: copy.princes,
          description: copy.princesDescription,
          markers: [] as string[],
        }),
  }))
  const variants = [
    copy.virtual,
    copy.walk3d,
    copy.tour,
    copy.inside,
    copy.explore,
    copy.interactive,
    copy.mobile,
    copy.phone,
    copy.succession,
    copy.online,
    copy.visit,
    copy.download,
  ]
  const guide = {
    path: root,
    name: copy.title,
    description: copy.description,
  }
  const pages = [
    guide,
    {
      path: faq,
      name: copy.faqTitle,
      description: copy.faqDescription,
    },
    {
      path: media,
      name: copy.mediaTitle,
      description: copy.mediaDescription,
    },
    {
      path: share,
      name: copy.shareTitle,
      description: copy.shareDescription,
    },
  ]
  function catalog(cap?: number) {
    const max = cap ?? Infinity
    const tiers = floors
      .map((f) => ({ ...f, stops: f.stops.filter((r) => r.visibleFrom <= max) }))
      .filter((f) => f.stops.length)
    const stops = tiers.flatMap((f) => f.stops)
    const movies = cap === undefined ? videos : []
    const resources = [
      ...pages.slice(0, 3),
      { path: map, name: copy.mapTitle },
      ...movies.map((v) => ({ path: v.path, name: v.title })),
      ...tiers,
      ...stops,
    ]
    const answers = practical
      .map(([id, question, answer]) => ({
        id,
        question,
        answer,
        room: undefined as Room | undefined,
      }))
      .concat(
        stops.flatMap((room) =>
          [
            {
              id: room.slug + '-place',
              question: copy.where,
              answer: copy.level + room.number + '. ' + room.description,
            },
            { id: room.slug + '-look', question: copy.look, answer: room.look },
            {
              id: room.slug + '-source',
              question: copy.source,
              answer: 'Capítulo ' + room.chapter + '. ' + room.evidence,
            },
          ].map((q) => ({ ...q, question: room.name + ' · ' + q.question, room })),
        ),
      )
    return { tiers, stops, movies, resources, answers }
  }
  function documents(): SearchDocument[] {
    const doc = (
      item: { name: string; path: string; description: string; visibleFrom?: number },
      aliases: string[] = [],
    ): SearchDocument => ({
      id: 'page:' + item.path,
      kind: 'page',
      chapter: item.visibleFrom ?? null,
      dated: true,
      category: 'none',
      href: item.path,
      title: item.name,
      titleEn: item.name,
      titleFr: item.name,
      text: item.description,
      excerpt: item.description,
      aliases,
    })
    return [
      ...pages.map((p) => doc(p, p.path === root ? variants : [])),
      ...floors.map((f) =>
        doc(
          f,
          terms.flatMap((n) => [n + ' ' + f.number, n + ' ' + f.number + copy.ship]),
        ),
      ),
      ...rooms.map((r) =>
        doc(r, [...(roomAliases[r.slug] ?? []), r.name + ' Black Whale', r.name + copy.whale]),
      ),
      ...videos.map((v) => ({ ...doc({ ...v, name: v.title }), onlyUncapped: true })),
      ...catalog().answers.map((q) =>
        doc(
          {
            path: faq + '#' + q.id,
            name: q.question,
            description: q.answer,
            visibleFrom: q.room?.visibleFrom,
          },
          alternateQuestions(q.id),
        ),
      ),
    ]
  }
  return {
    root,
    walk,
    faq,
    media,
    share,
    map,
    floors,
    rooms,
    videos,
    variants,
    guide,
    pages,
    catalog,
    documents,
  }
}
