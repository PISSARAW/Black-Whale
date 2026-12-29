import { createHash } from 'node:crypto'
import { error, type Cookies } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { isRoom } from './rooms'

export async function account(cookies: Cookies) {
  const token = cookies.get('hunterSession')
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: { expiresAt: true, hunter: { select: { alias: true, id: true } } },
  })
  return session && session.expiresAt > new Date() ? session.hunter : null
}

const byAuthor = { select: { alias: true } }
const reactions = { select: { hunterId: true, kind: true } }
const select = {
  id: true,
  room: true,
  body: true,
  chapter: true,
  createdAt: true,
  startsAt: true,
  hunterId: true,
  hunter: byAuthor,
  reactions,
} as const
type Row = {
  id: string
  room: string
  body: string
  chapter: number
  createdAt: Date
  startsAt: Date | null
  hunterId: string
  hunter: { alias: string }
  reactions: { hunterId: string; kind: string }[]
}
function present(row: Row, viewer?: string) {
  const reacted = (kind: string) =>
    row.reactions.some((r) => r.hunterId === viewer && r.kind === kind)
  const count = (kind: string) => row.reactions.filter((r) => r.kind === kind).length
  return {
    id: row.id,
    room: row.room,
    body: row.body,
    chapter: row.chapter,
    createdAt: row.createdAt,
    startsAt: row.startsAt,
    author: row.hunter.alias,
    mine: row.hunterId === viewer,
    likes: count('useful'),
    liked: reacted('useful'),
    going: reacted('attend'),
    attendees: count('attend'),
  }
}

export async function board(chapter: number, viewer?: string) {
  const visible = {
    chapter: { lte: chapter },
    ...(viewer ? { reactions: { none: { kind: 'report', hunterId: viewer } } } : {}),
  }
  const fields = {
    ...select,
    replies: { where: visible, select, orderBy: { createdAt: 'desc' as const }, take: 30 },
  }
  const [recent, events] = await Promise.all([
    prisma.communityPost.findMany({
      where: { ...visible, parentId: null },
      select: fields,
      orderBy: { createdAt: 'desc' },
      take: 80,
    }),
    prisma.communityPost.findMany({
      where: { ...visible, parentId: null, startsAt: { gte: new Date() } },
      select: fields,
      orderBy: { startsAt: 'asc' },
      take: 40,
    }),
  ])
  const rows = new Map([...recent, ...events].map((p) => [p.id, p]))
  return [...rows.values()].map((row) => ({
    ...present(row, viewer),
    replies: row.replies.reverse().map((r) => present(r, viewer)),
  }))
}

function eventTime(input: FormData) {
  const date = input.get('startsAt')
  const startsAt = date ? new Date(String(date)) : null
  if (
    startsAt &&
    !(startsAt.getTime() > Date.now() && startsAt.getTime() < Date.now() + 366 * 86400000)
  )
    error(400)
  return startsAt
}

export function message(input: FormData, chapter: number) {
  const room = input.get('room')
  const text = input.get('body')
  if (!isRoom(room) || typeof text !== 'string') error(400)
  const body = text.trim()
  if (!body || body.length > 1000 || /[\p{Cc}\p{Cf}]/u.test(body.replace(/[\n\r]/g, ''))) error(400)
  const cap = Number(input.get('chapter'))
  if (cap !== chapter) error(409)
  return { body, room, chapter, startsAt: eventTime(input) }
}

async function publish(form: FormData, chapter: number, hunterId: string) {
  const data = message(form, chapter)
  const parentId = String(form.get('parent') ?? '') || null
  if (parentId) {
    const parent = await prisma.communityPost.findFirst({
      where: { id: parentId, room: data.room, parentId: null, chapter: { lte: chapter } },
    })
    if (!parent || data.startsAt) error(400)
  }
  await prisma.communityPost.create({ data: { ...data, hunterId, parentId } })
}

function validateReaction(
  kind: string,
  post: { hunterId: string; startsAt: Date | null },
  hunterId: string,
) {
  if (!['useful', 'attend', 'report'].includes(kind)) error(400)
  if (kind === 'attend' && (!post.startsAt || post.startsAt <= new Date())) error(400)
  if (kind !== 'attend' && post.hunterId === hunterId) error(400)
}

export async function postAction(form: FormData, chapter: number, hunterId: string) {
  const kind = String(form.get('op'))
  if (kind === 'publish') return publish(form, chapter, hunterId)
  const postId = String(form.get('post'))
  const post = await prisma.communityPost.findFirst({
    where: { id: postId, chapter: { lte: chapter } },
  })
  if (!post) error(404)
  if (kind === 'remove') {
    if (post.hunterId !== hunterId) error(403)
    await prisma.communityPost.delete({ where: { id: postId } })
    return
  }
  validateReaction(kind, post, hunterId)
  const key = { postId, hunterId, kind }
  if (kind !== 'report' && form.get('undo') === '1')
    await prisma.communityReaction.deleteMany({ where: key })
  else
    await prisma.communityReaction.upsert({
      where: { postId_hunterId_kind: key },
      create: key,
      update: {},
    })
}
