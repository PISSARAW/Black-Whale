import { describe, expect, it } from 'vitest'
import { GET as index } from '../../../routes/theories/sources.md/+server'
import { GET as creator } from '../../../routes/theories/creators/[slug]/source.md/+server'
import { GET as theory } from '../../../routes/theories/[slug]/source.md/+server'
import { publications } from './publications'
import { SITE_URL } from '../../seo/config'
import { theoryPath } from './paths'
import { markdownLink } from '../../seo/discovery'
import { theories } from './catalog'
import { registryAt } from './registry'

function request(path: string, limit?: string) {
  const url = new URL(path, SITE_URL)
  return {
    url,
    params: { slug: url.pathname.split('/').at(-2) },
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof theory>[0]
}

describe('Citable Markdown', () => {
  it.each(['en', 'fr'] as const)(
    'connects each public document and its original credit in %s',
    async (locale) => {
      const prefix = locale === 'fr' ? '/fr' : ''
      const event = request(prefix + '/theories/sources.md')
      const data = await publications(event.url, event.cookies)
      const directory = await (await index(event)).text()
      const entries = new Map(registryAt(theories, data.chapter).map((r) => [r.id, r.current]))
      const profiles = new Map<string, string>()
      for (const p of data.creators) {
        expect(p.markdown).toBe(p.url + '/source.md')
        expect(directory).toContain(p.markdown)
        const response = await creator(request(p.markdown))
        expect(response.headers.get('link')).toBe('<' + p.url + '>; rel="canonical"')
        const body = await response.text()
        expect(body).not.toMatch(/\/100|\bNaN\b|\bundefined\b/)
        profiles.set(p.slug, body)
      }
      for (const item of data.items) {
        expect(item.markdown).toBe(item.url + '/source.md')
        expect(directory).toContain(markdownLink(item.title, item.markdown))
        const profile = data.creators.find((p) => p.slug === item.creator)!
        expect(profiles.get(profile.slug)).toContain(item.markdown)
        expect(profiles.get(profile.slug)).toContain(item.sources[0].url)
        const response = await theory(request(item.markdown))
        expect(response.headers.get('content-language')).toBe(locale)
        expect(response.headers.get('content-type')).toContain('text/markdown')
        expect(response.headers.get('link')).toBe('<' + item.url + '>; rel="canonical"')
        const body = await response.text()
        expect(body).toContain(profile.markdown)
        expect(body).toContain(item.id.toUpperCase())
        expect(body).not.toMatch(/\/100|\bNaN\b|\bundefined\b/)
        for (const source of entries.get(item.id)!.sources) {
          expect(body).toContain(source.url)
          expect(body).toContain(source.published)
          if (source.credit) expect(body).toContain(source.credit[locale])
        }
      }
    },
    30000,
  )
  it('preserves the stricter reading cap across links and gates individual documents', async () => {
    const early = request('/fr/theories/sources.md?chapter=420', '370')
    const data = await publications(early.url, early.cookies)
    const docs = await Promise.all([
      index(early),
      theory(request(data.items[0].markdown)),
      creator(request(data.creators[0].markdown)),
    ])
    for (const response of docs) {
      expect(response.headers.get('cache-control')).toContain('no-store')
      expect(response.headers.get('vary')).toBe('Cookie')
      const body = await response.text()
      expect(body).not.toContain('bw-129')
      for (const [, link] of body.matchAll(/\]\((https:\/\/exploreblackwhale\.com[^)]+)\)/g)) {
        expect(link).toContain('/fr/')
        expect(link).toContain('?chapter=370')
      }
    }
    await expect(
      theory(request(theoryPath('bw-129') + '/source.md?chapter=420', '370')),
    ).rejects.toMatchObject({ status: 404 })
    await expect(creator(request(data.creators[0].markdown, '369'))).rejects.toMatchObject({
      status: 404,
    })
  })
  it('rejects invalid limits and unknown slugs', async () => {
    for (const handler of [theory, creator]) {
      await expect(handler(request('/theories/unknown/source.md'))).rejects.toMatchObject({
        status: 404,
      })
      await expect(
        handler(request('/theories/unknown/source.md?chapter=wrong')),
      ).rejects.toMatchObject({ status: 400 })
    }
  })
})
