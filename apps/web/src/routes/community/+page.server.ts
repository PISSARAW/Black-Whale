import { error, fail, isHttpError } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { directory, privateHeaders, reader } from '$lib/server/community/reader'
import { follow, follows, vote } from '$lib/server/community/store'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { discussionFor } from '$lib/server/theories/xDiscussion'
import { prisma } from '$lib/server/db'
import { rateLimit } from '$lib/server/rateLimit'
import { readableFilms, filmPoster, filmPath } from '$lib/cinema/catalog'
import { PUBLISHED_RELEASES } from '$lib/cinema/published.server'
import { entryFor } from '$lib/cinema/browse'
import { watchVideo } from '$lib/cinema/watch'
import { account, board, postAction } from './posts.server'
import type { PageServerLoad, Actions } from './$types'

async function preferences(visitor: string | null, editions: string[]) {
  const edition = { in: editions }
  const [targets, totals, votes] = await Promise.all([
    follows(visitor),
    prisma.theoryVote.groupBy({ by: ['edition', 'support'], where: { edition }, _count: true }),
    visitor ? prisma.theoryVote.findMany({ where: { visitor, edition } }) : [],
  ])
  return { targets, totals, votes }
}
function tally(state: Awaited<ReturnType<typeof preferences>> | null, edition: string) {
  const count = (support: boolean) =>
    state?.totals.find((t) => t.edition === edition && t.support === support)?._count ?? 0
  return {
    yes: count(true),
    no: count(false),
    choice: state?.votes.find((v) => v.edition === edition)?.support ?? null,
  }
}
function movies(max: number | null, locale: 'fr' | 'en') {
  return readableFilms(max)
    .map((film) => {
      const entry = entryFor(film, watchVideo(PUBLISHED_RELEASES[film.slug] ?? {}, film))
      return {
        id: film.slug,
        ...film.copy[locale],
        url: filmPath(film),
        image: filmPoster(film),
        status: entry.status,
        seconds: entry.seconds,
        date: entry.date,
        chapter: film.chapters?.[1] ?? film.spoilerThrough,
      }
    })
    .filter((f) => f.status !== 'project')
    .sort((a, b) => b.date - a.date)
}
export const load = (async ({ cookies, url, setHeaders }) => {
  setHeaders(privateHeaders)
  const { locale } = parsePathname(url.pathname)
  const { chapter, profiles, suffix } = await directory(url, cookies)
  const items = profiles.flatMap((p) => p.items)
  const [state, user] = await Promise.all([
    preferences(
      reader(cookies),
      items.map((i) => i.edition),
    ).catch(() => null),
    account(cookies).catch(() => null),
  ])
  const posts = await board(chapter, user?.id).catch(() => null)
  const creators = profiles.map((c) => ({
    id: c.slug,
    author: c.author,
    platform: c.platform,
    count: c.items.length,
    confirmed: c.confirmed,
    refuted: c.refuted,
    accuracy: c.rankScore,
    topics: c.topics.slice(0, 3).map((t) => t[locale]),
    following: state?.targets.includes('creator/' + c.slug) ?? false,
  }))
  const theories = items
    .map((i) => ({
      id: i.id,
      edition: i.edition,
      title: i.title[locale],
      author: i.source.author,
      creator: i.slug,
      platform: i.source.platform,
      summary: i.summary[locale],
      chapter: i.changed,
      path: i.path + suffix,
      topic: i.topic[locale],
      date: i.source.published,
      following: state?.targets.includes('theory/' + i.id) ?? false,
      ...tally(state, i.edition),
      discussion: discussionFor(i.id, chapter, i.source.url).map((p) => ({
        author: p.handle,
        body: p.summary[locale],
      })),
    }))
    .sort((a, b) => b.chapter - a.chapter || b.date.localeCompare(a.date))
  return {
    chapter,
    suffix,
    creators,
    theories,
    films: movies(suffix ? chapter : null, locale),
    alias: user?.alias ?? null,
    posts: posts ?? [],
    discussionOffline: posts === null,
    offline: !state,
  }
}) satisfies PageServerLoad

type Catalogue = Awaited<ReturnType<typeof directory>>
async function preference(data: Catalogue, form: FormData, visitor: string) {
  const op = form.get('op')
  const id = String(form.get('target'))
  if (op === 'creator') {
    if (!data.profiles.some((p) => p.slug === id)) error(404)
    await follow(visitor, 'creator/' + id, form.get('undo') !== '1')
    return
  }
  const item = data.profiles.flatMap((p) => p.items).find((i) => i.edition === id)
  if (!item) error(404)
  if (op === 'theory') await follow(visitor, 'theory/' + item.id, form.get('undo') !== '1')
  else if (op === 'yes' || op === 'no' || op === 'clear') await vote(visitor, item.edition, op)
  else error(400)
}

export const actions = {
  default: async ({ request, url, cookies, getClientAddress }) => {
    if (!rateLimit('theory-write:' + getClientAddress(), 30, 60000).allowed)
      return fail(429, { busy: true })
    const form = await request.formData()
    try {
      if (form.has('target')) {
        await preference(await directory(url, cookies), form, reader(cookies, true)!)
      } else {
        const user = await account(cookies)
        if (!user) return fail(401, { login: true })
        const { chapter } = await theoryLimit(url, cookies)
        await postAction(form, chapter, user.id)
      }
      return { ok: true }
    } catch (e) {
      return fail(isHttpError(e) ? e.status : 503, { retry: true })
    }
  },
} satisfies Actions
