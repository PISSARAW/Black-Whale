import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import {
  asPlayer,
  blocked,
  clean,
  pair,
  profileSelect,
  relationships,
  transaction,
  type Identity,
  type Input,
  type Tx,
} from './common'
import { circle } from './cards'
import { activity } from './activity'
import type { Contact, Dashboard } from '../platform'

export async function friendship(tx: Tx, code: string, target: unknown) {
  const key = pair(code, target)
  const contact = await tx.gameContact.findUnique({ where: { a_b: key } })
  if (contact?.state !== 'friend') error(403)
  return code === key.a ? key.b : key.a
}
export async function contact({ code }: Identity, input: Input) {
  const key = pair(code, input.peer)
  const where = { a_b: key }
  const disconnecting = input.action === 'remove' || input.action === 'block'
  return transaction(async (tx) => {
    const current = await tx.gameContact.findUnique({ where })
    if (current && blockedByOther(current, code)) error(403)
    if (input.action === 'remove') {
      if (!current) error(404)
      await tx.gameContact.delete({ where })
    } else if (input.action === 'accept') {
      if (current?.state !== 'pending' || current.sender === code) error(403)
      await tx.gameContact.update({ where, data: { state: 'friend' } })
    } else
      await connect(tx, { ...key, code }, { block: input.action === 'block', exists: !!current })
    if (disconnecting) await disconnect(tx, key)
    return { ok: true }
  })
}

function blockedByOther(current: { state: string; sender: string }, code: string) {
  return current.state === 'blocked' && current.sender !== code
}

async function disconnect(tx: Tx, { a, b }: { a: string; b: string }) {
  await tx.gameMember.deleteMany({
    where: {
      OR: [
        { room: { owner: a }, code: b },
        { room: { owner: b }, code: a },
      ],
    },
  })
  await tx.gamePost.updateMany({
    where: {
      read: false,
      OR: [
        { author: a, recipient: b },
        { author: b, recipient: a },
      ],
    },
    data: { read: true },
  })
}

async function connect(
  tx: Tx,
  { a, b, code }: { a: string; b: string; code: string },
  options: { block: boolean; exists: boolean },
) {
  const peer = code === a ? b : a
  if (!(await tx.gamePlayer.findUnique({ where: { code: peer } }))) error(404)
  if (!options.block && options.exists) error(409)
  const data = { sender: code, state: options.block ? 'blocked' : 'pending' }
  await tx.gameContact.upsert({ where: { a_b: { a, b } }, create: { a, b, ...data }, update: data })
}
export async function privacy({ code }: Identity, input: Input) {
  const { presence, listed } = input
  if (typeof presence !== 'boolean' || typeof listed !== 'boolean') error(400)
  await prisma.gamePlayer.update({ where: { code }, data: { presence, listed } })
  return { ok: true }
}

export async function makeRoom({ code }: Identity, input: Input) {
  const name = clean(input.name, 48)
  if (!Array.isArray(input.members) || !input.members.length || input.members.length > 7) error(400)
  const members = input.members
  return transaction(async (tx) => {
    const codes = new Set([code])
    for (const member of members) codes.add(await friendship(tx, code, member))
    return tx.gameRoom.create({
      data: { owner: code, name, members: { create: [...codes].map((code) => ({ code })) } },
      select: { id: true },
    })
  })
}
export async function leave({ code }: Identity, input: Input) {
  const roomId = clean(input.room, 40)
  const removed = await prisma.gameRoom.deleteMany({ where: { id: roomId, owner: code } })
  if (!removed.count) await prisma.gameMember.deleteMany({ where: { roomId, code } })
  return { ok: true }
}

async function contacts({ code, limit }: Identity): Promise<Contact[]> {
  const [rows, unread] = await Promise.all([
    prisma.gameContact.findMany({
      where: relationships(code),
      include: { first: { select: profileSelect }, second: { select: profileSelect } },
    }),
    prisma.gamePost.groupBy({
      by: ['author'],
      where: { recipient: code, read: false, invite: null },
      _count: true,
    }),
  ])
  return rows
    .filter((r) => r.state !== 'blocked' || r.sender === code)
    .map((r) => {
      const other = r.a === code ? r.second : r.first
      const state = r.state === 'pending' ? (r.sender === code ? 'sent' : 'received') : r.state
      const player = asPlayer(other, limit)
      if (state !== 'friend')
        Object.assign(player, { online: false, playing: null, tagline: '', sharing: false })
      return {
        ...player,
        state: state as Contact['state'],
        unread: state === 'friend' ? (unread.find((u) => u.author === other.code)?._count ?? 0) : 0,
      }
    })
}
async function rooms(code: string) {
  const hidden = await blocked(code)
  const rows = await prisma.gameRoom.findMany({
    where: { members: { some: { code } }, owner: { notIn: hidden } },
    include: { members: true },
    orderBy: { id: 'asc' },
  })
  return rows.map((r) => ({
    ...r,
    members: r.members.map((m) => m.code).filter((c) => !hidden.includes(c)),
  }))
}
export const aliasSelect = { select: { hunter: { select: { alias: true } } } } as const
// Use the same process lifetime as the Arena and Clash registries, including during hot reload.
const runtime = globalThis as typeof globalThis & {
  __blackWhaleGameInvites?: Map<string, { href: string; expires: number }>
}
const invites = (runtime.__blackWhaleGameInvites ??= new Map())
export function keepInvite(id: string, href: string) {
  for (const [key, invitation] of invites) if (invitation.expires <= Date.now()) invites.delete(key)
  invites.set(id, { href, expires: Date.now() + 300000 })
}
export function liveInvite(id: string) {
  const item = invites.get(id)
  return item && item.expires > Date.now() ? item.href : null
}
async function invitations(code: string, friends: Contact[]) {
  const authors = friends.filter((f) => f.state === 'friend').map((f) => f.code)
  const rows = await prisma.gamePost.findMany({
    where: {
      recipient: code,
      author: { in: authors },
      read: false,
      invite: { not: null },
      sent: { gte: new Date(Date.now() - 300000) },
    },
    include: { player: aliasSelect },
    orderBy: { sent: 'desc' },
  })
  return rows
    .filter((r) => liveInvite(r.id))
    .map((r) => ({
      id: r.id,
      author: r.author,
      alias: r.player.hunter.alias,
      body: '',
      invite: r.invite === 'arena' ? ('arena' as const) : ('clash' as const),
      sent: r.sent.toISOString(),
    }))
}
export async function dashboard(user: Identity): Promise<Dashboard> {
  const { code } = user
  const [row, friends, groups, stats] = await Promise.all([
    prisma.gamePlayer.findUnique({
      where: { code },
      select: {
        ...profileSelect,
        joined: true,
        listed: true,
        seconds: true,
        backup: { select: { revision: true, updated: true } },
      },
    }),
    contacts(user),
    rooms(code),
    activity(user),
  ])
  if (!row) error(401)
  const me = {
    ...asPlayer(row, user.limit),
    seconds: row.seconds,
    joined: row.joined.toISOString(),
    presence: row.presence,
    listed: row.listed,
  }
  const backup = row.backup
    ? { revision: row.backup.revision, updated: row.backup.updated.toISOString() }
    : null
  return {
    me,
    friends,
    circle: await circle(friends, user.limit),
    rooms: groups,
    ...stats,
    backup,
    invitations: await invitations(code, friends),
  }
}
