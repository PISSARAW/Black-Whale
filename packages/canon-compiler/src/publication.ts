import { PrismaClient } from '@prisma/client'

const PUBLICATION_ID = 'canon'
const PUBLICATION_LOCK = 671449061

/** Serialize publishers while leaving each compiler pass free to commit its own SQL. */
export async function publishCanon(options: {
  prisma: PrismaClient
  revision: string
  compile: () => Promise<unknown>
}) {
  const { prisma, revision, compile } = options
  const locker = new PrismaClient()
  try {
    return await locker.$transaction(
      async (transaction) => {
        const [lock] = await transaction.$queryRaw<[{ acquired: boolean }]>`
        SELECT pg_try_advisory_xact_lock(${PUBLICATION_LOCK}::bigint) AS acquired
        `
        if (!lock?.acquired) throw new Error('Another canon publication is in progress')
        const current = await prisma.canonPublication.findUnique({ where: { id: PUBLICATION_ID } })
        if (current?.revision === revision && current.publishedAt)
          return { revision, unchanged: true }
        await prisma.canonPublication.upsert({
          where: { id: PUBLICATION_ID },
          update: { revision, publishedAt: null },
          create: { id: PUBLICATION_ID, revision },
        })
        const report = await compile()
        // Commit readiness together with release of the lock. A lost or expired
        // lock transaction must never mark a partially published candidate ready.
        await transaction.canonPublication.update({
          where: { id: PUBLICATION_ID, revision, publishedAt: null },
          data: { publishedAt: new Date() },
        })
        return { revision, report }
      },
      { timeout: 900_000 },
    )
  } finally {
    await locker.$disconnect()
  }
}
