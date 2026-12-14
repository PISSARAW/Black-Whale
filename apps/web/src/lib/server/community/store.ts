import { randomBytes } from 'node:crypto'
import { prisma } from '../db'
import type { Profile } from './profiles'

type Item = Profile['items'][number]
export function follows(visitor: string | null) {
  return visitor
    ? prisma.theoryFollow
        .findMany({ where: { visitor }, select: { target: true } })
        .then((rows) => rows.map((r) => r.target))
    : Promise.resolve([] as string[])
}

export async function profileState(profile: Profile, visitor: string | null) {
  const edition = { in: profile.items.map((item) => item.edition) }
  const [targets, totals, votes, claims, approved] = await Promise.all([
    follows(visitor),
    prisma.theoryVote.groupBy({ by: ['edition', 'support'], where: { edition }, _count: true }),
    visitor ? prisma.theoryVote.findMany({ where: { visitor, edition } }) : [],
    visitor ? prisma.theoryClaim.findMany({ where: { visitor, edition } }) : [],
    prisma.theoryClaim.findMany({
      where: { edition, state: 'approved' },
      select: { edition: true, source: true },
    }),
  ])
  return {
    following: targets.includes('creator/' + profile.slug),
    items: profile.items.map((item) => {
      const key = item.edition
      const count = (support: boolean) =>
        totals.find((t) => t.edition === key && t.support === support)?._count ?? 0
      const claim = claims.find((c) => c.edition === key && c.source === item.source.url)
      return {
        edition: key,
        yes: count(true),
        no: count(false),
        vote: votes.find((v) => v.edition === key)?.support ?? null,
        following: targets.includes('theory/' + item.id),
        verified: approved.some((c) => c.edition === key && c.source === item.source.url),
        status: claim?.state ?? null,
        challenge: claim?.state === 'draft' ? claim.challenge : null,
      }
    }),
  }
}

export async function follow(visitor: string, target: string, enabled: boolean) {
  const key = { visitor, target }
  if (!enabled) return prisma.theoryFollow.deleteMany({ where: key })
  return prisma.theoryFollow.upsert({ where: { visitor_target: key }, create: key, update: {} })
}

export async function vote(visitor: string, edition: string, choice: string) {
  const key = { visitor, edition }
  if (choice === 'clear') return prisma.theoryVote.deleteMany({ where: key })
  const support = choice === 'yes'
  return prisma.theoryVote.upsert({
    where: { visitor_edition: key },
    create: { ...key, support },
    update: { support },
  })
}

export async function claim(visitor: string, item: Item, step: string) {
  const key = { visitor, edition: item.edition }
  if (step === 'submit')
    return prisma.theoryClaim.updateMany({
      where: { ...key, state: 'draft', source: item.source.url },
      data: { state: 'pending' },
    })
  if (step === 'cancel')
    return prisma.theoryClaim.deleteMany({
      where: { ...key, state: { in: ['draft', 'pending', 'rejected'] } },
    })
  const challenge = 'BW-' + randomBytes(12).toString('hex')
  return prisma.theoryClaim.upsert({
    where: { visitor_edition: key },
    update: {},
    create: {
      ...key,
      challenge,
      state: 'draft',
      author: item.source.author,
      source: item.source.url,
    },
  })
}
