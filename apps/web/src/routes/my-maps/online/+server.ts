import { createHash, randomBytes } from 'node:crypto'
import { error, json, type RequestEvent } from '@sveltejs/kit'
import type { HunterMap, Prisma } from '@black-whale/database'
import { prisma } from '$lib/server/db'
import { rateLimit } from '$lib/server/rateLimit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { parsePathname } from '$lib/i18n/config'
import { readPlan, maxPlans, type Plan } from '../atlas'
import { project, type Story } from '../narrative'
import { storyCatalogue } from '../narrative.server'

type Input = Record<string, unknown>
type Access = { hunter: string | null; story: Story }
const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }
const send = (value: unknown) => json(value, { headers })
const summary = {
  id: true,
  title: true,
  chapter: true,
  revision: true,
  updated: true,
  listed: true,
} as const

async function identify(event: RequestEvent) {
  const token = event.cookies.get('hunterSession')
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const session = await prisma.hunterSession.findUnique({
    where: { tokenHash },
    select: { hunterId: true, expiresAt: true },
  })
  return session && session.expiresAt.getTime() > Date.now() ? session.hunterId : null
}
async function input(event: RequestEvent): Promise<Input> {
  const { request, url } = event
  if (request.headers.get('origin') !== url.origin) error(403)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') error(415)
  if (!rateLimit('hunter-maps:' + event.getClientAddress(), 100, 60000).allowed) error(429)
  const raw = await request.text()
  if (Buffer.byteLength(raw) > 480000) error(413)
  const value = JSON.parse(raw || 'null') as Input
  if (!value || typeof value !== 'object' || Array.isArray(value)) error(400)
  return value
}
async function list(hunter: string | null, cap: number) {
  const chapter = { lte: cap }
  const [mine, gallery] = await Promise.all([
    hunter
      ? prisma.hunterMap.findMany({
          where: { ownerId: hunter, chapter },
          orderBy: { updated: 'desc' },
          select: summary,
          take: maxPlans,
        })
      : [],
    prisma.hunterMap.findMany({
      where: { listed: true, chapter },
      orderBy: { updated: 'desc' },
      select: { ...summary, owner: { select: { alias: true } } },
      take: 60,
    }),
  ])
  return send({ connected: !!hunter, mine, gallery })
}
function content(value: unknown, story: Story) {
  let plan: Plan
  try {
    plan = readPlan(value as Plan)
  } catch {
    error(400)
  }
  if (project(plan, story) !== plan) error(403)
  return { title: plan.name, chapter: plan.chapter, document: plan as Prisma.InputJsonValue }
}
async function create(body: Input, { hunter, story }: Access) {
  if (!hunter) error(401)
  const data = content(body.plan, story)
  const row = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Hunter" WHERE "id" = ${hunter} FOR UPDATE`
    if ((await tx.hunterMap.count({ where: { ownerId: hunter } })) >= maxPlans) error(409)
    return tx.hunterMap.create({ data: { ownerId: hunter, ...data }, select: summary })
  })
  return send({
    id: row.id,
    revision: row.revision,
    listed: false,
    owner: true,
    writable: true,
    connected: true,
    partial: false,
  })
}
async function find(body: Input, access: Access) {
  if (typeof body.id !== 'string' || !/^[a-f0-9-]{36}$/.test(body.id)) error(404)
  const row = await prisma.hunterMap.findUnique({ where: { id: body.id } })
  if (!row || row.chapter > access.story.cap) error(404)
  const owner = access.hunter === row.ownerId
  const editor = !!access.hunter && !!row.editKey && row.editKey === body.key
  return { row, owner, editor }
}
async function existing(body: Input, access: Access) {
  const { row, owner, editor } = await find(body, access)
  const plan = readPlan(row.document as unknown as Plan)
  const safe = project(plan, access.story)
  const partial = safe !== plan
  if (body.action === 'open') {
    return send({
      ...describe(row, owner),
      plan: safe,
      partial,
      writable: !partial && (owner || editor),
      connected: !!access.hunter,
    })
  }
  if (!owner && !editor) error(403)
  if (body.revision !== row.revision) error(409)
  if (body.action === 'save') {
    if (partial) error(403)
    return update(row, content(body.plan, access.story))
  }
  if (!owner) error(403)
  return manage(row, body, partial)
}
function describe(row: HunterMap, owner: boolean) {
  return {
    id: row.id,
    owner,
    revision: row.revision,
    listed: row.listed,
    ...(owner && { editKey: row.editKey }),
  }
}
async function update(row: HunterMap, patch: Prisma.HunterMapUpdateManyMutationInput) {
  const changed = await prisma.hunterMap.updateMany({
    where: { id: row.id, revision: row.revision },
    data: { ...patch, revision: { increment: 1 } },
  })
  if (!changed.count) error(409)
  return send({
    revision: row.revision + 1,
    ...(Object.hasOwn(patch, 'editKey') && { editKey: patch.editKey }),
  })
}
async function manage(row: HunterMap, body: Input, partial: boolean) {
  if (body.action === 'delete') {
    const removed = await prisma.hunterMap.deleteMany({
      where: { id: row.id, revision: row.revision, ownerId: row.ownerId },
    })
    if (!removed.count) error(409)
    return send({ removed: true })
  }
  if (typeof body.enabled !== 'boolean') error(400)
  if (partial && body.enabled) error(403)
  if (body.action === 'listMap') return update(row, { listed: body.enabled })
  if (body.action === 'invite')
    return update(row, { editKey: body.enabled ? randomBytes(32).toString('base64url') : null })
  error(400)
}
export async function POST(event: RequestEvent) {
  const body = await input(event).catch((e) => {
    if (e instanceof SyntaxError) error(400)
    throw e
  })
  const [hunter, chapters] = await Promise.all([identify(event), readChapterBounds()])
  if (!chapters) error(503)
  const limit = readSpoilerLimit(event.cookies) ?? chapters.last
  if (body.action === 'list') return list(hunter, Math.min(limit, chapters.last))
  const story = await storyCatalogue({ limit, chapters }, parsePathname(event.url.pathname).locale)
  if (body.action === 'create') return create(body, { hunter, story })
  return existing(body, { hunter, story })
}
