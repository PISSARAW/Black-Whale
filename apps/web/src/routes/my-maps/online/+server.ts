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
import { catalogue, summary } from './catalogue.server'
import {
  rights,
  members,
  changeGrant,
  history,
  restore,
  record,
  active,
} from './collaboration.server'
import { storyCatalogue } from '../narrative.server'

type Input = Record<string, unknown>
type Access = { hunter: string | null; story: Story }
const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }
const send = (value: unknown) => json(value, { headers })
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
    const author = await tx.hunter.findUniqueOrThrow({
      where: { id: hunter },
      select: { alias: true },
    })
    return tx.hunterMap.create({
      data: { ownerId: hunter, lastAuthor: author.alias, ...data },
      select: summary,
    })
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
  if (
    row.archived &&
    (!['recover', 'purge'].includes(String(body.action)) || row.ownerId !== access.hunter)
  )
    error(404)
  return { row, ...(await rights(row, access.hunter, body.key)) }
}
async function existing(body: Input, access: Access) {
  const { row, owner, editor, member } = await find(body, access)
  const plan = readPlan(row.document as unknown as Plan)
  const safe = project(plan, access.story)
  const partial = safe !== plan
  if (body.action === 'open') {
    const present = member && access.hunter ? await active(row.id, access.hunter) : []
    return send({
      ...describe(row, owner),
      plan: safe,
      partial,
      present,
      writable: !partial && (owner || editor),
      connected: !!access.hunter,
    })
  }
  if (!owner && !editor) error(403)
  if (body.action === 'history') return send(await history(row, access.story))
  return modify(row, body, { ...access, owner, partial })
}
type Writer = Access & { owner: boolean; partial: boolean }
async function modify(row: HunterMap, body: Input, access: Writer) {
  if (access.owner && body.action === 'members') return send(await members(row))
  if (body.revision !== row.revision) error(409)
  if (body.action === 'save') {
    if (access.partial) error(403)
    return send(await record(row, content(body.plan, access.story), access.hunter!))
  }
  if (!access.owner) error(403)
  return administer(row, body, access)
}
function reducesAccess(body: Input) {
  if (body.action === 'grant') return body.role === 'remove'
  if (body.action === 'restrict') return body.enabled === true
  return (
    body.action === 'delete' ||
    (body.enabled === false && ['invite', 'listMap'].includes(String(body.action)))
  )
}
async function administer(row: HunterMap, body: Input, access: Writer) {
  if (access.partial && !reducesAccess(body)) error(403)
  if (body.action === 'grant') return send(await changeGrant(row, body))
  if (body.action === 'restore') return send(await restore(row, body, access.story))
  return manage(row, body)
}
function describe(row: HunterMap, owner: boolean) {
  return {
    id: row.id,
    owner,
    restricted: row.restricted,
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
async function manage(row: HunterMap, body: Input) {
  if (body.action === 'delete')
    return update(row, { archived: new Date(), listed: false, editKey: null, restricted: true })
  if (body.action === 'purge' && row.archived) {
    const deleted = await prisma.hunterMap.deleteMany({
      where: { id: row.id, ownerId: row.ownerId, revision: row.revision, archived: { not: null } },
    })
    if (!deleted.count) error(409)
    return send({ deleted: true })
  }
  if (body.action === 'recover' && row.archived) return update(row, { archived: null })
  return links(row, body)
}
function links(row: HunterMap, body: Input) {
  if (typeof body.enabled !== 'boolean') error(400)
  if (body.action === 'restrict')
    return update(row, { restricted: body.enabled, listed: false, editKey: null })
  if (row.restricted && body.enabled) error(403)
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
  if (body.action === 'list')
    return send(await catalogue(hunter, Math.min(limit, chapters.last), body))
  const story = await storyCatalogue({ limit, chapters }, parsePathname(event.url.pathname).locale)
  if (body.action === 'create') return create(body, { hunter, story })
  return existing(body, { hunter, story })
}
