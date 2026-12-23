import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/[slug]/+page.server'
import { GET } from '../../../routes/sitemap.xml/+server'
import { LOCALES, localizePath } from '../../i18n/config'
import { absoluteUrl } from '../../seo/config'
import { theoryMetadata } from '../../seo/theory'
import { theories } from './catalog'
import { theoryPath, theoryRoutes } from './paths'

function request(path: string, search = '', limit?: string) {
  return {
    cookies: { get: () => limit },
    params: { slug: path.split('/').at(-1) },
    url: new URL('https://example.org' + path + search),
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0]
}

describe('public theory documents', () => {
  it('serves a unique document for each theory in each language', async () => {
    const titles = new Set<string>()
    const urls = new Set<string>()
    for (const { id } of theories) {
      const path = theoryPath(id)
      expect(path).toMatch(/^\/theories\/[a-z0-9-]+$/)
      const event = request(path)
      const data = await load(event)
      expect(data.entry.id).toBe(id)
      expect(event.setHeaders).toHaveBeenCalledWith({
        'cache-control': 'private, no-store',
        vary: 'Cookie',
      })
      for (const locale of LOCALES) {
        const { title, description, jsonLd } = theoryMetadata(data, locale)
        const source = data.entry.current.sources[0]
        expect(title).toContain(source.author)
        expect(description).toContain(data.entry.current.summary[locale])
        expect(jsonLd.url).toBe(absoluteUrl(localizePath(path, locale)))
        expect(jsonLd.citation[0]).toMatchObject({
          url: source.url,
          datePublished: source.published,
          author: { name: source.author },
        })
        titles.add(title)
        urls.add(jsonLd.url)
      }
    }
    expect(titles.size).toBe(theories.length * 2)
    expect(urls.size).toBe(theories.length * 2)
  }, 20000)

  it('lists only clean URLs with reciprocal language links', async () => {
    const xml = await (await GET({} as Parameters<typeof GET>[0])).text()
    const rows = xml.split('<url>').slice(1)
    expect(theoryRoutes()).toHaveLength(theories.length)
    for (const path of theoryRoutes()) {
      const urls = LOCALES.map((locale) => absoluteUrl(localizePath(path, locale)))
      for (const url of urls) {
        const matches = rows.filter((row) => row.includes('<loc>' + url + '</loc>'))
        expect(matches).toHaveLength(1)
        for (const [i, lang] of LOCALES.entries())
          expect(matches[0]).toContain('hreflang="' + lang + '" href="' + urls[i] + '"')
      }
    }
  })

  it('withholds hidden entries and handles invalid filters without disclosing metadata', async () => {
    const path = theoryPath('bw-024')
    await expect(load(request(path + '-other'))).rejects.toMatchObject({ status: 404 })
    await expect(load(request(path, '?chapter=bad'))).rejects.toMatchObject({ status: 400 })
    await expect(load(request(path, '?chapter=420', '399'))).rejects.toMatchObject({ status: 404 })
    const early = await load(request(path, '?chapter=420', '404'))
    expect(early.chapter).toBe(404)
    expect(JSON.stringify(early)).not.toContain('Bonolenov')
    expect(early.entry.assessment.credibility?.original).toBeNull()
    expect(early.entry.assessment.score).toBe(50)
    expect(early.entry.assessment.claims[0].evidence).toEqual([])
    const later = await load(request(path, '?chapter=405'))
    expect(later.entry.assessment.verdict).toBe('refuted')
    expect(theoryMetadata(early, 'fr').jsonLd.url).toBe(theoryMetadata(later, 'fr').jsonLd.url)
  })
})
