import { describe, expect, it } from 'vitest'
import { citation } from '$lib/reading/citation'
import { absoluteUrl } from '$lib/seo/config'
import { communityResources } from './resources'

describe.each(['en', 'fr'] as const)('community links in %s', (locale) => {
  it('uses stable localized links in every format', () => {
    const resources = communityResources(locale)
    expect(new Set(resources.map((item) => item.path)).size).toBe(10)
    for (const resource of resources) {
      expect(resource.path).toMatch(locale === 'fr' ? /^\/fr\/[a-z-]+$/ : /^\/[a-z-]+$/)
      const formats = citation(resource, locale)
      for (const value of Object.values(formats))
        expect(value).toContain(absoluteUrl(resource.path))
      expect(formats.html).toContain('<a href="' + absoluteUrl(resource.path) + '">')
    }
  })
  it('escapes HTML and preserves chapter credits', () => {
    const { html } = citation({ title: '<b> & "test"', path: '/ship', chapters: [366] }, locale)
    expect(html).toContain('&lt;b&gt; &amp; &quot;test&quot;')
    expect(html).toContain('366')
    expect(html).toContain('Yoshihiro Togashi')
  })
})
