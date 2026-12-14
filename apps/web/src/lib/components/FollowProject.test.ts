import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import FollowProject from './FollowProject.svelte'

vi.mock('$app/stores', async () => {
  const { writable } = await import('svelte/store')
  return { page: writable() }
})

const scenarios = [
  {
    placement: 'film',
    href: 'https://www.youtube.com/@konixx764?sub_confirmation=1',
    en: 'Subscribe on YouTube',
    fr: 'S’abonner sur YouTube',
  },
  {
    placement: 'catalogue',
    href: 'https://www.tiktok.com/@aetelion',
    en: 'Follow on TikTok',
    fr: 'Suivre sur TikTok',
  },
  {
    placement: 'theories',
    href: 'https://x.com/toucktor',
    en: 'Follow on X',
    fr: 'Suivre sur X',
  },
] as const

describe('contextual follows', () => {
  for (const locale of ['en', 'fr'] as const) {
    it.each(scenarios)(`renders one ${locale} action for $placement`, (scenario) => {
      const url = new URL(locale === 'fr' ? '/fr' : '/', 'https://exploreblackwhale.com')
      ;(page as Writable<unknown>).set({ url, data: { localizedContent: {} } })
      const html = render(FollowProject, { props: { placement: scenario.placement } }).body
      expect(html.match(/<a /g)).toHaveLength(1)
      expect(html).toContain(`href="${scenario.href}"`)
      expect(html).toContain(scenario[locale])
    })
  }
})
