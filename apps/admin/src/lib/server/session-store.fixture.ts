import { vi } from 'vitest'

export function sessionStoreFixture() {
  const sessions = new Map<string, Date>()

  return {
    storeAdminSession: vi.fn(async (session: { id: string; expiresAt: Date }) => {
      sessions.set(session.id, session.expiresAt)
    }),
    hasAdminSession: vi.fn(async (id: string, now: Date) => {
      const expiry = sessions.get(id)
      return expiry !== undefined && expiry > now
    }),
    deleteAdminSession: vi.fn(async (id: string) => {
      sessions.delete(id)
    }),
  }
}
