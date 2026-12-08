import { getPrisma } from './db'

interface AdminSession {
  id: string
  expiresAt: Date
}

export async function storeAdminSession(session: AdminSession, now: Date): Promise<void> {
  const db = await getPrisma()
  await db.$transaction([
    db.adminSession.deleteMany({ where: { expiresAt: { lte: now } } }),
    db.adminSession.create({ data: session }),
  ])
}

export async function hasAdminSession(id: string, now: Date): Promise<boolean> {
  const db = await getPrisma()
  const row = await db.adminSession.findUnique({
    where: { id, expiresAt: { gt: now } },
    select: { id: true },
  })
  return row !== null
}

export async function deleteAdminSession(id: string): Promise<void> {
  const db = await getPrisma()
  await db.adminSession.deleteMany({ where: { id } })
}
