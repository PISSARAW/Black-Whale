import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { allowed, blocked, clean, type Identity, type Input } from './common'
import { aliasSelect } from './social'
import type { Boards } from '../platform'

type Viewer = { code?: string; limit: number | null }
async function visible({ code, limit }: Viewer) {
  const [excluded, reports] = await Promise.all([
    blocked(code),
    code ? prisma.gameReport.findMany({ where: { code, kind: 'review' } }) : [],
  ])
  return {
    code: { notIn: excluded },
    id: { notIn: reports.map((r) => r.item) },
    chapter: { lte: Math.min(limit ?? 9999, 9999) },
  }
}

const reviewSelect = {
  id: true,
  code: true,
  player: aliasSelect,
  rating: true,
  body: true,
  chapter: true,
  updated: true,
} as const
function formatReview({
  player,
  ...rest
}: {
  player: { hunter: { alias: string } }
  id: string
  code: string
  rating: number
  body: string
  chapter: number
  updated: Date
}) {
  return { ...rest, alias: player.hunter.alias }
}
export async function reviews(viewer: Viewer, game: unknown) {
  if (!allowed(game, viewer.limit)) error(404)
  const where = { ...(await visible(viewer)), game }
  const [items, aggregate, own] = await Promise.all([
    prisma.gameReview.findMany({
      where,
      orderBy: { updated: 'desc' },
      take: 30,
      select: reviewSelect,
    }),
    prisma.gameReview.aggregate({ where, _avg: { rating: true }, _count: true }),
    viewer.code
      ? prisma.gameReview.findFirst({
          where: { ...where, code: viewer.code },
          select: reviewSelect,
        })
      : null,
  ])
  return {
    items: items.map(formatReview),
    own: own && formatReview(own),
    average: aggregate._avg.rating,
    count: aggregate._count,
  }
}
export async function rate({ code, limit }: Identity, input: Input) {
  const { game, rating, chapter } = input
  if (!allowed(game, limit)) error(404)
  const key = { game, code }
  if (input.action === 'unrate') {
    await prisma.gameReview.deleteMany({ where: key })
    return { ok: true }
  }
  if (!integerInRange(rating, 1, 5) || !integerInRange(chapter, 0, Math.min(limit ?? 9999, 9999)))
    error(400)
  const body = input.body === '' ? '' : clean(input.body, 500)
  const data = { rating, chapter, body }
  await prisma.gameReview.upsert({
    where: { game_code: key },
    create: { ...key, ...data },
    update: data,
  })
  return { ok: true }
}
function integerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}
export async function report({ code, limit }: Identity, input: Input) {
  const item = clean(input.item, 40)
  const kind = input.kind
  if (kind !== 'post' && kind !== 'review') error(400)
  const found =
    kind === 'post'
      ? await prisma.gamePost.findFirst({
          where: {
            id: item,
            author: { not: code },
            OR: [{ recipient: code }, { room: { members: { some: { code } } } }],
          },
        })
      : await prisma.gameReview.findFirst({
          where: { id: item, code: { not: code }, chapter: { lte: Math.min(limit ?? 9999, 9999) } },
        })
  if (!found) error(404)
  await prisma.gameReport.upsert({
    where: { code_item: { code, item } },
    create: { code, item, kind },
    update: {},
  })
  return { ok: true }
}

export async function boards(viewer: Viewer): Promise<Boards> {
  const season = new Date().toISOString().slice(0, 7)
  const where = { listed: true, code: { notIn: await blocked(viewer.code) } }
  const [leaders, monthly, opinions] = await Promise.all([
    prisma.gamePlayer.findMany({
      where: { ...where, xp: { gt: 0 } },
      select: { code: true, xp: true, hunter: aliasSelect.select.hunter },
      orderBy: [{ xp: 'desc' }, { code: 'asc' }],
      take: 50,
    }),
    prisma.gameDay.groupBy({
      by: ['code'],
      where: { day: { startsWith: season }, player: where },
      _sum: { xp: true },
      having: { xp: { _sum: { gt: 0 } } },
      orderBy: [{ _sum: { xp: 'desc' } }, { code: 'asc' }],
      take: 50,
    }),
    prisma.gameReview.groupBy({
      by: ['game'],
      where: await visible(viewer),
      _avg: { rating: true },
      _count: true,
    }),
  ])
  const players = await prisma.gamePlayer.findMany({
    where: { listed: true, code: { in: monthly.map((r) => r.code) } },
    select: { code: true, hunter: aliasSelect.select.hunter },
  })
  const names = new Map(players.map((p) => [p.code, p.hunter.alias]))
  const ratings: Boards['ratings'] = {}
  for (const r of opinions)
    if (allowed(r.game, viewer.limit))
      ratings[r.game] = { count: r._count, average: r._avg.rating ?? 0 }
  return {
    season,
    ratings,
    global: leaders.map((r) => ({ code: r.code, xp: r.xp, alias: r.hunter.alias })),
    monthly: monthly
      .filter((r) => names.has(r.code))
      .map((r) => ({ code: r.code, xp: r._sum.xp ?? 0, alias: names.get(r.code)! })),
  }
}
