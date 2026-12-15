import { it, expect } from 'vitest'
import { absoluteUrl } from '$lib/seo/config'
import { faqDocuments, faqPath } from '$lib/server/arabicAtlas/questions'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { GET as sitemap } from '../../../../sitemap.xml/+server'
import { GET as guide } from '../+server'
import { GET } from './+server'

const docs = faqDocuments()
function request(cap?: number) {
  return GET({
    cookies: { get: (key: string) => (key === SPOILER_COOKIE ? cap?.toString() : undefined) },
  } as never)
}

it('publishes 100 distinct Arabic answers with stable anchors matching FAQPage', async () => {
  const res = await request()
  const html = await res.text()
  expect(res.headers.get('vary')).toBe('Cookie')
  expect(html).toContain('lang="ar" dir="rtl"')
  expect(html).toContain('rel="canonical" href="' + absoluteUrl(faqPath) + '"')
  const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1])
  expect(schema['@type']).toBe('FAQPage')
  expect(schema.mainEntity).toHaveLength(100)
  expect(html.match(/<article /g)).toHaveLength(100)
  for (const key of ['href', 'title', 'text'] as const)
    expect(new Set(docs.map((d) => d[key])).size).toBe(100)
  docs.forEach((doc, i) => {
    expect(doc.title).toMatch(/؟$/)
    expect(html).toContain('<article id="' + doc.href.split('#')[1] + '">')
    expect(html).toContain('>' + doc.title + '</a></h3><p>' + doc.text + '</p>')
    expect(schema.mainEntity[i]).toMatchObject({
      name: doc.title,
      url: absoluteUrl(doc.href),
      acceptedAnswer: { text: doc.text },
    })
  })
})
it('links the FAQ from the tour and sitemap and publishes answer URLs for discovery', async () => {
  expect(await guide().text()).toContain('href="' + faqPath + '"')
  const xml = await (await sitemap({} as never)).text()
  expect(xml.split('<loc>' + absoluteUrl(faqPath) + '</loc>')).toHaveLength(2)
  const full = fullDiscoveryDocument('en')
  for (const d of docs) expect(full.includes(absoluteUrl(d.href))).toBe(true)
  expect(fullDiscoveryDocument('en', 363)).not.toContain('faq#casino-')
})
it.each([0, 358, 359, 362, 363, 383, 384, 394, 419, 420])(
  'filters HTML and structured answers at chapter %s',
  async (cap) => {
    const res = await request(cap)
    expect(res.headers.get('cache-control')).toBe('private, no-store')
    expect(res.headers.get('x-robots-tag')).toBe('noindex')
    const html = await res.text()
    for (const d of docs) {
      const visible = (d.chapter ?? 0) <= cap
      expect(html.includes(d.title)).toBe(visible)
      expect(html.includes(d.text)).toBe(visible)
      expect(html.includes(absoluteUrl(d.href))).toBe(visible)
    }
  },
)
it('finds an exact Arabic question and hides it before the reveal', async () => {
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const d = docs.find((doc) => doc.href.endsWith('#suite-1014-look'))!
  const find = (cap: number) => search({ query: d.title, locale: 'en', semantic: false, cap })
  expect((await find(363)).results[0]?.href).toBe(d.href)
  expect((await find(362)).results.some((r) => r.href === d.href)).toBe(false)
})
