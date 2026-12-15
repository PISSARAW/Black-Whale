import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import Community from '../../routes/community/+page.svelte'
import { GET as sitemap } from '../../routes/sitemap.xml/+server'
import { SOCIAL_PROFILES } from '../seo/social'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
vi.mock('$env/dynamic/private', () => ({ env: {} }))

describe('Community', () => {
  it.each(['', '/fr'])('renders the localized network directory at %s/community', (prefix) => {
    const url = new URL(prefix + '/community', 'https://exploreblackwhale.com')
    ;(page as unknown as Writable<unknown>).set({
      url,
      data: { localizedContent: {}, spoilerFilter: { limit: 370 } },
    })
    const { head, body } = render(Community)
    expect(body).toContain(prefix ? 'Communauté' : 'Community')
    expect(body).toContain(prefix ? 'limite de lecture' : 'chapter limit')
    expect(head).toContain(url.href)
    expect(head).toContain('CollectionPage')
    expect(body).not.toMatch(/<(iframe|script|video)\b/)
    for (const profile of SOCIAL_PROFILES) {
      expect(body).toContain('href="' + profile.url + '"')
      expect(body).toContain(profile.handle)
      expect(head).toContain(profile.url)
    }
    for (const path of [
      '/cinema',
      '/shorts',
      '/tiktok',
      '/theories',
      '/theories/community',
      '/cinema.rss',
      '/theories/feed.xml',
    ]) {
      expect(body).toContain('href="' + prefix + path + '"')
    }
  })
  it('lists each language exactly once in the sitemap', async () => {
    const xml = await (await sitemap({} as Parameters<typeof sitemap>[0])).text()
    for (const prefix of ['', '/fr']) {
      expect(
        xml.split('<loc>https://exploreblackwhale.com' + prefix + '/community</loc>'),
      ).toHaveLength(2)
    }
  })
})
