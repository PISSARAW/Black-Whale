import { createHash } from 'node:crypto'
import { error, json, type Cookies, type RequestEvent } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { rateLimit } from '$lib/server/rateLimit'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import { readLibrary, updateLibrary } from '$lib/cinema/library'
import { permissions, validChange, visibleLibrary } from '$lib/cinema/library.server'

const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }

async function account(cookies: Cookies) {
  const token = cookies.get('hunterSession')
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      hunter: { select: { id: true, cinema: true, cinemaRevision: true } },
    },
  })
  if (!session || session.expiresAt.getTime() <= Date.now()) return null
  return session.hunter
}

export async function GET({ cookies }: RequestEvent) {
  const hunter = await account(cookies)
  if (!hunter) return json({ id: null }, { headers })
  const access = permissions(await cinemaLimit(cookies))
  const library = visibleLibrary(readLibrary(hunter.cinema), access)
  return json({ id: hunter.id, library }, { headers })
}

async function body(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415)
  const raw = await request.text()
  if (raw.length > 1024) error(413)
  try {
    return JSON.parse(raw) as { id: unknown; change: unknown } | null
  } catch {
    error(400)
  }
}

export async function POST({ cookies, request, url, getClientAddress }: RequestEvent) {
  if (request.headers.get('origin') !== url.origin) error(403)
  if (!rateLimit('cinema:' + getClientAddress(), 90, 60000).allowed) error(429)
  const input = await body(request)
  const access = permissions(await cinemaLimit(cookies))
  // Retry a concurrent write against the latest library, without replacing unrelated changes.
  for (let attempt = 0; attempt < 3; attempt++) {
    const hunter = await account(cookies)
    if (!hunter || hunter.id !== input?.id) error(401)
    const previous = readLibrary(hunter.cinema)
    if (!validChange(input.change, previous, access)) error(400)
    const cinema = updateLibrary(previous, input.change)
    const result = await prisma.hunter.updateMany({
      where: { id: hunter.id, cinemaRevision: hunter.cinemaRevision },
      data: { cinema, cinemaRevision: { increment: 1 } },
    })
    if (result.count) return json({ library: visibleLibrary(cinema, access) }, { headers })
  }
  error(409)
}
