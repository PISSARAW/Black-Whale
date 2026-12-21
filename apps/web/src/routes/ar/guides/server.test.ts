import { expect, it } from 'vitest'
import { guides, root } from '$lib/server/arabicGuides/catalog'
import { chapters } from '$lib/server/arabicGuides/chapters'
import { paths, variants } from '$lib/server/arabicGuides/discovery'
import { absoluteUrl } from '$lib/seo/config'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { GET as sitemap } from '../../sitemap.xml/+server'
import { GET as index } from '../llms.txt/+server'
import { GET as json } from './answers.json/+server'
import { GET } from './[topic]/+server'

const request = (topic?: string, cap?: number) =>
  ({ params: { topic }, cookies: { get: () => cap?.toString() } }) as never
it('links every Arabic guide from HTML, sitemap and the machine-readable directory', async () => {
  const xml = await (await sitemap({} as never)).text()
  const hub = await (await GET(request())).text()
  const directory = await (await index(request())).text()
  expect(directory).toContain(root + '/answers.json')
  expect(paths).toHaveLength(10)
  for (const path of paths) {
    expect(hub).toContain('href="' + path + '"')
    expect(xml.split('<loc>' + absoluteUrl(path) + '</loc>')).toHaveLength(2)
  }
  expect(() => GET(request('unknown'))).toThrow()
})
it('covers every chapter and all fourteen princes', () => {
  expect(chapters.map((e) => e[2])).toEqual(Array.from({ length: 81 }, (_, i) => 340 + i))
  expect(guides.find((g) => g.slug === 'princes')?.entries).toHaveLength(14)
})
it.each(guides)('serves RTL, canonical and structured data for $slug', async (g) => {
  const response = await GET(request(g.slug))
  const html = await response.text()
  expect(html).toContain('<html lang="ar" dir="rtl">')
  expect(html).toContain('rel="canonical" href="' + absoluteUrl(root + '/' + g.slug) + '"')
  const data = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1])
  expect(data.hasPart).toHaveLength(g.entries.length)
  for (const row of data.hasPart)
    expect(html).toContain('id="' + new URL(row.url).hash.slice(1) + '"')
})
it.each([0, 339, 340, 358, 359, 369, 400, 419, 420])(
  'respects cap %i in HTML, JSON-LD and exported answers',
  async (cap) => {
    const exported = await json(request(undefined, cap))
    expect(exported.headers.get('cache-control')).toContain('private')
    const body = await exported.text()
    for (const g of guides) {
      const res = await GET(request(g.slug, cap))
      expect(res.headers.get('vary')).toBe('Cookie')
      expect(res.headers.get('x-robots-tag')).toBe('noindex')
      const html = await res.text()
      for (const [, answer, chapter] of g.entries) {
        const visible = chapter === undefined || chapter <= cap
        expect(body.includes(answer)).toBe(visible)
        expect(html.includes(answer)).toBe(visible)
      }
    }
  },
)
it('resolves regional phrases through site search', async () => {
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  for (const [slug, list] of Object.entries(variants)) {
    const { results } = await search({
      query: list.at(-1)!,
      cap: undefined,
      locale: 'en',
      semantic: false,
    })
    expect(results[0]?.href, slug).toBe(root + '/' + slug)
  }
})

it('links the hundred numbered cards to the corresponding French records', async () => {
  const html = await (await GET(request('greed-island'))).text()
  const data = await (await json(request())).json()
  const cards = data.guides.find((g: { topic: string }) => g.topic === 'greed-island').cards
  expect(cards).toHaveLength(100)
  for (const [i, c] of cards.entries()) {
    expect(c.id).toBe(String(i).padStart(3, '0'))
    expect(html).toContain('href="' + c.url + '">' + c.id + ' · ' + c.name)
  }
})
