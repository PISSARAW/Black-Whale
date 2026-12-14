import { describe, it, expect } from 'vitest'
import { GET as feed } from '../../../routes/[edition=theoryEdition]/theories/answers.json/+server'
import { GET as full } from '../../../routes/theories/answers.json/+server'
import { absoluteUrl } from '../../seo/config'
import { shortEditions } from '../../seo/theoryLanguages'
import { escapeXml } from '../../seo/xml'
import { questionSchema } from '../../seo/theoryAnswers'
import { editionPage } from './editionPage'
import type { editionFeed } from './editionAnswers'

function event(code: string, query = '', cap?: string) {
  const path = (code === 'en' ? '' : '/' + code) + '/theories/answers.json'
  return {
    url: new URL(absoluteUrl(path + query)),
    params: { edition: code },
    cookies: { get: () => cap },
  } as unknown as Parameters<typeof feed>[0]
}

describe('International citations', () => {
  it('exposes the same twelve feeds in all languages and preserves historical limits', async () => {
    const expected = await (await full(event('en', '?chapter=404'))).json()
    expect(expected.alternates).toHaveLength(12)
    for (const { locale, url } of expected.alternates) {
      const code = locale === 'zh-Hant' ? 'zh' : locale.toLowerCase()
      const request = event(code, '?chapter=420', '404')
      expect(url).toBe(event(code, '?chapter=404').url.href)
      const response = await (code === 'en' || code === 'fr' ? full : feed)(request)
      expect(response.headers.get('content-language')).toBe(locale)
      expect(response.headers.get('cache-control')).toBe('private, no-store')
      expect(response.headers.get('x-robots-tag')).toBe('noindex')
      expect(response.headers.get('vary')).toBe('Cookie')
      const body: ReturnType<typeof editionFeed> = await response.json()
      expect(body.alternates).toEqual(expected.alternates)
      expect(body.items.map((i) => i.id)).toEqual(expected.items.map((i: { id: string }) => i.id))
      expect(body.creators.map((i) => i.slug)).toEqual(
        expected.creators.map((i: { slug: string }) => i.slug),
      )
      for (const row of [...body.items, ...body.creators]) {
        for (const a of row.answers) expect(a.url).toContain('?chapter=404#' + a.id)
      }
    }
  })
  it.each(shortEditions)(
    'matches every visible answer and citation in $tag',
    async ({ code, tag }) => {
      const request = event(code)
      const body: ReturnType<typeof editionFeed> = await (await feed(request)).json()
      expect(body.locale).toBe(tag)
      const creators = new Map(body.creators.map((c) => [c.slug, c]))
      for (const row of [...body.items, ...body.creators]) {
        const html = await (await editionPage(new URL(row.url), request.cookies)).text()
        expect(html).toContain('type="application/json" href="' + request.url.href + '"')
        const schema = JSON.parse(
          html.split('<script type="application/ld+json">')[1].split('</script>')[0],
        )
        expect(schema.hasPart.slice(-2)).toEqual(questionSchema(row.answers))
        expect(row.answers).toHaveLength(2)
        for (const answer of row.answers) {
          expect(answer.url).toBe(row.url + '#' + answer.id)
          expect(html).toContain('id="' + answer.id + '"')
          expect(html).toContain(escapeXml(answer.question))
          expect(html).toContain(escapeXml(answer.answer))
          expect(answer.citations.length).toBeGreaterThan(0)
          for (const citation of answer.citations)
            expect(html).toContain('href="' + escapeXml(citation) + '"')
        }
        if ('sources' in row) {
          expect(row.answers[0].answer).toContain(row.title)
          expect(row.answers[0].citations).toEqual(row.sources.map((s) => s.url))
          expect(row.answers[1].answer).toContain(row.sources[0].published)
          expect(row.answers[1].answer).toContain(creators.get(row.creator)!.name)
        } else {
          const entries = body.items.filter((i) => i.creator === row.slug)
          const urls = [...new Set(entries.map((i) => i.sources[0].url))]
          expect(row.answers[1].citations).toEqual(urls)
          expect(row.answers[1].answer).toContain('(' + entries.length + ')')
          expect(row.answers[1].answer).toContain('(' + urls.length + ')')
        }
      }
    },
  )
  it('rejects unknown languages and invalid filters', async () => {
    await expect(feed(event('xx'))).rejects.toMatchObject({ status: 404 })
    await expect(feed(event('ar', '?chapter=bad'))).rejects.toMatchObject({ status: 400 })
  })
})
