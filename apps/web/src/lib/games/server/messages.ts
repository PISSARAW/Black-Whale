import { error, type Cookies } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { blocked, pair, clean, transaction, type Tx, type Identity, type Input } from './common'
import { aliasSelect, friendship, keepInvite, liveInvite } from './social'

async function channel(tx: Tx, code: string, input: Input) {
  if (input.room) {
    const roomId = clean(input.room, 40)
    await roomMember(tx, roomId, code)
    return { roomId }
  }
  return { recipient: await friendship(tx, code, input.peer) }
}

export async function chat({ code }: Identity, input: Input) {
  const [hidden, reports] = await Promise.all([
    blocked(code),
    prisma.gameReport.findMany({ where: { code, kind: 'post' } }),
  ])
  const body = input.action === 'post' ? clean(input.body, 500) : null
  return transaction(async (tx) => {
    const target = await channel(tx, code, input)
    if (body) await tx.gamePost.create({ data: { ...target, author: code, body } })
    const peer = target.recipient
    if (peer)
      await tx.gamePost.updateMany({
        where: { author: peer, recipient: code, read: false, invite: null },
        data: { read: true },
      })
    const scope = peer
      ? {
          OR: [
            { author: peer, recipient: code },
            { author: code, recipient: peer },
          ],
        }
      : {
          roomId: target.roomId,
          OR: [{ invite: null }, { read: false, sent: { gte: new Date(Date.now() - 300000) } }],
        }
    const posts = await tx.gamePost.findMany({
      where: {
        ...scope,
        ...(peer ? { invite: null } : {}),
        author: { notIn: hidden },
        id: { notIn: reports.map((r) => r.item) },
      },
      orderBy: { sent: 'desc' },
      take: 80,
      include: { player: aliasSelect },
    })
    return posts
      .reverse()
      .filter((p) => !p.invite || liveInvite(p.id))
      .map((p) => ({
        id: p.id,
        author: p.author,
        alias: p.player.hunter.alias,
        body: p.body,
        invite: p.invite,
        sent: p.sent,
      }))
  })
}

async function lobby(game: unknown, cookies: Cookies) {
  if (game === 'arena') {
    const { arenaPvpRegistry } = await import('$lib/server/arenaPvp')
    return arenaPvpRegistry.create()
  }
  if (game !== 'clash') error(400)
  const [
    { clashPvpRegistry },
    { createFightEnvironment },
    { fightReadingLimit },
    { admitsFightSetup },
  ] = await Promise.all([
    import('$lib/server/clashPvp'),
    import('@black-whale/clash/fightEnvironment'),
    import('$lib/server/fight-reading-limit'),
    import('$lib/fighting/readingLimit'),
  ])
  const setup = {
    player: 'kurapika',
    opponent: 'hisoka',
    formatId: 'knockout',
    environment: createFightEnvironment(),
  } as const
  if (!admitsFightSetup(await fightReadingLimit(cookies), setup)) error(403)
  return clashPvpRegistry.create(setup)
}
export async function invite({ code }: Identity, input: Input, cookies: Cookies) {
  const recipient = await friendship(prisma, code, input.peer)
  const session = await lobby(input.game, cookies)
  const post = await prisma.gamePost.create({
    data: { author: code, recipient, body: '', invite: input.game === 'clash' ? 'clash' : 'arena' },
  })
  keepInvite(post.id, session.inviteHref)
  return session
}
export async function answer({ code }: Identity, input: Input) {
  const id = clean(input.item, 40)
  return transaction(async (tx) => {
    const where = { id, recipient: code, read: false, invite: { not: null } }
    const post = await tx.gamePost.findFirst({ where })
    if (!post) error(404)
    await friendship(tx, code, post.author)
    const href = liveInvite(id)
    if (input.action === 'join' && !href) error(410)
    await tx.gamePost.update({ where: { id }, data: { read: true } })
    return { href: input.action === 'join' ? href : null }
  })
}

async function roomMember(tx: Tx, roomId: string, code: string) {
  const member = await tx.gameMember.findUnique({
    where: { roomId_code: { roomId, code } },
    include: { room: { select: { owner: true } } },
  })
  if (!member) error(403)
  if (member.room.owner !== code) await friendship(tx, code, member.room.owner)
}

export async function offer({ code }: Identity, input: Input, cookies: Cookies) {
  const roomId = clean(input.room, 40)
  await roomMember(prisma, roomId, code)
  const session = await lobby(input.game, cookies)
  const post = await transaction(async (tx) => {
    await roomMember(tx, roomId, code)
    await tx.gamePost.updateMany({
      where: { roomId, author: code, invite: { not: null }, read: false },
      data: { read: true },
    })
    return tx.gamePost.create({
      data: { roomId, author: code, body: '', invite: input.game === 'clash' ? 'clash' : 'arena' },
    })
  })
  keepInvite(post.id, session.inviteHref)
  return session
}

// One seat per room offer. Claim it atomically, even when two members accept together.
export async function claim({ code }: Identity, input: Input) {
  const id = clean(input.item, 40)
  const roomId = clean(input.room, 40)
  return transaction(async (tx) => {
    await roomMember(tx, roomId, code)
    const where = { id, roomId, invite: { not: null }, read: false }
    const post = await tx.gamePost.findFirst({ where })
    if (!post) error(404)
    if (post.author === code) error(403)
    await roomMember(tx, roomId, post.author)
    const { a, b } = pair(code, post.author)
    const contact = await tx.gameContact.findUnique({ where: { a_b: { a, b } } })
    if (contact?.state === 'blocked') error(403)
    const href = liveInvite(id)
    if (!href) error(410)
    const result = await tx.gamePost.updateMany({ where, data: { read: true } })
    if (result.count !== 1) error(409)
    return { href }
  })
}
