import { lastChapter, voyageNumbers } from '$lib/server/voyageFixture'
import { describe, expect, it, vi } from 'vitest'
import { reroute } from '../../hooks'
import { guideAlternates, guideLanguage } from '$lib/reading/guideLanguages'
import { absoluteUrl, SITE_URL } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import { editions, nameVariants, readingGuide } from '$lib/server/readingGuide'
import { voyageNotes } from '$lib/server/voyageNotes'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { discoveryGuides, fullDiscoveryDocument } from '$lib/server/discovery-documents'
import names from '../../../../../data/reading/voyage-names.json'
import { GET as sitemap } from '../sitemap.xml/+server'
import { GET } from './+server'

const request = (path: string, limit?: number, cookie = SPOILER_COOKIE) =>
  GET({
    url: new URL(path, SITE_URL),
    cookies: { get: (key: string) => (key === cookie ? limit?.toString() : undefined) },
  } as never)

describe('Black Whale editions', () => {
  it('exposes just the translated pages in the sitemap and discovery documents', async () => {
    expect(editions.map((item) => item.tag)).toEqual([
      'en',
      'fr',
      'ja',
      'es',
      'pt-BR',
      'ar',
      'id',
      'it',
      'de',
      'zh-Hant',
      'ko',
      'ru',
    ])
    const xml = await (await sitemap({} as never)).text()
    for (const { path } of editions) {
      const locations = xml
        .split('<url>')
        .filter((block) => block.includes('<loc>' + absoluteUrl(path) + '</loc>'))
      expect(locations).toHaveLength(1)
      for (const other of guideAlternates)
        expect(locations[0]).toContain(
          'hreflang="' + other.tag + '" href="' + absoluteUrl(other.path) + '"',
        )
      expect(xml).not.toContain('<loc>' + absoluteUrl(path + '.txt') + '</loc>')
      for (const locale of ['fr', 'en'] as const) {
        expect(fullDiscoveryDocument(locale).includes('(' + absoluteUrl(path + '.txt') + ')')).toBe(
          true,
        )
        expect(discoveryGuides[locale]).toContain(
          absoluteUrl(locale === 'en' ? '/black-whale' : '/fr/black-whale'),
        )
      }
    }
    expect(xml).not.toContain(SITE_URL + '/ja/chapters')
  })

  it.each(['/xx/black-whale', '/fr/ja/black-whale', '/ja/chapters', '/fr/black-whale.txt.txt'])(
    'rejects %s',
    async (path) => {
      expect(guideLanguage(path)).toBeUndefined()
      await expect(request(path)).rejects.toMatchObject({ status: 404 })
    },
  )

  it.each(editions)('renders every chapter and ten sourced questions in $code', async (edition) => {
    const { path, copy, tag, code } = edition
    expect(new URL(copy.url).protocol).toBe('https:')
    for (const field of Object.values(copy))
      if (typeof field === 'string') expect(field.trim()).not.toBe('')
    for (const variant of [path, path + '.txt'])
      expect(reroute({ url: new URL(variant, SITE_URL) } as never)).toBe('/black-whale')
    const guide = await readingGuide(edition)
    expect(guide.chapters.map((c) => c.number)).toEqual([...voyageNotes.keys()])
    expect(guide.chapters).toHaveLength(voyageNumbers.length)
    expect(new Set(guide.chapters.map((c) => c.note)).size).toBe(voyageNumbers.length)
    expect(guide.chapters.filter((c) => c.question)).toHaveLength(10)
    expect(Object.keys(copy.questions)).toHaveLength(10)
    const response = await request(path)
    expect(response.headers.get('content-language')).toBe(tag)
    expect(response.headers.get('vary')).toBe('Cookie')
    const html = await response.text()
    const prefix = code === 'en' ? '' : '/' + code
    const creatorLinks = [...html.matchAll(/href="([^"]*\/theories\/creators\/[^"]+)"/g)].map(
      (hit) => hit[1],
    )
    expect(creatorLinks.length).toBeGreaterThan(0)
    expect(
      creatorLinks.every(
        (link) => link.startsWith(prefix + '/theories/creators/') && !link.includes('?'),
      ),
    ).toBe(true)
    const text = await (await request(path + '.txt')).text()
    expect(html).toContain('<html lang="' + tag + '" dir="' + (code === 'ar' ? 'rtl' : 'ltr') + '"')
    expect(html).toContain('rel="canonical" href="' + absoluteUrl(path) + '"')
    for (const other of guideAlternates)
      expect(html).toContain('hreflang="' + other.tag + '" href="' + absoluteUrl(other.path) + '"')
    for (const { number, note, question } of guide.chapters) {
      expect(note.trim()).not.toBe('')
      if (code !== 'en' && code !== 'fr') expect(note).not.toBe(voyageNotes.get(number)!.en)
      expect(html.includes('<p>' + escapeXml(note) + '</p>')).toBe(true)
      expect(text.includes(note)).toBe(true)
      expect(text.includes(absoluteUrl(path) + '#ch-' + number)).toBe(true)
      if (question) {
        expect(question.trim()).not.toBe('')
        expect(
          html.includes(
            'href="#ch-' + number + '"><bdi>' + number + '</bdi> ' + escapeXml(question),
          ),
        ).toBe(true)
      }
    }
  })

  it.each(editions)('filters prose, names, links and structured data in $code', async (edition) => {
    const { path, copy } = edition
    for (const [suffix, cookie] of [
      ['', SPOILER_COOKIE],
      ['.txt', 'spoiler_limit'],
    ]) {
      const capped = await request(path + suffix, 368, cookie)
      expect(capped.headers.get('cache-control')).toBe('private, no-store')
      expect(capped.headers.get('vary')).toBe('Cookie')
      const body = await capped.text()
      expect(body).toContain('#ch-368')
      expect(body).not.toContain('#ch-369')
      expect(body).not.toContain(copy.questions[369])
      expect(body).not.toContain('Borksen')
      expect(body).not.toContain('Woble Hui Guo Rou')
      expect(body).not.toContain('/chapters/369')
      expect(body).not.toContain('/theories/creators/')
      if (!suffix) {
        const json = JSON.parse(body.split('application/ld+json">')[1].split('</script>')[0])
        expect(json.mainEntity.itemListElement).toHaveLength(10)
      }
      const empty = await (await request(path + suffix, 0, cookie)).text()
      expect(empty).not.toContain('#ch-')
      expect(empty).not.toContain('/characters/')
      expect(await (await request(path + suffix)).text()).toContain('#ch-' + lastChapter)
    }
  })

  it('finds the dossier for every spelling and the chapter for every translated query', async () => {
    const interpret = vi.fn(async () => null)
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
    const { documents } = await loadSearchCatalog()
    const check = async (query: string, href: string) => {
      const hits = await search({ query, locale: 'fr', semantic: true, cap: undefined })
      expect(hits.results[0]?.href, query).toBe(href)
    }
    for (const id of Object.keys(names)) {
      const href = '/characters/' + id
      const person = documents.find((d) => d.href === href)!
      const before = person.chapter === null ? 419 : person.chapter - 1
      expect(visibleSearchDocuments([person], before)).toHaveLength(0)
      for (const query of nameVariants(id)) await check(query, href)
    }
    for (const { copy } of editions.filter((e) => e.copy.notes)) {
      for (const [number, query] of Object.entries(copy.questions)) {
        await check(query, '/chapters/' + number)
      }
    }
    expect(interpret).not.toHaveBeenCalled()
  }, 30000)
})
