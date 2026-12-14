import { it, expect, vi } from 'vitest'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

it.each([
  ['クラピ', '/characters/kurapika'],
  ['ورابيك', '/characters/kurapika'],
  ['Курап', '/characters/kurapika'],
  ['どこで発見', '/chapters/359'],
  ['Wie viel Zeit verschafft', '/chapters/383'],
  ['のために稼いだ', '/chapters/383'],
  ['четвёртый принц', '/chapters/387'],
  ['مقابل القبلة', '/chapters/409'],
])('ranks the partial alias %s in both interfaces', async (query, href) => {
  const interpret = vi.fn(async () => null)
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const locale of ['en', 'fr'] as const) {
    for (const semantic of [false, true]) {
      const result = await search({ locale, query, semantic, cap: undefined })
      expect(result.results[0]?.href).toBe(href)
    }
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('does not expose a translated question or name before its source', async () => {
  const search = createSiteSearch({
    catalogue: loadSearchCatalog,
    interpret: vi.fn(async () => null),
  })
  for (const [query, href, source] of [
    ['مقابل القبلة', '/chapters/409', 409],
    ['モレ', '/characters/morena-prudo', 378],
  ] as const) {
    const matches = async (cap: number) =>
      (await search({ locale: 'fr', query, semantic: false, cap })).results.some(
        (r) => r.href === href,
      )
    expect(await matches(source - 1)).toBe(false)
    expect(await matches(source)).toBe(true)
  }
})
