import { createHash } from 'node:crypto'
import { error, json, type RequestEvent } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { rateLimit } from '$lib/server/rateLimit'
import { emptyBook, validBook } from '../notebook'

const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }
async function reader(event: RequestEvent) {
  const token = event.cookies.get('hunterSession')
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: { expiresAt: true, hunter: { select: { id: true, diploma: true } } },
  })
  if (!session || session.expiresAt.getTime() <= Date.now()) return null
  return session.hunter
}
export async function GET(event: RequestEvent) {
  const user = await reader(event)
  if (!user) return json({ id: null }, { headers })
  const row = await prisma.academyProgress.findUnique({ where: { hunterId: user.id } })
  return json(
    { ...user, revision: row?.revision ?? 0, book: row?.data ?? emptyBook() },
    { headers },
  )
}
async function body(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415)
  const raw = await request.text()
  if (raw.length > 48000) error(413)
  try {
    return JSON.parse(raw) as Record<string, unknown> | null
  } catch {
    error(400)
  }
}
function validRevision(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n < 2147483647
}
export async function POST(event: RequestEvent) {
  if (event.request.headers.get('origin') !== event.url.origin) error(403)
  if (!rateLimit('academy-progress:' + event.getClientAddress(), 90, 60000).allowed) error(429)
  const user = await reader(event)
  const input = await body(event.request)
  if (!user || input?.id !== user.id) error(401)
  const { revision, book } = input
  if (!validRevision(revision) || !validBook(book)) error(400)
  const hunterId = user.id
  // The diploma is awarded only by the independently validated exam endpoint.
  const result =
    revision === 0
      ? await prisma.academyProgress.createMany({
          data: [{ hunterId, data: book }],
          skipDuplicates: true,
        })
      : await prisma.academyProgress.updateMany({
          where: { hunterId, revision },
          data: { data: book, revision: { increment: 1 } },
        })
  if (!result.count) error(409)
  return json({ revision: revision + 1 }, { headers })
}
