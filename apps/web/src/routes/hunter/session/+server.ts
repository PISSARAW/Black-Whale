import { createHash, randomBytes } from 'node:crypto'
import { error, json, type Cookies, type RequestEvent } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { rateLimit } from '$lib/server/rateLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'

const cookie = 'hunterSession'
const lifetime = 30 * 86400
const fields = {
  id: true,
  alias: true,
  diploma: true,
  revision: true,
  favorites: true,
  chapter: true,
} as const
const secret = () => randomBytes(32).toString('base64url')
const digest = (token: string) => createHash('sha256').update(token).digest('hex')
const headers = { 'cache-control': 'private, no-store' }
type Input = Record<string, unknown>

async function current(cookies: Cookies) {
  const token = cookies.get(cookie)
  if (!token) return null
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash: digest(token) },
    select: { expiresAt: true, hunter: { select: fields } },
  })
  if (!session || session.expiresAt.getTime() <= Date.now()) return null
  return session.hunter
}

export async function GET({ cookies }: RequestEvent) {
  return json({ profile: await current(cookies) }, { headers })
}

async function identify(input: Input, chapter: number | null) {
  if (input.action === 'create') {
    const alias = typeof input.alias === 'string' ? input.alias.trim() : ''
    if (!alias || alias.length > 32 || /\p{C}/u.test(alias)) error(400)
    const key = secret()
    const profile = await prisma.hunter.create({
      data: { alias, keyHash: digest(key), chapter },
      select: fields,
    })
    return { profile, key }
  }
  if (typeof input.key !== 'string' || !/^[\w-]{43}$/.test(input.key)) error(401)
  const profile = await prisma.hunter.findUnique({
    where: { keyHash: digest(input.key) },
    select: fields,
  })
  if (!profile) error(401)
  return { profile }
}

async function connect(input: Input, cookies: Cookies) {
  if (await current(cookies)) error(409)
  const result = await identify(input, chapterOf(cookies))
  const token = secret()
  const expiresAt = new Date(Date.now() + lifetime * 1000)
  await prisma.$transaction([
    prisma.hunterSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    prisma.hunterSession.create({
      data: { hunterId: result.profile.id, tokenHash: digest(token), expiresAt },
    }),
  ])
  cookies.set(cookie, token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: lifetime })
  return json(result, { headers })
}

function chapterOf(cookies: Cookies) {
  const chapter = readSpoilerLimit(cookies)
  if (chapter !== undefined && chapter > 2147483647) error(400)
  return chapter ?? null
}

function favoritesOf(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 500) error(400)
  if (!value.every((id) => typeof id === 'string' && /^[\w.:-]{1,128}$/.test(id))) error(400)
  return [...new Set<string>(value)]
}

async function change(input: Input, cookies: Cookies) {
  const profile = await current(cookies)
  if (!profile) error(401)
  if (profile.id !== input.id || profile.revision !== input.revision) error(409)
  const where = { id: profile.id, revision: profile.revision }
  if (input.action === 'delete') {
    if (typeof input.key !== 'string' || !input.key) error(401)
    const removed = await prisma.hunter.deleteMany({
      where: { ...where, keyHash: digest(input.key) },
    })
    if (!removed.count) error(401)
    cookies.delete(cookie, { path: '/' })
    return json({ profile: null }, { headers })
  }
  if (input.action !== 'save') error(400)
  const favorites = favoritesOf(input.favorites)
  const chapter = chapterOf(cookies)
  const updated = await prisma.hunter.updateMany({
    where,
    data: { favorites, chapter, revision: { increment: 1 } },
  })
  if (!updated.count) error(409)
  return json(
    { profile: { ...profile, chapter, favorites, revision: profile.revision + 1 } },
    { headers },
  )
}

async function readInput(request: Request): Promise<Input> {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415)
  const body = await request.text()
  if (body.length > 70000) error(413)
  let input
  try {
    input = JSON.parse(body)
  } catch {
    error(400)
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) error(400)
  return input
}

export async function POST({ request, url, cookies, getClientAddress }: RequestEvent) {
  if (request.headers.get('origin') !== url.origin) error(403)
  if (!rateLimit('hunter:' + getClientAddress(), 20, 60000).allowed) error(429)
  const input = await readInput(request)
  if (input.action === 'create' || input.action === 'login') return connect(input, cookies)
  if (input.action === 'logout') {
    const token = cookies.get(cookie)
    if (token) await prisma.hunterSession.deleteMany({ where: { tokenHash: digest(token) } })
    cookies.delete(cookie, { path: '/' })
    return json({ profile: null }, { headers })
  }
  return change(input, cookies)
}
