import { describe, expect, it, vi } from 'vitest'
import events from '../../../../../data/events/events.json'
import { citationIndex } from '$lib/server/eventSources'
import { absoluteUrl } from '$lib/seo/config'
import { GET } from './[slug]/source.md/+server'

const reveal = 'ch-368-momoze-is-assassinated'

describe.each(['fr', 'en'] as const)('event references in %s', (locale) => {
  const prefix = locale === 'fr' ? '/fr' : ''
  function request(slug: string, limit?: number, query = '') {
    const url = new URL(absoluteUrl(prefix + '/events/' + slug + '/source.md' + query))
    return GET({
      params: { slug },
      url,
      cookies: { get: () => limit?.toString() },
      setHeaders: vi.fn(),
    } as never)
  }

  it('links each dossier exactly once in chapter order', async () => {
    const groups = await citationIndex(locale)
    const paths = groups.flatMap((group) => group.entries.map((entry) => entry.path))
    expect(paths.sort()).toEqual(events.map((item) => '/events/' + item.id).sort())
    expect(groups.map((g) => g.chapter)).toEqual(groups.map((g) => g.chapter).sort((a, b) => a - b))
  })

  it('keeps hidden slugs out of the index and enforces the stricter reading limit', async () => {
    expect(JSON.stringify(await citationIndex(locale, 371))).not.toContain(reveal)
    expect(JSON.stringify(await citationIndex(locale, 372))).toContain(reveal)
    await expect(request(reveal, 371, '?chapter=420')).rejects.toMatchObject({ status: 404 })
    await expect(request(reveal, 420, '?chapter=371')).rejects.toMatchObject({ status: 404 })
    await expect(request('missing')).rejects.toMatchObject({ status: 404 })
  })

  it('attributes the original chapter and points to the localized HTML dossier', async () => {
    const response = await request(reveal, 372)
    const url = absoluteUrl(prefix + '/events/' + reveal)
    expect(response.headers.get('link')).toBe('<' + url + '>; rel="canonical"')
    expect(response.headers.get('content-language')).toBe(locale)
    const body = await response.text()
    expect(body).toContain('(' + url + ')')
    expect(body).toContain(locale === 'fr' ? 'chap. 368' : 'ch. 368')
    expect(body).not.toContain('eventId=')
  })
})
