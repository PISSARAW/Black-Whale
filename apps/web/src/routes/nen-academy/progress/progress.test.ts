import { beforeEach, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { GET, POST } from './+server'
import { emptyBook } from '../notebook'

const db = vi.hoisted(() => ({
  hunterSession: { findUnique: vi.fn() },
  academyProgress: { findUnique: vi.fn(), createMany: vi.fn(), updateMany: vi.fn() },
}))
vi.mock('$lib/server/db', () => ({ prisma: db }))
const url = new URL('https://example.org/nen-academy/progress')
function event(data: unknown, origin = url.origin) {
  return {
    cookies: { get: () => 'demo' },
    url,
    getClientAddress: () => 'test',
    request: new Request(url, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(data),
    }),
  } as unknown as RequestEvent
}
const input = { id: 'student', revision: 0, book: emptyBook() }
beforeEach(() => {
  vi.resetAllMocks()
  db.hunterSession.findUnique.mockResolvedValue({
    expiresAt: new Date(Date.now() + 60000),
    hunter: { id: 'student', diploma: false },
  })
})
it('reads only the session owner, with a separate verified diploma', async () => {
  db.academyProgress.findUnique.mockResolvedValue({ revision: 4, data: input.book })
  const res = await GET(event({}))
  expect(res.headers.get('cache-control')).toContain('no-store')
  expect(await res.json()).toEqual({ ...input, revision: 4, diploma: false })
  expect(db.academyProgress.findUnique).toHaveBeenCalledWith({ where: { hunterId: 'student' } })
})
it('keeps anonymous users local and denies expired and mismatched sessions', async () => {
  await expect(POST(event({ ...input, id: 'other' }))).rejects.toMatchObject({ status: 401 })
  await expect(POST(event(input, 'https://foreign.example'))).rejects.toMatchObject({ status: 403 })
  db.hunterSession.findUnique.mockResolvedValue({ expiresAt: new Date(1) })
  expect(await (await GET(event({}))).json()).toEqual({ id: null })
  await expect(POST(event(input))).rejects.toMatchObject({ status: 401 })
  expect(db.academyProgress.findUnique).not.toHaveBeenCalled()
  expect(db.academyProgress.createMany).not.toHaveBeenCalled()
})
it('validates results and rejects a conflicting first write', async () => {
  await expect(
    POST(event({ ...input, book: { ...input.book, perfect: [2] } })),
  ).rejects.toMatchObject({ status: 400 })
  await expect(POST(event({ ...input, revision: -1 }))).rejects.toMatchObject({ status: 400 })
  db.academyProgress.createMany.mockResolvedValue({ count: 0 })
  await expect(POST(event(input))).rejects.toMatchObject({ status: 409 })
})
it('updates by revision, never promoting a self-reported diploma', async () => {
  const edit = { ...input, revision: 4, diploma: true }
  db.academyProgress.updateMany
    .mockResolvedValueOnce({ count: 1 })
    .mockResolvedValueOnce({ count: 0 })
  expect(await (await POST(event(edit))).json()).toEqual({ revision: 5 })
  expect(db.academyProgress.updateMany).toHaveBeenCalledWith({
    where: { hunterId: 'student', revision: 4 },
    data: { revision: { increment: 1 }, data: input.book },
  })
  await expect(POST(event(edit))).rejects.toMatchObject({ status: 409 })
})
