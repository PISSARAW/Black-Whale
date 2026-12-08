import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveCanonPublication } from './canon-publication'

const { findUnique } = vi.hoisted(() => ({ findUnique: vi.fn() }))
vi.mock('$lib/server/db', () => ({ prisma: { canonPublication: { findUnique } } }))

const request = { locale: 'en', path: '/timeline', method: 'GET' } as const
const published = (revision: string, generation = 1) => ({
  revision,
  publishedAt: new Date(generation),
})

function render() {
  return Promise.resolve(new Response('canon', { headers: { vary: 'Accept-Encoding' } }))
}

afterEach(() => {
  vi.unstubAllEnvs()
  findUnique.mockReset()
})

describe('canon publication guard', () => {
  it('allows development and independent service health checks before publication', async () => {
    vi.stubEnv('CANON_REVISION', undefined)
    expect((await resolveCanonPublication(request, render)).status).toBe(200)
    vi.stubEnv('CANON_REVISION', 'second')
    const health = await resolveCanonPublication({ ...request, path: '/health' }, render)
    expect(health.status).toBe(200)
    expect(findUnique).not.toHaveBeenCalled()
  })

  it.each(['en', 'fr'] as const)(
    'rechecks warm requests in %s during rollover and rollback',
    async (locale) => {
      vi.stubEnv('CANON_REVISION', 'first')
      findUnique.mockResolvedValue(published('first'))
      const open = () => resolveCanonPublication({ ...request, locale }, render)

      const warm = await open()
      expect(warm.headers.get('x-black-whale-canon-revision')).toBe('first')
      expect(warm.headers.get('cache-control')).toBe('public, no-cache, must-revalidate')
      expect(warm.headers.get('vary')).toBe('Accept-Encoding, Cookie')

      findUnique.mockResolvedValue({ revision: 'second', publishedAt: null })
      const partial = await open()
      expect(partial.status).toBe(503)
      expect(partial.headers.get('content-language')).toBe(locale)
      expect(partial.headers.get('cache-control')).toBe('no-store')

      findUnique.mockResolvedValue(published('second', 2))
      expect((await open()).status).toBe(503)
      vi.stubEnv('CANON_REVISION', 'second')
      expect((await open()).headers.get('x-black-whale-canon-revision')).toBe('second')

      findUnique.mockResolvedValue(published('first', 3))
      vi.stubEnv('CANON_REVISION', 'first')
      expect((await open()).headers.get('x-black-whale-canon-revision')).toBe('first')
    },
  )

  it('rejects a response if the generation changes while resolving', async () => {
    vi.stubEnv('CANON_REVISION', 'first')
    findUnique
      .mockResolvedValueOnce(published('first'))
      .mockResolvedValueOnce(published('first', 2))
    const resolve = vi.fn(render)
    const response = await resolveCanonPublication(request, resolve)
    expect(resolve).toHaveBeenCalledOnce()
    expect(response.status).toBe(503)
    expect(await response.text()).not.toContain('canon')
  })

  it('preserves cache exclusions for simulation state and explicitly private responses', async () => {
    vi.stubEnv('CANON_REVISION', 'first')
    findUnique.mockResolvedValue(published('first'))
    const simulation = await resolveCanonPublication({ ...request, path: '/simulations' }, render)
    expect(simulation.headers.get('cache-control')).toBeNull()
    const privateResponse = await resolveCanonPublication(
      request,
      async () => new Response('private', { headers: { 'cache-control': 'private, max-age=0' } }),
    )
    expect(privateResponse.headers.get('cache-control')).toBe('private, max-age=0')
  })
})
