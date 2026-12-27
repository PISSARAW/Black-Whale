import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Cookies } from '@sveltejs/kit'
import { SPOILER_COOKIE } from '$lib/server/spoiler'

const { findEvent, findLocation, findCharacters } = vi.hoisted(() => ({
  findEvent: vi.fn(),
  findLocation: vi.fn(),
  findCharacters: vi.fn(),
}))

vi.mock('$lib/server/db', () => ({
  prisma: {
    narrativeEvent: { findUnique: findEvent },
    location: { findUnique: findLocation },
    character: { findMany: findCharacters },
  },
}))

import { load } from './+page.server'

const slug = 'ch-345-tserriednich-is-revealed-as-a-serial-killer'
const cookiesWith = (cap?: number) =>
  ({
    get: (name: string) => (name === SPOILER_COOKIE && cap !== undefined ? String(cap) : undefined),
  }) as unknown as Cookies

const run = (candidate = slug, cap?: number, locale = 'en') =>
  load({
    params: { slug: candidate },
    cookies: cookiesWith(cap),
    url: new URL(
      `https://exploreblackwhale.com${locale === 'fr' ? '/fr' : ''}/events/${candidate}`,
    ),
  } as never)

describe('event detail publication boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    findEvent.mockResolvedValue({
      id: 'database-event',
      sourceId: slug,
      ordinal: 1,
      occurredAtLabel: null,
      occurredAtBasis: null,
      occurredAtSource: null,
      locationId: null,
      participations: [],
      chapter: { number: 345 },
    })
    findLocation.mockResolvedValue(null)
    findCharacters.mockResolvedValue([])
  })

  it('serves a stable, source-backed public event', async () => {
    const data = (await run()) as {
      event: { id: string; sources: Array<{ chapterId: string }> }
      chronology: { databaseId: string }
    }
    expect(data.event.id).toBe(slug)
    expect(data.event.sources).toEqual([{ chapterId: 'ch-345' }])
    expect(data.chronology.databaseId).toBe('database-event')
  })

  it('returns 404 before touching the database when the event is hidden', async () => {
    await expect(run(slug, 344)).rejects.toMatchObject({ status: 404 })
    expect(findEvent).not.toHaveBeenCalled()
  })

  it('uses the same 404 for an unknown slug', async () => {
    await expect(run('missing-event')).rejects.toMatchObject({ status: 404 })
  })

  it.each(['en', 'fr'])(
    'keeps the banquet visible without the later revelation in %s',
    async (locale) => {
      const banquet = 'ch-359-the-inaugural-banquet-gathers-the-royal-family'
      const revelation = 'ch-412-oito-reveals-that-the-baby-is-not-woble'

      for (const caps of [
        [undefined, 359, 0, 412],
        [0, 412, 359, undefined],
      ]) {
        for (const cap of caps) {
          if (cap === 0) {
            await expect(run(banquet, cap, locale)).rejects.toMatchObject({ status: 404 })
          } else {
            const serialized = JSON.stringify(await run(banquet, cap, locale))
            expect(serialized).toContain(banquet)
            expect(serialized).not.toMatch(/nephew|neveu|fake-woble/i)
            if (locale === 'fr') expect(serialized).toContain('l’enfant dont elle a la charge')
          }
          if (cap === undefined || cap === 412) {
            expect(JSON.stringify(await run(revelation, cap, locale))).toMatch(/nephew/i)
          } else {
            await expect(run(revelation, cap, locale)).rejects.toMatchObject({ status: 404 })
          }
        }
      }
    },
  )

  it('filters participant identities separately from the event chapter', async () => {
    findEvent.mockResolvedValueOnce({ participations: [{ participantId: 'body-identity' }] })
    await run('ch-359-the-inaugural-banquet-gathers-the-royal-family', 359)
    expect(findCharacters).toHaveBeenCalledWith({
      where: {
        id: { in: ['body-identity'] },
        firstVisibleEvent: { chapter: { number: { lte: 359 } } },
        slug: { notIn: ['oito-nephew-fake-woble'] },
      },
      select: { slug: true, canonicalName: true },
    })
  })
})

it('resolves old event links at the corrected spoiler limits', async () => {
  findEvent.mockResolvedValue(null)
  await expect(run('ch-406-halkenburg-s-body-dies', 404)).resolves.toMatchObject({
    event: { id: 'ch-404-halkenburg-s-body-dies' },
  })
  const procession = 'ch-405-chrollo-searches-the-funeral-procession'
  await expect(run(procession, 405)).rejects.toMatchObject({ status: 404 })
  await expect(run(procession, 406)).resolves.toMatchObject({
    event: { id: 'ch-406-chrollo-searches-the-funeral-procession' },
  })
})
