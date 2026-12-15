import { beforeEach, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { createHash } from 'node:crypto'
import { cachePolicyFor } from '$lib/server/httpCache'
import { GET, POST } from './+server'

const db = vi.hoisted(() => ({
  hunter: { create: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn() },
  hunterSession: { create: vi.fn(), findUnique: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}))
vi.mock('$lib/server/db', () => ({ prisma: db }))
const profile = { alias: 'Bruney', id: 'one', revision: 2, chapter: 370, favorites: ['bw-001'] }
const url = new URL('https://example.org/hunter/session')
const jar = new Map<string, string>()
const cookies = {
  get: (name: string) => jar.get(name),
  set: vi.fn((name: string, value: string) => jar.set(name, value)),
  delete: (name: string) => jar.delete(name),
}
const event = { cookies, url, getClientAddress: () => 'local' } as unknown as RequestEvent
function send(body: unknown, origin = url.origin) {
  const request = new Request(url, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  return POST({ ...event, request })
}
beforeEach(() => {
  vi.clearAllMocks()
  jar.clear()
  jar.set('userSpoilerLimit', '370')
  db.hunterSession.findUnique.mockResolvedValue({
    hunter: profile,
    expiresAt: new Date(Date.now() + 60000),
  })
})
it('keeps the login key separate from cookies and persists only digests', async () => {
  db.hunter.create.mockResolvedValue(profile)
  const response = await send({ action: 'create', alias: ' Bruney ' })
  const { key } = await response.json()
  const token = jar.get('hunterSession')!
  expect(token).not.toEqual(key)
  expect(key).toHaveLength(43)
  expect(cookies.set).toHaveBeenCalledWith(
    'hunterSession',
    token,
    expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
  )
  const hash = (value: string) => createHash('sha256').update(value).digest('hex')
  expect(db.hunter.create.mock.calls[0][0].data).toEqual({
    alias: 'Bruney',
    chapter: 370,
    keyHash: hash(key),
  })
  expect(db.hunterSession.create.mock.calls[0][0].data.tokenHash).toBe(hash(token))
  expect(response.headers.get('cache-control')).toContain('no-store')
})
it('signs in on another device without changing its limit and revokes the session', async () => {
  db.hunter.findUnique.mockResolvedValue({ ...profile, chapter: 410 })
  const result = await send({ action: 'login', key: 'x'.repeat(43) })
  expect(await result.json()).toEqual({ profile: { ...profile, chapter: 410 } })
  expect(jar.get('userSpoilerLimit')).toBe('370')
  await send({ action: 'logout' })
  expect(jar.has('hunterSession')).toBe(false)
  expect(db.hunterSession.deleteMany).toHaveBeenLastCalledWith({
    where: { tokenHash: expect.any(String) },
  })
})
it('rejects unknown keys and cross-origin creation', async () => {
  db.hunter.findUnique.mockResolvedValue(null)
  await expect(send({ action: 'login', key: 'y'.repeat(43) })).rejects.toMatchObject({
    status: 401,
  })
  await expect(
    send({ action: 'create', alias: 'bad' }, 'https://other.example'),
  ).rejects.toMatchObject({ status: 403 })
  expect(db.hunterSession.create).not.toHaveBeenCalled()
})
it('does not disclose expired accounts or cache pages', async () => {
  jar.set('hunterSession', 'expired')
  db.hunterSession.findUnique.mockResolvedValue({ hunter: profile, expiresAt: new Date(0) })
  expect(await (await GET(event)).json()).toEqual({ profile: null })
  await expect(send({ ...profile, action: 'save' })).rejects.toMatchObject({ status: 401 })
  for (const path of ['/hunter', '/hunter/session', '/hunter/__data.json']) {
    expect(cachePolicyFor({ method: 'GET', path }).cacheControl).toBe('no-store')
  }
})
it('checks owner and revision, including concurrent edits', async () => {
  jar.set('hunterSession', 'valid')
  const save = { ...profile, action: 'save' }
  await expect(send({ ...save, id: 'other' })).rejects.toMatchObject({ status: 409 })
  await expect(send({ ...save, revision: 1 })).rejects.toMatchObject({ status: 409 })
  await expect(send({ ...save, favorites: [false] })).rejects.toMatchObject({ status: 400 })
  expect(db.hunter.updateMany).not.toHaveBeenCalled()
  db.hunter.updateMany.mockResolvedValueOnce({ count: 0 }).mockResolvedValueOnce({ count: 1 })
  await expect(send(save)).rejects.toMatchObject({ status: 409 })
  const result = await send({ ...save, chapter: 420, favorites: ['bw-001', 'bw-001'] })
  expect(await result.json()).toEqual({ profile: { ...profile, revision: 3 } })
  expect(db.hunter.updateMany).toHaveBeenCalledWith({
    where: { id: 'one', revision: 2 },
    data: { favorites: ['bw-001'], chapter: 370, revision: { increment: 1 } },
  })
})
it('requires the secret again before deletion', async () => {
  jar.set('hunterSession', 'valid')
  const remove = { ...profile, action: 'delete' }
  await expect(send(remove)).rejects.toMatchObject({ status: 401 })
  db.hunter.deleteMany.mockResolvedValue({ count: 1 })
  await send({ ...remove, key: 'z'.repeat(43) })
  expect(db.hunter.deleteMany).toHaveBeenCalledWith({
    where: { id: 'one', revision: 2, keyHash: expect.any(String) },
  })
  expect(jar.has('hunterSession')).toBe(false)
})
