import { describe, expect, it, vi } from 'vitest'
import type { Cookies } from '@sveltejs/kit'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { prisma } from '$lib/server/db'
import { load } from './+page.server'

// The landing page also includes a profile. Its chapter fallback is database-independent.
vi.mock('$lib/server/db', () => ({
  prisma: { character: { findUnique: vi.fn(async () => null), findMany: async () => [] } },
}))

function cookiesWith(cap?: number): Cookies {
  return {
    get: (name: string) => (name === SPOILER_COOKIE && cap !== undefined ? String(cap) : undefined),
  } as unknown as Cookies
}

async function run(cap?: number, requested?: string) {
  const url = new URL('http://localhost/characters')
  if (requested) url.searchParams.set('preview', requested)
  return (await load({
    cookies: cookiesWith(cap),
    url,
  } as never)) as unknown as {
    preview: {
      character: { id: string }
      catalogueOnly: boolean
      timeline: { chapter: number | null }[]
    }
    characters: Array<{
      id: string
      description?: string
      firstAppearanceChapterId?: string | null
    }>
  }
}

describe('the character registry spoiler boundary', () => {
  it('previews a search result only when its identity is readable', async () => {
    const slug = 'prince-benjamin'
    expect((await run(undefined, slug)).preview.character.id).toBe(slug)
    expect((await run(340, slug)).preview.character.id).toBe('kurapika')
  })

  it('keeps dated catalogue appearances below the cap during connection failures', async () => {
    vi.mocked(prisma.character.findUnique).mockRejectedValueOnce(
      Object.assign(new Error('offline'), { code: 'P1001' }),
    )
    const { preview } = await run(410)
    expect(preview.catalogueOnly).toBe(true)
    expect(preview.timeline.length).toBeGreaterThan(0)
    expect(preview.timeline.every((e) => e.chapter === null || e.chapter <= 410)).toBe(true)
  })

  it('does not serialize characters introduced after the reader cap', async () => {
    const { characters } = await run(340)

    expect(characters.some((character) => character.id === 'kurapika')).toBe(true)
    expect(characters.some((character) => character.id === 'prince-benjamin')).toBe(false)
    expect(characters.some((character) => character.id === 'komiya')).toBe(false)
    expect(characters.every((character) => character.description === undefined)).toBe(true)
  })

  it('keeps the full registry when no cap is configured', async () => {
    const { characters } = await run()
    expect(characters.some((character) => character.id === 'komiya')).toBe(true)
    expect(characters.some((character) => character.description)).toBe(true)
  })

  it('keeps the serialized registry below the discovery payload budget', async () => {
    const { characters } = await run()
    expect(Buffer.byteLength(JSON.stringify(characters), 'utf8')).toBeLessThan(150_000)
  })
})
