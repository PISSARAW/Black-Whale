import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { allowed, clean, type Identity, type Input } from './common'
import { stamps } from './awards'
import type { Contact } from '../platform'

export async function customize(user: Identity, input: Input) {
  const { avatar, sharing } = input
  if (!allowed(avatar, user.limit) || typeof sharing !== 'boolean') error(400)
  const tagline = input.tagline === '' ? '' : clean(input.tagline, 72).replaceAll('\n', ' ')
  await prisma.gamePlayer.update({ where: { code: user.code }, data: { avatar, tagline, sharing } })
  return { ok: true }
}
export async function circle(contacts: Contact[], limit: number | null) {
  const codes = contacts.filter((c) => c.state === 'friend' && c.sharing).map((c) => c.code)
  if (!codes.length) return []
  const rows = await prisma.gameAward.findMany({
    where: { code: { in: codes }, player: { sharing: true } },
    orderBy: { earned: 'desc' },
    select: { code: true, game: true, badge: true, earned: true },
  })
  return rows.flatMap((r) => stamps([r], limit).map((s) => ({ ...s, code: r.code })))
}
