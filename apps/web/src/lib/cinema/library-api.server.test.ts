import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RequestEvent } from '@sveltejs/kit'
import { GET, POST } from '../../routes/hunter/cinema/+server'
import { emptyLibrary } from './library'

const services = vi.hoisted(() => ({ findUnique: vi.fn(), updateMany: vi.fn() }))
vi.mock('$lib/server/db', () => ({
  prisma: {
    hunterSession: { findUnique: services.findUnique },
    hunter: { updateMany: services.updateMany },
  },
}))
vi.mock('$lib/server/effectiveLimit', () => ({ cinemaLimit: async () => 400 }))

const url = new URL('https://example.com/hunter/cinema')
const change = { type: 'favorite', key: 'lukso', on: true }
function event(body: unknown, origin = url.origin) {
  return {
    cookies: { get: () => 'token' },
    url,
    getClientAddress: () => '127.0.0.1',
    request: new Request(url, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  } as unknown as RequestEvent
}
function session(favorites: string[], cinemaRevision = 0) {
  return {
    expiresAt: new Date(Date.now() + 60000),
    hunter: { id: 'account', cinemaRevision, cinema: { ...emptyLibrary(), favorites } },
  }
}

beforeEach(() => {
  vi.resetAllMocks()
  services.findUnique.mockResolvedValue(session(['morenas-game']))
  services.updateMany.mockResolvedValue({ count: 1 })
})

describe('Hunter cinema API', () => {
  it('keeps recommendations private and filters saved videos by chapter', async () => {
    const result = await GET(event({}))
    expect(result.headers.get('cache-control')).toContain('no-store')
    expect(await result.json()).toEqual({ id: 'account', library: emptyLibrary() })
    services.findUnique.mockResolvedValue({ ...session([]), expiresAt: new Date(0) })
    expect(await (await GET(event({}))).json()).toEqual({ id: null })
  })
  it('rejects cross-origin writes, stale identities and hidden videos', async () => {
    await expect(
      POST(event({ id: 'account', change }, 'https://example.org')),
    ).rejects.toMatchObject({ status: 403 })
    await expect(POST(event({ id: 'other', change }))).rejects.toMatchObject({ status: 401 })
    await expect(
      POST(event({ id: 'account', change: { ...change, key: 'morenas-game' } })),
    ).rejects.toMatchObject({ status: 400 })
    expect(services.updateMany).not.toHaveBeenCalled()
  })
  it('rebases a concurrent update without disturbing hidden favorites or theory backups', async () => {
    services.updateMany.mockResolvedValueOnce({ count: 0 })
    services.findUnique
      .mockResolvedValueOnce(session(['morenas-game']))
      .mockResolvedValueOnce(session(['morenas-game', 'meteor-city'], 1))
    const result = await POST(event({ id: 'account', change }))
    expect(services.updateMany).toHaveBeenLastCalledWith({
      where: { id: 'account', cinemaRevision: 1 },
      data: {
        cinema: { ...emptyLibrary(), favorites: ['morenas-game', 'meteor-city', 'lukso'] },
        cinemaRevision: { increment: 1 },
      },
    })
    expect((await result.json()).library.favorites).toEqual(['meteor-city', 'lukso'])
  })
})
