import { describe, it, expect } from 'vitest'
import { GET } from '../../../routes/[edition=theoryEdition]/theories/[...path]/+server'
import { GET as sitemap } from '../../../routes/sitemap.xml/+server'
import { match } from '../../../params/theoryEdition'
import { absoluteUrl } from '../../seo/config'
import { escapeXml } from '../../seo/xml'
import { shortEditions, theoryLanguages } from '../../seo/theoryLanguages'
import { profileRoutes } from '../community/profiles'
import { theories } from './catalog'
import { theoryPath, theoryRoutes } from './paths'
import { editions } from './editions'

async function read(path: string, limit?: string) {
  return GET({
    url: new URL(absoluteUrl(path)),
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof GET>[0])
}

describe('Short theory editions', () => {
  it('covers every revision exactly once in each language', () => {
    const keys = theories.flatMap((t) => t.versions.map((_, n) => t.id + '/' + (n + 1))).sort()
    expect(shortEditions).toHaveLength(10)
    for (const { code } of shortEditions) {
      expect(match(code)).toBe(true)
      const titles = editions.get(code)!.titles
      expect(Object.keys(titles).sort()).toEqual(keys)
      expect(new Set(Object.values(titles)).size).toBe(keys.length)
    }
    for (const code of ['fr', 'en', 'xx', 'pt', 'zh-Hant']) expect(match(code)).toBe(false)
  })

  it('serves reciprocal, source-backed pages with matching canonical URLs', async () => {
    const xml = await (await sitemap({} as Parameters<typeof sitemap>[0])).text()
    const entries = new Map(
      xml
        .split('<url>')
        .slice(1)
        .map((block) => [block.split('</loc>')[0].split('<loc>')[1], block]),
    )
    const originals = new Map(theories.map((t) => [theoryPath(t.id), t.versions.at(-1)!]))
    for (const path of [...theoryRoutes(), ...profileRoutes()]) {
      const links = theoryLanguages(path)
      const expected = [...links, { tag: 'x-default', path }].map(
        (p) => 'hreflang="' + p.tag + '" href="' + absoluteUrl(p.path) + '"',
      )
      for (const page of links) {
        const url = absoluteUrl(page.path)
        const block = entries.get(url)!
        expect(expected.every((link) => block.includes(link))).toBe(true)
        if (!match(page.code)) continue
        const response = await read(page.path)
        expect(response.headers.get('content-language')).toBe(page.tag)
        expect(response.headers.get('x-robots-tag')).toBeNull()
        const html = await response.text()
        expect(html).toContain('<link rel="canonical" href="' + url + '"')
        expect(html).toContain(
          '<html lang="' + page.tag + '" dir="' + (page.tag === 'ar' ? 'rtl' : 'ltr') + '"',
        )
        expect(expected.every((link) => html.includes(link))).toBe(true)
        const json = JSON.parse(
          html.split('<script type="application/ld+json">')[1].split('</script>')[0],
        )
        expect(json.url).toBe(url)
        expect(json.inLanguage).toBe(page.tag)
        expect(html).not.toMatch(/"(score|verdict|plausibility)":/)
        const original = originals.get(path)
        if (original) {
          expect(json.mainEntity.citation.map((s: { url: string }) => s.url)).toEqual(
            original.sources.map((s) => s.url),
          )
          for (const s of original.sources) {
            expect(html).toContain(escapeXml(s.url))
            if (s.credit) expect(html).toContain(escapeXml(s.credit.en))
          }
        } else {
          expect(json.hasPart.length).toBeGreaterThan(0)
          for (const part of json.hasPart) expect(html).toContain('href="' + part.url + '"')
        }
      }
    }
  }, 30000)

  it('keeps hidden content out of profiles, metadata and language links', async () => {
    const path = '/es' + theoryPath('bw-024')
    await expect(read(path + '?chapter=420', '399')).rejects.toMatchObject({ status: 404 })
    await expect(read(path + '?chapter=abc')).rejects.toMatchObject({ status: 400 })
    await expect(read(path + '-wrong')).rejects.toMatchObject({ status: 404 })
    const response = await read(path + '?chapter=420', '404')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    expect(response.headers.get('vary')).toBe('Cookie')
    const body = await response.text()
    expect(body).toContain('href="/fr' + theoryPath('bw-024') + '?chapter=404"')
    const profile = body.match(/href="([^"]+\/creators\/[^"]+\?chapter=404)"/)![1]
    const html = await (await read(new URL(profile).pathname, '404')).text()
    for (const t of theories.filter((t) => t.versions[0].chapter > 404)) {
      expect(html).not.toContain(theoryPath(t.id))
    }
  })
})
