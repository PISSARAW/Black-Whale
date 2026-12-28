import { describe, it, expect, vi } from 'vitest'
import { citationAnswers, citationDocuments } from '$lib/server/citationAnswers'
import { questionSchema } from '$lib/seo/theoryAnswers'
import { SITE_URL } from '$lib/seo/config'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { createSiteSearch } from '$lib/server/siteSearch'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { load } from './+page.server'
import { GET as json } from './answers.json/+server'
import { GET as markdown } from './answers.md/+server'

describe.each(['fr', 'en'] as const)('Citable answers in %s', (locale) => {
  const prefix = locale === 'fr' ? '/fr' : ''
  const event = (limit?: number) =>
    ({
      cookies: { get: () => limit?.toString() },
      url: new URL(SITE_URL + prefix + '/cite'),
      setHeaders: vi.fn(),
    }) as never
  it('keeps links, chapters and answers in sync across HTML, JSON, Markdown and discovery', async () => {
    const rows = citationAnswers(locale)
    expect(new Set(rows.map((row) => row.url)).size).toBe(16)
    expect(rows.find((row) => row.id === 'hunter-earth')?.citations).toEqual([
      SITE_URL + prefix + '/earth',
      SITE_URL + prefix + '/earth/guide',
    ])
    expect(await load(event())).toMatchObject({ answers: rows })
    const response = await json(event())
    expect(response.headers.get('content-language')).toBe(locale)
    expect((await response.json()).answers).toEqual(rows)
    const text = await (await markdown(event())).text()
    const full = fullDiscoveryDocument(locale)
    for (const row of rows) {
      expect(row.url).toBe(SITE_URL + prefix + row.path)
      const schema = questionSchema([row])[0]
      expect(schema.acceptedAnswer.text).toBe(row.answer)
      expect(schema.acceptedAnswer.citation).toEqual(row.citations)
      for (const value of [row.url, row.answer, ...row.citations]) {
        expect(text).toContain(value)
        expect(full).toContain(value)
      }
      for (const source of row.citations) expect(source.startsWith(SITE_URL + prefix)).toBe(true)
    }
  })
  it('withholds entire briefs until both the manga and the fan interpretations are available', async () => {
    for (const [limit, count] of [
      [420, 16],
      [0, 12],
      [358, 12],
      [359, 13],
      [384, 13],
      [399, 14],
      [409, 14],
      [410, 15],
      [413, 15],
      [414, 16],
    ]) {
      const rows = citationAnswers(locale, limit)
      expect(rows).toHaveLength(count)
      expect(visibleSearchDocuments(citationDocuments(), limit).map((doc) => doc.href)).toEqual(
        rows.map((row) => row.path),
      )
      for (const handler of [json, markdown]) {
        const response = await handler(event(limit))
        expect(response.headers.get('vary')).toBe('Cookie')
        expect(response.headers.get('cache-control')).toBe('private, no-store')
        const body = await response.text()
        for (const row of citationAnswers(locale))
          expect(body.includes(row.url)).toBe(rows.some((item) => item.id === row.id))
        if (limit < 414) expect(body).not.toContain('Ganon-dork')
        if (limit < 410) expect(body).not.toContain('Ryoji')
      }
    }
  })
  it('returns the exact question first in search', async () => {
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
    for (const row of citationAnswers(locale)) {
      const result = await search({ query: row.question, locale, cap: undefined, semantic: false })
      expect(result.results[0]?.href, row.question).toBe(row.path)
    }
  })
})
