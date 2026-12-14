import { expect, it } from 'vitest'
import { reroute } from '../../hooks'
import { load } from '../../routes/war/+page.server'
import { warPages } from './pages'
import { warViews } from './tabs'

const route = (url: URL) => reroute({ url } as Parameters<typeof reroute>[0])

it.each(warViews)('resolves %s in both languages with the same spoiler cap', async (view) => {
  for (const prefix of ['', '/fr']) {
    const path = prefix + warPages[view].path
    const url = new URL(path + '?chapter=420', 'https://example.test')
    expect(await route(url)).toBe('/war')
    const result = await load({
      url,
      cookies: { get: () => '0' },
      setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0])
    expect(result).toMatchObject({ chapter: 0, panel: { view } })
    expect(JSON.stringify(result)).not.toMatch(/kurapika|halkenburg|benjamin/i)
  }
})

it('keeps non-existent analysis paths out of the reader', async () => {
  expect(await route(new URL('https://example.test/fr/war/unknown'))).toBe('/war/unknown')
})
