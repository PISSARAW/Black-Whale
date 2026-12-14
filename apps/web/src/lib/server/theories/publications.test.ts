import { describe, expect, it } from 'vitest'
import { GET as catalog } from '../../../routes/theories/catalog.json/+server'
import { GET as feed } from '../../../routes/theories/feed.xml/+server'
import { registryAt } from './registry'
import { theories } from './catalog'
import { profileRoutes } from '../community/profiles'
import { SITE_URL } from '../../seo/config'
import { escapeXml } from '../../seo/xml'

function request(prefix: string, query = '', limit?: string) {
  return {
    url: new URL(prefix + '/theories/catalog.json' + query, SITE_URL),
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof catalog>[0]
}
describe('Public theory exports', () => {
  it.each(['', '/fr'])('matches every visible theory and creator at %s', async (prefix) => {
    const event = request(prefix)
    const data = await (await catalog(event)).json()
    const xml = await (await feed(event)).text()
    expect(data.creators.map((p: { url: string }) => p.url).sort()).toEqual(
      profileRoutes()
        .map((path) => SITE_URL + prefix + path)
        .sort(),
    )
    expect(data.items.map((row: { id: string }) => row.id)).toEqual(
      registryAt(theories, 420).map((t) => t.id),
    )
    expect(xml.match(/<item>/g)).toHaveLength(data.items.length)
    for (const row of data.items) {
      expect(row.url.startsWith(SITE_URL + prefix + '/theories/')).toBe(true)
      expect(xml).toContain(escapeXml(row.title))
      expect(xml).toContain(escapeXml(row.sources[0].url))
      expect(row).not.toHaveProperty('score')
      expect(row).not.toHaveProperty('verdict')
    }
  })
  it.each([catalog, feed])('limits historical data and links', async (handler) => {
    const response = await handler(request('/fr', '?chapter=420', '370'))
    expect(response.headers.get('cache-control')).toContain('private')
    const text = await response.text()
    expect(text).toContain('silent-majority-kurapika?chapter=370')
    expect(text).not.toContain('bw-129')
    expect(await (await handler(request('', '?chapter=369'))).text()).not.toContain(
      'silent-majority-kurapika',
    )
    await expect(handler(request('', '?chapter=x'))).rejects.toMatchObject({ status: 400 })
  })
})
