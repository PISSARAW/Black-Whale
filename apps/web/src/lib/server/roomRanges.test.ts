import { expect, it } from 'vitest'
import { parseQuestion } from './question'
import { loadSearchCatalog } from './siteSearchCatalog'
import { createSiteSearch } from './siteSearch'

const subject = 'martial lwa reaches camilla and oroms 1003 through 1006'
const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })

it.each([subject, 'What happened during the event ' + subject + '?'])(
  'keeps room ranges searchable without crossing a chapter cap: %s',
  async (query) => {
    const input = { query, locale: 'en' as const, semantic: true }
    const id = 'event:ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006'
    expect((await search({ ...input, cap: 415 })).results[0]?.id).toBe(id)
    expect((await search({ ...input, cap: 414 })).results.map((r) => r.id)).not.toContain(id)
  },
)
it('keeps the explicit chapter span alongside a room range', () => {
  expect(parseQuestion('rooms 1003 through 1006 from chapters 413 through 415')).toMatchObject({
    since: 413,
    cap: 415,
    subject: 'rooms 1003 through 1006',
  })
  expect(parseQuestion('chamrbes 1003 au 1006').range).toBe(false)
})
