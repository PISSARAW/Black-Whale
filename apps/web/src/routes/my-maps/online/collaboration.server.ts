import { error } from '@sveltejs/kit'
import type { HunterMap, Prisma } from '@black-whale/database'
import { prisma } from '$lib/server/db'
import { readPlan, type Plan } from '../atlas'
import { project, type Story } from '../narrative'
type Input = Record<string, unknown>
const expiry = () => new Date(Date.now() - 45000)
const key = (mapId: string, hunterId: string) => ({ mapId_hunterId: { mapId, hunterId } })

export async function active(mapId: string, hunterId: string) {
  const where = key(mapId, hunterId)
  await prisma.hunterMapVisit.upsert({
    where,
    create: { mapId, hunterId },
    update: { seen: new Date() },
  })
  const visitors = await prisma.hunterMapVisit.findMany({
    where: { mapId, seen: { gt: expiry() }, hunterId: { not: hunterId } },
    orderBy: { seen: 'desc' },
    take: 8,
    select: { hunter: { select: { alias: true } } },
  })
  return visitors.map((v) => v.hunter.alias)
}
function editLink(row: HunterMap, token: unknown) {
  return !row.restricted && !!row.editKey && row.editKey === token
}
export async function rights(row: HunterMap, hunter: string | null, token: unknown) {
  const owner = hunter === row.ownerId
  const grant =
    hunter && !owner ? await prisma.hunterMapGrant.findUnique({ where: key(row.id, hunter) }) : null
  const named = owner || !!grant
  if (row.restricted && !named) error(404)
  const byLink = !!hunter && editLink(row, token)
  const editor = !!grant?.editor || byLink
  return { owner, editor, member: named || editor }
}
export async function members(row: HunterMap) {
  const grants = await prisma.hunterMapGrant.findMany({
    where: { mapId: row.id },
    select: { editor: true, hunter: { select: { id: true, alias: true } } },
  })
  return grants.map((g) => ({ ...g.hunter, editor: g.editor }))
}

async function recipient(value: unknown) {
  if (typeof value !== 'string' || !value.trim() || value.length > 64) error(400)
  const name = value.trim()
  const matches = await prisma.hunter.findMany({
    where: { OR: [{ id: name }, { alias: name }] },
    take: 2,
    select: { id: true },
  })
  if (matches.length !== 1) error(422)
  return matches[0].id
}
export async function changeGrant(row: HunterMap, body: Input) {
  const hunterId = await recipient(body.recipient)
  if (hunterId === row.ownerId) error(422)
  if (!['remove', 'edit', 'view'].includes(String(body.role))) error(400)
  const editor = body.role === 'edit'
  const mapId = row.id
  return prisma.$transaction(async (tx) => {
    await advance(tx, row, {})
    if (body.role === 'remove') {
      await tx.hunterMapGrant.deleteMany({ where: { mapId, hunterId } })
      await tx.hunterMapVisit.deleteMany({ where: { mapId, hunterId } })
    } else {
      if ((await tx.hunterMapGrant.count({ where: { mapId, hunterId: { not: hunterId } } })) >= 50)
        error(409)
      await tx.hunterMapGrant.upsert({
        where: key(mapId, hunterId),
        create: { mapId, hunterId, editor },
        update: { editor },
      })
    }
    return { revision: row.revision + 1 }
  })
}
async function advance(
  tx: Prisma.TransactionClient,
  row: HunterMap,
  data: Prisma.HunterMapUpdateManyMutationInput,
) {
  const changed = await tx.hunterMap.updateMany({
    where: { id: row.id, revision: row.revision },
    data: { ...data, revision: { increment: 1 } },
  })
  if (!changed.count) error(409)
}
export async function record(
  row: HunterMap,
  patch: Prisma.HunterMapUpdateManyMutationInput,
  hunterId: string,
) {
  const author = await prisma.hunter.findUniqueOrThrow({
    where: { id: hunterId },
    select: { alias: true },
  })
  return prisma.$transaction(async (tx) => {
    await advance(tx, row, { ...patch, lastAuthor: author.alias })
    const mapId = row.id
    await tx.hunterMapSnapshot.create({
      data: {
        mapId,
        revision: row.revision,
        chapter: row.chapter,
        document: row.document as Prisma.InputJsonValue,
        created: row.updated,
        author: row.lastAuthor,
      },
    })
    const older = await tx.hunterMapSnapshot.findMany({
      where: { mapId },
      orderBy: { revision: 'desc' },
      skip: 20,
      take: 1,
      select: { revision: true },
    })
    if (older.length)
      await tx.hunterMapSnapshot.deleteMany({
        where: { mapId, revision: { lte: older[0].revision } },
      })
    return { revision: row.revision + 1 }
  })
}
function readable(document: unknown, story: Story) {
  const plan = readPlan(document as Plan)
  return project(plan, story) === plan
}
export async function history(row: HunterMap, story: Story) {
  const entries = await prisma.hunterMapSnapshot.findMany({
    where: { mapId: row.id, chapter: { lte: story.cap } },
    orderBy: { revision: 'desc' },
    take: 20,
  })
  return entries
    .filter((e) => readable(e.document, story))
    .map(({ revision, author, created, chapter }) => ({ revision, author, created, chapter }))
}
export async function restore(row: HunterMap, body: Input, story: Story) {
  if (typeof body.version !== 'number' || !Number.isInteger(body.version)) error(400)
  const snap = await prisma.hunterMapSnapshot.findUnique({
    where: { mapId_revision: { mapId: row.id, revision: body.version } },
  })
  if (!snap || !readable(snap.document, story)) error(404)
  const plan = readPlan(snap.document as unknown as Plan)
  await record(
    row,
    { title: plan.name, chapter: plan.chapter, document: plan as Prisma.InputJsonValue },
    row.ownerId,
  )
  return { revision: row.revision + 1 }
}
