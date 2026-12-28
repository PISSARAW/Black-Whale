import { expect, test } from 'playwright/test'

const site = 'https://exploreblackwhale.com'
for (const prefix of ['', '/fr']) {
  for (const path of ['/earth', '/earth/guide', '/earth?chapter=390']) {
    test('Hunter Earth metadata ' + prefix + path, async ({ request }) => {
      const response = await request.get(prefix + path)
      expect(response.status()).toBe(200)
      const head = (await response.text()).split('</head>')[0]
      const route = path.split('?')[0]
      const canonical = site + prefix + route
      expect(head.match(/<link rel="canonical"/g)).toHaveLength(1)
      expect(head).toContain('rel="canonical" href="' + canonical + '"')
      expect(head).toContain('property="og:url" content="' + canonical + '"')
      for (const lang of ['en', 'fr', 'x-default']) {
        const url = site + (lang === 'fr' ? '/fr' : '') + route
        expect(head).toContain('hreflang="' + lang + '" href="' + url + '"')
      }
      const title = head.match(/<title>(.*?)<\/title>/)?.[1]
      expect(title).toContain('Hunter Earth')
      expect(title).toContain('Hunter × Hunter')
      expect(title?.toLowerCase()).toContain(prefix ? 'carte' : 'map')
      if (route === '/earth') expect(head).toContain('"@type":"Map"')
      if (path.includes('?')) {
        expect(response.headers()['x-robots-tag']).toBe('noindex, follow')
        expect(head).toContain('name="robots" content="noindex, follow"')
      } else {
        expect(head).toContain('name="robots" content="index, follow')
      }
    })
  }
}
