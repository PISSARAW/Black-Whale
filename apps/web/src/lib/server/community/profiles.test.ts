import { describe, it, expect } from 'vitest'
import { accuracy, creatorSlug, profilesAt, profileRoutes } from './profiles'
import { theoryArchive } from '../theories/archive'
import { theories } from '../theories/catalog'
import { reader } from './reader'
import { load } from '../../../routes/theories/creators/[slug]/+page.server'

describe('public creator pages', () => {
  it('keeps distinct platforms and non-Latin handles separate', () => {
    const source = theories[0].versions[0].sources[0]
    expect(creatorSlug({ ...source, author: 'みーけぼっけ' })).not.toBe(
      creatorSlug({ ...source, author: 'ちーどる' }),
    )
    expect(creatorSlug({ ...source, platform: 'Reddit' })).not.toBe(
      creatorSlug({ ...source, platform: 'YouTube' }),
    )
    const routes = profileRoutes()
    expect(new Set(routes).size).toBe(routes.length)
  })
  it('includes all primary publications once and never exposes a future profile', async () => {
    const archive = await theoryArchive()
    const rows = profilesAt(420, archive)
    expect(rows.flatMap((r) => r.items)).toHaveLength(theories.length)
    const hidden = rows.find((p) => p.author === 'RVANIME')!
    expect(profilesAt(409, archive).some((p) => p.slug === hidden.slug)).toBe(false)
    const event = {
      params: { slug: hidden.slug },
      url: new URL('https://example.org/?chapter=420'),
      cookies: { get: () => '409' },
      setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0]
    await expect(load(event)).rejects.toMatchObject({ status: 404 })
  }, 15000)
  it('withholds rankings until three outcomes are known', () => {
    expect(accuracy(0, 0)).toBeNull()
    expect(accuracy(2, 0)).toBeNull()
    expect(accuracy(2, 1)).toBeCloseTo(2 / 3)
    expect(accuracy(0, 3)).toBe(0)
  })
  it('only creates a visitor cookie on demand and keeps the stored key distinct', () => {
    let value = ''
    const cookies = {
      get: () => value,
      set: (_name: string, token: string) => {
        value = token
      },
    } as unknown as Parameters<typeof reader>[0]
    expect(reader(cookies)).toBeNull()
    const key = reader(cookies, true)
    expect(value).toHaveLength(64)
    expect(key).not.toBe(value)
    expect(reader(cookies)).toBe(key)
  })
})
