import { prisma } from '$lib/server/db'
import { maxPlans } from '../atlas'
export const summary = {
  id: true,
  title: true,
  chapter: true,
  revision: true,
  updated: true,
  listed: true,
  restricted: true,
} as const
const entry = { ...summary, owner: { select: { alias: true } } } as const
export async function catalogue(hunter: string | null, cap: number, body: Record<string, unknown>) {
  const chapter = { lte: cap }
  const query = typeof body.query === 'string' ? body.query.trim().slice(0, 64) : ''
  const skip =
    typeof body.offset === 'number' && Number.isSafeInteger(body.offset)
      ? Math.max(0, Math.min(10000, body.offset))
      : 0
  const term = { contains: query, mode: 'insensitive' as const }
  const orderBy = { updated: 'desc' as const }
  const own = { ownerId: hunter ?? '', chapter }
  const [mine, shared, trash, gallery] = await Promise.all([
    hunter
      ? prisma.hunterMap.findMany({
          where: { ...own, archived: null },
          orderBy,
          select: summary,
          take: maxPlans,
        })
      : [],
    hunter
      ? prisma.hunterMap.findMany({
          where: { chapter, archived: null, grants: { some: { hunterId: hunter } } },
          orderBy,
          select: entry,
          take: 100,
        })
      : [],
    hunter
      ? prisma.hunterMap.findMany({
          where: { ...own, archived: { not: null } },
          orderBy,
          select: summary,
        })
      : [],
    prisma.hunterMap.findMany({
      where: {
        listed: true,
        restricted: false,
        archived: null,
        chapter,
        ...(query && { OR: [{ title: term }, { owner: { alias: term } }] }),
      },
      orderBy: [orderBy, { id: 'asc' }],
      select: entry,
      skip,
      take: 25,
    }),
  ])
  return {
    connected: !!hunter,
    myId: hunter,
    mine,
    shared,
    trash,
    gallery: gallery.slice(0, 24),
    more: gallery.length > 24,
  }
}
