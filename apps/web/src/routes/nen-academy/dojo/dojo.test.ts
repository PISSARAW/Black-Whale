import { beforeEach, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { GET, POST } from './+server'
import { curriculum } from '../course.server'
const db = vi.hoisted(() => ({
  hunterSession: { findUnique: vi.fn() },
  hunter: { update: vi.fn() },
  academyMember: { findMany: vi.fn(), upsert: vi.fn() },
  academyDojo: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  academyPost: { findMany: vi.fn(), create: vi.fn() },
}))
vi.mock('$lib/server/db', () => ({ prisma: db }))
vi.mock('$lib/server/effectiveLimit', () => ({ readChapterBounds: async () => ({ last: 420 }) }))
const url = new URL('https://example.org/nen-academy/dojo')
function event(input: unknown, origin = url.origin) {
  return {
    url,
    getClientAddress: () => 'local',
    cookies: { get: (k: string) => (k === 'hunterSession' ? 'abc' : '407') },
    request: new Request(url, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }),
  } as unknown as RequestEvent
}
beforeEach(() => {
  vi.resetAllMocks()
  db.hunterSession.findUnique.mockResolvedValue({
    hunterId: 'pupil',
    expiresAt: new Date(Date.now() + 60000),
  })
  db.academyDojo.findFirst.mockResolvedValue({ teacherId: 'mentor', invite: 'hidden' })
  db.academyMember.findMany.mockResolvedValue([{ hunter: { alias: 'student', diploma: true } }])
  db.academyPost.findMany.mockResolvedValue([])
})
it('denies foreign origins and expired sessions', async () => {
  await expect(POST(event({}, 'https://other.example'))).rejects.toMatchObject({ status: 403 })
  db.hunterSession.findUnique.mockResolvedValue({ expiresAt: new Date(1) })
  await expect(GET(event({}))).rejects.toMatchObject({ status: 401 })
})
it('checks membership before showing a room', async () => {
  db.academyDojo.findFirst.mockResolvedValue(null)
  await expect(POST(event({ id: 'other' }))).rejects.toMatchObject({ status: 403 })
  expect(db.academyPost.findMany).not.toHaveBeenCalled()
})
it('does not disclose invitations and filters by the server cap', async () => {
  const data = await (await POST(event({ id: 'demo' }))).json()
  expect(data.invite).toBeNull()
  expect(data.students).toEqual([])
  expect(db.academyPost.findMany).toHaveBeenCalledWith(
    expect.objectContaining({ where: { dojoId: 'demo', chapter: { lte: 407 } } }),
  )
})
it('reserves assignments for teachers and rejects stale caps', async () => {
  const input = { id: 'demo', action: 'post', cap: 407, content: 'Study', kind: 'task' }
  await expect(POST(event(input))).rejects.toMatchObject({ status: 403 })
  await expect(POST(event({ ...input, cap: 408, kind: 'reply' }))).rejects.toMatchObject({
    status: 409,
  })
  expect(db.academyPost.create).not.toHaveBeenCalled()
  db.academyDojo.findFirst.mockResolvedValue({ teacherId: 'pupil' })
  const result = await (await POST(event(input))).json()
  expect(result.students).toEqual([{ alias: 'student', diploma: true }])
  expect(db.academyPost.create).toHaveBeenCalledOnce()
})
it('validates answers before awarding a Hunter diploma', async () => {
  await expect(POST(event({ action: 'diploma', answers: [] }))).rejects.toMatchObject({
    status: 400,
  })
  expect(db.hunter.update).not.toHaveBeenCalled()
  await POST(event({ action: 'diploma', answers: curriculum(false, 0).exam.map((l) => l.right) }))
  expect(db.hunter.update).toHaveBeenCalledWith({ where: { id: 'pupil' }, data: { diploma: true } })
})
