import { render } from 'svelte/server'
import { describe, expect, it, vi } from 'vitest'
import { publisherSchema } from '../seo/schema'
import AppFooter from './AppFooter.svelte'
import About from '../../routes/about/+page.svelte'
import { layoutFixture } from './layoutFixture'
import { page } from '$app/stores'
import type { Writable } from 'svelte/store'

vi.mock('$app/stores', async () => {
  const { writable } = await import('svelte/store')
  return { page: writable() }
})

const accounts = [
  ['https://www.youtube.com/@konixx764', '@konixx764'],
  ['https://www.tiktok.com/@aetelion', '@aetelion'],
  ['https://x.com/toucktor', '@toucktor'],
]

describe('Explore Black Whale profiles', () => {
  it('keeps GitHub and all three networks on the publisher', () => {
    expect(publisherSchema().sameAs).toEqual([
      'https://github.com/PISSARAW/Black-Whale',
      ...accounts.map(([url]) => url),
    ])
  })

  for (const locale of ['en', 'fr'] as const) {
    it(`renders profile links in the ${locale} footer and About page without JavaScript`, () => {
      const url = new URL(locale === 'fr' ? '/fr/about' : '/about', 'https://exploreblackwhale.com')
      const data = {
        coverage: { first: 340, last: 420 },
        modifiedAt: '2026-12-15',
        ...layoutFixture(),
      }
      ;(page as Writable<unknown>).set({ url, data })
      const footer = render(AppFooter, { props: { navigation: [] } }).body
      const compactFooter = render(AppFooter, { props: { navigation: [], compact: true } }).body
      const about = render(About, { props: { data } })
      expect(compactFooter).toContain('footer-directory')
      expect(compactFooter).toContain('CC BY 4.0')
      expect(footer).toContain(locale === 'fr' ? 'Réseaux sociaux' : 'Social media')
      expect(about.body).toContain(
        locale === 'fr' ? 'Suivre Explore Black Whale' : 'Follow Explore Black Whale',
      )
      for (const [url, handle] of accounts) {
        expect(footer).toContain(`href="${url}"`)
        expect(compactFooter).toContain(`href="${url}"`)
        expect(about.body).toContain(`href="${url}"`)
        expect(about.body).toContain(handle)
        expect(about.head).toContain(url)
      }
    })
  }
})
