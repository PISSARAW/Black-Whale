import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { allowed, transaction, type Tx, type Identity, type Input } from './common'
import { dayPoints, eventProgress, weekAt } from '../platform'

type Tick = { code: string; game: string; now: Date; seconds: number }
export function elapsed(seen: Date | null, now: Date) {
  if (!seen) return 0
  const seconds = Math.floor((now.getTime() - seen.getTime()) / 1000)
  return seconds > 50 || seconds < 1 ? 0 : Math.min(seconds, 25)
}
async function credit(tx: Tx, tick: Tick) {
  const { code, game, seconds, now } = tick
  const day = now.toISOString().slice(0, 10)
  const key = { code, day, game }
  const row = await tx.gameDay.upsert({
    where: { code_day_game: key },
    create: { ...key, seconds, xp: 0 },
    update: { seconds: { increment: seconds } },
  })
  const points = dayPoints(row.seconds) - dayPoints(row.seconds - seconds)
  // Weekly play can span UTC midnights even when no individual day reached a minute.
  if (!points && row.seconds >= 60) return 0
  const bonus = await eventBonus(tx, tick)
  if (!points && !bonus) return 0
  await tx.gameDay.update({
    where: { code_day_game: key },
    data: { xp: { increment: points + bonus }, bonus: { increment: bonus } },
  })
  return points + bonus
}
async function eventBonus(tx: Tx, { code, game, now }: Tick) {
  const { start, end, targets } = weekAt(now)
  if (!targets.some((id) => id === game)) return 0
  const rows = await tx.gameDay.findMany({ where: { code, day: { gte: start, lt: end } } })
  if (rows.some((row) => row.bonus > 0)) return 0
  return eventProgress(rows, targets).length === targets.length ? 100 : 0
}

export async function pulse(user: Identity, input: Input) {
  const game = input.game
  if (game !== null && !allowed(game, user.limit)) error(400)
  const { code } = user
  if (game === null) {
    const updated = await prisma.gamePlayer.updateMany({
      where: { code },
      data: { seen: new Date(), playing: null },
    })
    if (!updated.count) error(401)
    return { points: 0 }
  }
  return transaction(async (tx) => {
    const player = await tx.gamePlayer.findUnique({ where: { code } })
    if (!player) error(401)
    const now = new Date()
    const seconds = player.playing === game ? elapsed(player.seen, now) : 0
    const points = seconds ? await credit(tx, { code, game, now, seconds }) : 0
    await tx.gamePlayer.update({
      where: { code },
      data: {
        seen: now,
        playing: game,
        seconds: { increment: seconds },
        xp: { increment: points },
      },
    })
    return { points }
  })
}

export async function activity(user: Identity) {
  const week = weekAt(new Date())
  const { code } = user
  const day = { gte: week.start, lt: week.end }
  const [stats, rows, total, completed, trophies] = await Promise.all([
    prisma.gameDay.groupBy({
      by: ['game'],
      where: { code },
      _sum: { seconds: true, xp: true },
      orderBy: { _sum: { seconds: 'desc' } },
    }),
    prisma.gameDay.findMany({ where: { code, day } }),
    prisma.gameDay.groupBy({
      by: ['code'],
      where: { day, game: { in: week.targets } },
      _sum: { seconds: true },
      having: { seconds: { _sum: { gte: 60 } } },
    }),
    prisma.gameDay.count({ where: { day, bonus: { gt: 0 } } }),
    prisma.gameDay.count({ where: { code, bonus: { gt: 0 } } }),
  ])
  return {
    activity: stats.flatMap((r) =>
      allowed(r.game, user.limit)
        ? [{ game: r.game, seconds: r._sum.seconds ?? 0, xp: r._sum.xp ?? 0 }]
        : [],
    ),
    trophies,
    week: {
      ...week,
      done: eventProgress(rows, week.targets),
      participants: total.length,
      completed,
    },
  }
}
