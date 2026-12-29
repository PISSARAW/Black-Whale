import { createHash, randomBytes } from 'node:crypto'
import { error, type Cookies } from '@sveltejs/kit'
import type { Prisma } from '@black-whale/database'
import { prisma } from '$lib/server/db'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import { gamePaths, type GameId } from '../library'

export type Tx = Prisma.TransactionClient
export type Input = Record<string, unknown>
export type Identity = { id: string; code: string; limit: number | null }
export const profileSelect = {
  avatar: true,
  tagline: true,
  sharing: true,
  code: true,
  seen: true,
  playing: true,
  xp: true,
  presence: true,
  hunter: { select: { alias: true } },
} as const
export type PublicRow = Prisma.GamePlayerGetPayload<{ select: typeof profileSelect }>

export function allowed(id: unknown, limit: number | null): id is GameId {
  if (typeof id !== 'string' || !Object.hasOwn(gamePaths, id)) return false
  return id !== 'morena' || limit === null || limit >= MORENA_MODE_CHAPTER
}

export function asPlayer(row: PublicRow, limit: number | null) {
  const online = !!(row.presence && row.seen && Date.now() - row.seen.getTime() < 55000)
  return {
    code: row.code,
    alias: row.hunter.alias,
    avatar: allowed(row.avatar, limit) ? row.avatar : ('free' as const),
    sharing: row.sharing,
    tagline: row.tagline,
    xp: row.xp,
    online,
    playing: online && allowed(row.playing, limit) ? row.playing : null,
  }
}

export async function identity(cookies: Cookies, createFor?: unknown): Promise<Identity | null> {
  const token = cookies.get('hunterSession')
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      hunter: { select: { id: true, gamer: { select: { code: true } } } },
    },
  })
  if (!session || session.expiresAt <= new Date()) return null
  const { id, gamer } = session.hunter
  if (!gamer && createFor !== id) return null
  const player =
    gamer ??
    (await prisma.gamePlayer.upsert({
      where: { hunterId: id },
      create: { hunterId: id, code: randomBytes(6).toString('hex') },
      update: {},
      select: { code: true },
    }))
  return { code: player.code, id, limit: readSpoilerLimit(cookies) ?? null }
}

export function clean(value: unknown, max: number) {
  if (typeof value !== 'string') error(400)
  const text = value.trim()
  if (!text || text.length > max || /[\p{Cc}\p{Cf}]/u.test(text.replaceAll('\n', ''))) error(400)
  return text
}

export function pair(code: string, target: unknown) {
  const other = clean(target, 20).toLowerCase()
  if (!/^[a-f0-9]{12}$/.test(other) || other === code) error(400)
  const [a, b] = [code, other].sort()
  return { a, b }
}

export function relationships(code: string) {
  return { OR: [{ a: code }, { b: code }] }
}
export async function blocked(code?: string) {
  if (!code) return []
  const rows = await prisma.gameContact.findMany({
    where: { ...relationships(code), state: 'blocked' },
  })
  return rows.map((row) => (row.a === code ? row.b : row.a))
}

export async function transaction<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      return await prisma.$transaction(work, { isolationLevel: 'Serializable', timeout: 15000 })
    } catch (e) {
      if (!(e instanceof Error && 'code' in e && e.code === 'P2034')) throw e
    }
  }
  error(409)
}
