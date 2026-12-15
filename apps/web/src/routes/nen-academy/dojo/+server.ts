import { randomBytes, createHash } from 'node:crypto'
import { error, json, type RequestEvent } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { examFor } from '../exam.server'
const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }
type Input = Record<string, unknown>
async function identify(event: RequestEvent) {
  const token = event.cookies.get('hunterSession')
  if (!token) error(401)
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: { hunterId: true, expiresAt: true },
  })
  if (!session || session.expiresAt.getTime() <= Date.now()) error(401)
  return session.hunterId
}
async function enroll(hunterId: string, input: Input) {
  if (input.action === 'create') {
    const dojo = await prisma.academyDojo.create({
      data: {
        invite: randomBytes(18).toString('base64url'),
        teacherId: hunterId,
        members: { create: { hunterId } },
      },
    })
    return dojo.id
  }
  if (typeof input.invite !== 'string' || input.invite.length !== 24) error(400)
  const dojo = await prisma.academyDojo.findUnique({ where: { invite: input.invite } })
  if (!dojo) error(404)
  const key = { hunterId, dojoId: dojo.id }
  await prisma.academyMember.upsert({ where: { dojoId_hunterId: key }, create: key, update: {} })
  return dojo.id
}
function contentOf(input: Input, teacher: boolean) {
  const { kind, content } = input
  if (typeof content !== 'string' || !content.trim() || content.length > 1400) error(400)
  if (typeof kind !== 'string' || !['lesson', 'task', 'reply', 'result'].includes(kind)) error(400)
  if (!teacher && kind !== 'reply') error(403)
  return { kind, content: content.trim() }
}
async function room(hunterId: string, input: Input, chapter: number) {
  const dojoId = typeof input.id === 'string' ? input.id : ''
  const dojo = await prisma.academyDojo.findFirst({
    where: { id: dojoId, members: { some: { hunterId } } },
  })
  if (!dojo) error(403)
  const teacher = dojo.teacherId === hunterId
  if (input.action === 'post') {
    if (input.cap !== chapter) error(409)
    await prisma.academyPost.create({
      data: { dojoId, hunterId, chapter, ...contentOf(input, teacher) },
    })
  }
  const students = teacher
    ? await prisma.academyMember.findMany({
        where: { dojoId, hunterId: { not: hunterId } },
        select: { hunter: { select: { alias: true, diploma: true } } },
      })
    : []
  const posts = await prisma.academyPost.findMany({
    where: { dojoId, chapter: { lte: chapter } },
    orderBy: { created: 'desc' },
    take: 60,
    select: {
      id: true,
      kind: true,
      content: true,
      chapter: true,
      member: { select: { hunter: { select: { alias: true } } } },
    },
  })
  return {
    id: dojoId,
    teacher,
    students: students.map((m) => m.hunter),
    invite: teacher ? dojo.invite : null,
    posts: posts.map(({ member, ...p }) => ({ ...p, alias: member.hunter.alias })),
  }
}
async function diploma(hunterId: string, input: Input) {
  const answers = input.answers
  const lessons = examFor(input.fr === true)
  if (!Array.isArray(answers) || !lessons.every((l, i) => answers[i] === l.right)) error(400)
  await prisma.hunter.update({ where: { id: hunterId }, data: { diploma: true } })
  return json({ passed: true }, { headers })
}
export async function POST(event: RequestEvent) {
  if (event.request.headers.get('origin') !== event.url.origin) error(403)
  if (!rateLimit('academy:' + event.getClientAddress(), 30, 60000).allowed) error(429)
  const hunter = await identify(event)
  const input: Input = await event.request.json().catch(() => null)
  if (!input || typeof input !== 'object') error(400)
  if (input.action === 'diploma') return diploma(hunter, input)
  if (['create', 'join'].includes(String(input.action))) input.id = await enroll(hunter, input)
  const cap = Math.min(
    readSpoilerLimit(event.cookies) ?? Infinity,
    (await readChapterBounds())?.last ?? 0,
  )
  return json(await room(hunter, input, cap), { headers })
}
export async function GET(event: RequestEvent) {
  const hunterId = await identify(event)
  const memberships = await prisma.academyMember.findMany({
    where: { hunterId },
    select: { dojoId: true, dojo: { select: { teacher: { select: { alias: true } } } } },
  })
  return json(
    memberships.map((m) => ({ id: m.dojoId, alias: m.dojo.teacher.alias })),
    { headers },
  )
}
