import { translationFor } from './translations'
import { describe, it, expect } from 'vitest'
import { GET } from '../../../routes/[edition=theoryEdition]/theories/[...path]/+server'
import { GET as feed } from '../../../routes/[edition=theoryEdition]/theories/answers.json/+server'
import { GET as full } from '../../../routes/theories/answers.json/+server'
import { absoluteUrl } from '../../seo/config'
import { shortEditions } from '../../seo/theoryLanguages'
import { theoryPath } from './paths'
import { editions } from './editions'
import { publications } from './publications'
import type { editionFeed } from './editionAnswers'

function request(path: string, limit?: string) {
  const url = new URL(absoluteUrl(path))
  return {
    url,
    params: { edition: url.pathname.split('/')[1] },
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof GET>[0]
}

describe('Markdown for short editions', () => {
  it.each(shortEditions)(
    'connects each $tag document to its citations and answers',
    async ({ code, tag }) => {
      const event = request('/' + code + '/theories/answers.json')
      const data: ReturnType<typeof editionFeed> = await (await feed(event)).json()
      const index = await (await GET(request(data.markdown))).text()
      expect(index).toContain(event.url.href)
      expect(index).toContain(editions.get(code)!.attribution)
      expect(data.items.length).toBeGreaterThan(0)
      for (const page of [...data.items, ...data.creators]) {
        expect(index).toContain('](' + page.markdown + ')')
        const html = await (await GET(request(page.url))).text()
        expect(html).toContain('type="text/markdown" href="' + page.markdown + '"')
        const doc = await GET(request(page.markdown))
        expect(doc.headers.get('content-language')).toBe(tag)
        expect(doc.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
        expect(doc.headers.get('link')).toBe('<' + page.url + '>; rel="canonical"')
        const body = await doc.text()
        expect(body).toContain(data.markdown)
        for (const a of page.answers) {
          expect(body).toContain('](' + a.url + ')')
          expect(body.replaceAll('\\', '')).toContain(
            a.answer.replaceAll('\\', '').replace(/\s+/gu, ' ').trim(),
          )
          for (const url of a.citations) expect(body).toContain('](' + url + ')')
        }
        const entries =
          'sources' in page ? [page] : data.items.filter((row) => row.creator === page.slug)
        for (const row of entries) {
          if ('slug' in page) expect(body).toContain(row.markdown)
          else expect(body).toContain(data.creators.find((c) => c.slug === row.creator)!.markdown)
          for (const s of row.sources) {
            expect(body).toContain(s.url)
            expect(body).toContain(s.published)
            if (s.credit) expect(body).toContain(translationFor(tag)?.(s.credit.en) ?? s.credit.en)
          }
        }
      }
    },
  )
  it.each(['', '/fr'])('keeps reference links in sync with the %s catalogue', async (prefix) => {
    const event = request(prefix + '/theories/answers.json?chapter=404')
    const data = await (await full(event)).json()
    const catalogue = await publications(event.url, event.cookies)
    expect(data.markdown).toBe(catalogue.markdown)
    const paths = (rows: { markdown: string }[]) => rows.map((r) => r.markdown)
    expect(paths(data.items)).toEqual(paths(catalogue.items))
    expect(paths(data.creators)).toEqual(paths(catalogue.creators))
  })
  it('propagates the strictest cap to every language and answer fragment', async () => {
    const data: ReturnType<typeof editionFeed> = await (
      await feed(request('/ja/theories/answers.json?chapter=420', '370'))
    ).json()
    for (const path of [data.markdown, data.items[0].markdown, data.creators[0].markdown]) {
      const response = await GET(request(path.replace('370', '420'), '370'))
      expect(response.headers.get('cache-control')).toBe('private, no-store')
      expect(response.headers.get('vary')).toBe('Cookie')
      expect(response.headers.get('x-robots-tag')).toBe('noindex')
      const body = await response.text()
      expect(body).not.toContain('bw-129')
      expect(body).toContain('/zh/theories/')
      expect(body).toContain('/fr/theories/')
      for (const [, link] of body.matchAll(/\]\((https:\/\/exploreblackwhale\.com[^)]+)\)/g)) {
        expect(new URL(link).search).toBe('?chapter=370')
      }
    }
    await expect(GET(request(data.creators[0].markdown, '369'))).rejects.toMatchObject({
      status: 404,
    })
    await expect(
      GET(request('/ja' + theoryPath('bw-129') + '/source.md?chapter=420', '370')),
    ).rejects.toMatchObject({ status: 404 })
  })
  it('rejects invalid limits, unrelated resources and unpublished editions', async () => {
    await expect(GET(request('/es/theories/sources.md?chapter=bad'))).rejects.toMatchObject({
      status: 400,
    })
    for (const path of [
      '/en/theories/sources.md',
      '/es/theories/no/source.md',
      '/es/theories/creators/no/source.md',
      '/es/theories/other.md',
    ]) {
      await expect(GET(request(path))).rejects.toMatchObject({ status: 404 })
    }
  })
})
