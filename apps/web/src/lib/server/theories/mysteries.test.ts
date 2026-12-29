import { describe, it, expect, vi } from 'vitest'
import { load } from '../../../routes/mysteries/[slug]/+page.server'
import { load as index } from '../../../routes/mysteries/+page.server'
import { GET } from '../../../routes/sitemap.xml/+server'
import { mysteries, mysteriesAt, mysteryLinks } from './mysteries'
import { theories } from './catalog'
import { voyagePath } from '../voyageNotes'
import { profileRoutes } from '../community/profiles'
import { theoryPath } from './paths'
import { LOCALES, localizePath } from '../../i18n/config'
import { absoluteUrl } from '../../seo/config'

function request(slug: string, limit?: string, query = '?chapter=420') {
  return {
    params: { slug },
    cookies: { get: () => limit },
    url: new URL('https://example.org/mysteries/' + slug + query),
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0]
}
describe('Black Whale mysteries', () => {
  it('resolves every comparison and links back from each theory', async () => {
    const ids = new Set(theories.map((t) => t.id))
    const profiles = new Set(profileRoutes())
    expect(new Set(mysteries.map((m) => m.slug)).size).toBe(11)
    for (let n = 129; n <= 137; n++) {
      expect(mysteryLinks(420, 'bw-' + n).length).toBeGreaterThan(0)
    }
    for (const m of mysteries) {
      expect(m.ids.every((id) => ids.has(id))).toBe(true)
      expect(new Set(m.ids).size).toBe(m.ids.length)
      const data = await load(request(m.slug))
      expect(data.cards.map((c) => c.id)).toEqual(m.ids)
      expect(data.cards.length).toBeGreaterThan(1)
      expect(data.characters.length).toBeGreaterThan(0)
      expect(
        data.cards.some((c) => c.references.length),
        m.slug,
      ).toBe(true)
      for (const card of data.cards) {
        expect(profiles.has(card.profile)).toBe(true)
        expect(card.path).toBe(theoryPath(card.id))
        expect(mysteryLinks(420, card.id).map((link) => link.path)).toContain(data.path)
        for (const ref of card.references) expect(ref.href).toBe(voyagePath(ref.number))
      }
    }
  }, 20000)
  it('hides unreleased mysteries and excludes future alternatives and chapters', async () => {
    const early = await index(request('', '369'))
    expect(early.mysteries).toEqual([])
    expect(mysteriesAt(370).map((m) => m.slug)).toEqual(['silent-majority'])
    await expect(load(request('real-woble', '409'))).rejects.toMatchObject({ status: 404 })
    await expect(load(request('unknown'))).rejects.toMatchObject({ status: 404 })
    await expect(load(request('silent-majority', undefined, '?chapter=x'))).rejects.toMatchObject({
      status: 400,
    })
    const data = await load(request('real-woble', '416'))
    expect(data.suffix).toBe('?chapter=416')
    expect(JSON.stringify(data)).not.toContain('bw-064')
    expect(data.cards.flatMap((c) => c.references).every((r) => r.number <= 416)).toBe(true)
    expect((await load(request('real-woble', '417'))).cards.map((c) => c.id)).toContain('bw-064')
  })
  it('loads the full reasoning and all checks only for the selected reading', async () => {
    const url = '?chapter=420&track=bw-003'
    const preview = await load(request('silent-majority', undefined, url))
    expect(preview.reading).toBeNull()
    const { reading } = await load(request('silent-majority', undefined, url + '&mode=read'))
    expect(reading?.entry.id).toBe('bw-003')
    expect(reading?.entry.current.sourceArguments).toHaveLength(5)
    expect(reading?.atomicHypotheses.map((p) => p.id)).toEqual([
      'bw-003-1-claim-guards',
      'bw-003-1-claim-class',
    ])
    expect(
      reading?.atomicHypotheses.every((p) => p.review?.reason.fr && p.review.objection.en),
    ).toBe(true)
    expect(reading?.entry.assessment.claims.length).toBeGreaterThan(0)
  })
  it('only reads visible tracks from this dossier, even with a forged track or chapter', async () => {
    const { reading, cards, chapter } = await load(
      request('real-woble', '416', '?chapter=420&mode=read&track=bw-064'),
    )
    expect(chapter).toBe(416)
    expect(reading?.entry.id).toBe(cards[0].id)
    expect(reading?.entry.id).not.toBe('bw-064')
    expect(reading?.atomicHypotheses.every((p) => p.since <= chapter)).toBe(true)
    expect(reading?.entry.history.every((p) => p.chapter <= chapter)).toBe(true)
    expect(reading?.references?.events.every((e) => e.chapter <= chapter)).toBe(true)
  })
  it('publishes the directory and all dossiers once per language', async () => {
    const xml = await (await GET({} as Parameters<typeof GET>[0])).text()
    for (const path of ['/mysteries', ...mysteryLinks(420).map((m) => m.path)]) {
      for (const locale of LOCALES) {
        const url = absoluteUrl(localizePath(path, locale))
        expect(xml.split('<loc>' + url + '</loc>')).toHaveLength(2)
      }
    }
  })
})
