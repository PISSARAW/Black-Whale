import { PrismaClient } from '@prisma/client'

/**
 * The shell every compiler pass runs inside.
 *
 * One client, one disconnect, and a non-zero exit on failure. The deploy can
 * then stop when a pass fails, before starting the candidate application.
 */
export function run(pass: (prisma: PrismaClient) => Promise<unknown>): void {
  const prisma = new PrismaClient()
  pass(prisma)
    .then((summary) => {
      if (summary !== undefined) console.log(JSON.stringify(summary, null, 2))
    })
    .catch((error: unknown) => {
      console.error(error)
      process.exitCode = 1
    })
    .finally(() => prisma.$disconnect())
}
