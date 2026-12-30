import { existsSync } from 'node:fs'
import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import HomeEntrances from './home/HomeEntrances.svelte'
import TikTok from '../../routes/tiktok/+page.svelte'
import { profileVideos } from '../../routes/tiktok/catalogue.server'
import Shorts from '../../routes/shorts/+page.svelte'
import { GET } from '../../routes/tiktok/profile/+server'
import { layoutFixture } from './layoutFixture'
import { visibleShorts } from '../cinema/shorts'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))

function visit(path: string, limit: number | null = null) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  const layout = layoutFixture(limit)
  const data = { ...layout, videos: profileVideos(layout.spoilerFilter) }
  ;(page as unknown as Writable<unknown>).set({ url, data })
  return { props: { data } }
}

describe('Vertical video pages', () => {
  for (const prefix of ['', '/fr']) {
    it('links both pages from the home screen in ' + (prefix || 'en'), () => {
      visit(prefix + '/')
      const html = render(HomeEntrances).body
      expect(html).toContain('href="' + prefix + '/tiktok"')
      expect(html).toContain('href="' + prefix + '/shorts"')
    })
    it('keeps TikTok opt-in at ' + prefix + '/tiktok', () => {
      const result = render(TikTok, visit(prefix + '/tiktok'))
      expect(result.body).toContain(prefix ? 'Afficher les vidéos TikTok' : 'Show TikTok videos')
      expect(result.body).toContain('https://www.tiktok.com/@aetelion')
      expect(result.head).toContain('https://exploreblackwhale.com' + prefix + '/tiktok')
      expect(result.body).not.toContain('<iframe')
      expect(result.body).not.toContain('embed.js')
      expect(result.body).not.toContain('youtube.com')
      expect(result.body).not.toContain('tiktokcdn')
      expect(result.body).not.toContain('tiktok.com/player/')
      const posts = profileVideos(layoutFixture().spoilerFilter)!
      expect(new Set(posts.map((post) => post.id)).size).toBe(11)
      for (const post of posts) {
        expect(post.url).toMatch(/^https:\/\/www\.tiktok\.com\/@aetelion\/video\/\d{19}$/)
        expect(result.body).toContain('href="' + post.url + '"')
        expect(result.body).toContain('src="' + post.poster + '"')
        expect(result.body).toContain(prefix ? post.fr : post.en)
        expect(existsSync('static' + post.poster)).toBe(true)
      }
    })
    it('lists playable Shorts without loading external players at ' + prefix + '/shorts', () => {
      const result = render(Shorts, visit(prefix + '/shorts'))
      expect(result.body).not.toContain('tiktok.com')
      expect(result.body).not.toContain('<iframe')
      for (const short of visibleShorts(null)) {
        expect(result.body).toContain(short.url)
        expect(result.head).toContain(short.url)
        expect(existsSync('static' + short.poster)).toBe(true)
      }
    })
  }
  it('hides the unfiltered feed and later Shorts under the chapter cap', () => {
    const hidden = render(TikTok, visit('/tiktok', 350))
    expect(hidden.body).not.toContain('Show TikTok videos')
    expect(hidden.body).toContain('Change reading limit')
    expect(hidden.body).toContain('Follow on TikTok')
    expect(hidden.body + hidden.head).not.toContain('/cinema-media/tiktok/')
    expect(hidden.body + hidden.head).not.toContain('/@aetelion/video/')
    expect(hidden.body + hidden.head).not.toContain('Halkenburg')
    expect(profileVideos({ limit: 419, chapters: null })).toBeNull()
    expect(render(TikTok, visit('/tiktok', 420)).body).toContain('Show TikTok videos')
    const result = render(Shorts, visit('/shorts', 350))
    expect(result.body + result.head).not.toContain('alw6-R3T9eI')
    expect(result.body).toContain('khOpK6429B0')
  })
  it('isolates the creator widget from the application', async () => {
    const response = await GET({} as Parameters<typeof GET>[0])
    const policy = response.headers.get('content-security-policy')
    expect(policy).toContain("frame-ancestors 'self'")
    expect(policy).toContain('sandbox allow-scripts')
    expect(policy).not.toContain('allow-same-origin')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    const body = await response.text()
    expect(body).toContain('data-unique-id="aetelion"')
    expect(body).toContain('data-embed-type="creator"')
    expect(body).toContain('src="https://www.tiktok.com/embed/@aetelion"')
    expect(body).not.toContain('<script')
  })
})
