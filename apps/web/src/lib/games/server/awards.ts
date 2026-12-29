import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import {
  badges,
  achievementsVisible,
  badgeFor,
  timeValue,
  type Stamp,
  type BadgeBook,
  type Distribution,
} from '../badges'
import { allowed, type Identity, type Input } from './common'
import type { GameId } from '../library'

const select = { badge: true, game: true, earned: true }
function visible(game: unknown, limit: number | null): game is GameId {
  return allowed(game, limit) && achievementsVisible(game, limit)
}
export function stamps(
  rows: { badge: string; game: string; earned: Date }[],
  limit: number | null,
): Stamp[] {
  return rows.flatMap((row) =>
    visible(row.game, limit) && badgeFor(row.badge)?.game === row.game
      ? [{ ...row, game: row.game, earned: row.earned.toISOString() }]
      : [],
  )
}
async function totalsFor({ code, limit }: Identity) {
  const rows = await prisma.gameDay.groupBy({
    by: ['game'],
    where: { code, seconds: { gt: 0 } },
    _sum: { seconds: true },
    _count: true,
  })
  const totals: BadgeBook['totals'] = {}
  for (const r of rows)
    if (visible(r.game, limit)) totals[r.game] = { days: r._count, seconds: r._sum.seconds ?? 0 }
  return totals
}
export async function book(user: Identity): Promise<BadgeBook> {
  const { code, limit } = user
  const [totals, current] = await Promise.all([
    totalsFor(user),
    prisma.gameAward.findMany({ where: { code }, select }),
  ])
  const have = new Set(current.map((r) => r.badge))
  const data = badges
    .filter((b) => b.timed && !have.has(b.key) && timeValue(b, totals[b.game]) >= b.target)
    .map((b) => ({ code, badge: b.key, game: b.game }))
  if (data.length) await prisma.gameAward.createMany({ data, skipDuplicates: true })
  const rows = data.length ? await prisma.gameAward.findMany({ where: { code }, select }) : current
  return { awards: stamps(rows, limit), totals }
}
// Personal milestones never grant competitive points. Time badges are derived only from server activity.
export async function record(user: Identity, input: Input) {
  if (!Array.isArray(input.badges) || input.badges.length > badges.length) error(400)
  const data = input.badges.map((key) => {
    const item = badgeFor(key)
    if (!item || item.timed || !visible(item.game, user.limit)) error(400)
    return { code: user.code, game: item.game, badge: item.key }
  })
  if (data.length) await prisma.gameAward.createMany({ data, skipDuplicates: true })
  return book(user)
}

export async function rarity(limit: number | null): Promise<Distribution> {
  // Each participant contributes once to each game's denominator, even before a first win.
  const rows = await prisma.$queryRaw<{ game: string; badge: string | null; n: number }[]>`
 WITH participants AS (
  SELECT "game","code" FROM "GameDay" WHERE seconds > 0
  UNION SELECT "game","code" FROM "GameAward"
 )
 SELECT "game",NULL::text AS badge,COUNT(*)::int AS n FROM participants GROUP BY "game"
 UNION ALL SELECT "game","badge",COUNT(*)::int FROM "GameAward" GROUP BY "game","badge"`
  const counts: Record<string, number> = {},
    players: Partial<Record<GameId, number>> = {}
  for (const row of rows) {
    if (!visible(row.game, limit)) continue
    if (row.badge) counts[row.badge] = row.n
    else players[row.game] = row.n
  }
  return { counts, players }
}
